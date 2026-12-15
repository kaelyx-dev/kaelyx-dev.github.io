import { parse as parseSfc, babelParse } from 'vue/compiler-sfc'
import { err, ok } from '@kaelyx/ts-kit/result'
import type { Result } from '@kaelyx/ts-kit/types'
import { z } from 'zod'

export const TOOL_META_MACRO = 'defineToolMeta'

export type StaticValue = string | number | boolean | null | undefined | StaticValue[] | { [key: string]: StaticValue }

interface Node {
    type: string
    loc?: { start: { line: number, column: number } } | null
    [key: string]: any
}

class NotStaticError extends Error {
    constructor(readonly node: Node, readonly what: string) {
        super(what)
    }
}

/** Type-only wrappers, e.g. `as const` and `satisfies`. */
const TYPE_WRAPPERS = new Set(['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'TSTypeAssertion', 'ParenthesizedExpression'])

const unwrap = (node: Node): Node => TYPE_WRAPPERS.has(node.type) ? unwrap(node.expression) : node

const propertyKey = (property: Node): string => {
    const { key } = property
    if (property.computed) throw new NotStaticError(property, 'a computed property name')
    if (key.type === 'Identifier') return key.name
    if (key.type === 'StringLiteral') return key.value
    if (key.type === 'NumericLiteral') return String(key.value)
    throw new NotStaticError(property, `a ${key.type} property name`)
}

/** Reads a literal as a plain value. Throws NotStaticError for anything that needs the code to run. */
const toStaticValue = (input: Node): StaticValue => {
    const node = unwrap(input)
    switch (node.type) {
        case 'StringLiteral':
        case 'NumericLiteral':
        case 'BooleanLiteral':
            return node.value
        case 'NullLiteral':
            return null
        case 'Identifier':
            if (node.name === 'undefined') return undefined
            throw new NotStaticError(node, `the variable "${node.name}"`)
        case 'TemplateLiteral':
            if (node.expressions.length) throw new NotStaticError(node, 'a template literal with ${}')
            return node.quasis.map((quasi: Node) => quasi.value.cooked).join('')
        case 'UnaryExpression': {
            const argument = unwrap(node.argument)
            if ((node.operator === '-' || node.operator === '+') && argument.type === 'NumericLiteral') {
                return node.operator === '-' ? -argument.value : argument.value
            }
            throw new NotStaticError(node, `the expression "${node.operator}..."`)
        }
        case 'ArrayExpression':
            return node.elements.map((element: Node | null) => {
                if (!element) throw new NotStaticError(node, 'an array with an empty slot')
                if (element.type === 'SpreadElement') throw new NotStaticError(element, 'a spread (...)')
                return toStaticValue(element)
            })
        case 'ObjectExpression': {
            const object: Record<string, StaticValue> = {}
            for (const property of node.properties as Node[]) {
                if (property.type === 'SpreadElement') throw new NotStaticError(property, 'a spread (...)')
                if (property.type !== 'ObjectProperty') throw new NotStaticError(property, 'a method or getter')
                object[propertyKey(property)] = toStaticValue(property.value)
            }
            return object
        }
        default:
            throw new NotStaticError(node, `a ${node.type}`)
    }
}

const isMacroCall = (statement: Node): boolean => {
    if (statement.type !== 'ExpressionStatement') return false
    const expression = unwrap(statement.expression)
    return expression.type === 'CallExpression'
        && expression.callee.type === 'Identifier'
        && expression.callee.name === TOOL_META_MACRO
}

/** Finds calls at any depth, to report one that is not top-level. */
const findNestedMacroCalls = (node: unknown, found: Node[] = []): Node[] => {
    if (!node || typeof node !== 'object') return found
    if (Array.isArray(node)) {
        for (const child of node) findNestedMacroCalls(child, found)
        return found
    }
    const current = node as Node
    if (current.type === 'CallExpression' && current.callee?.type === 'Identifier' && current.callee.name === TOOL_META_MACRO) {
        found.push(current)
    }
    for (const [key, value] of Object.entries(current)) {
        if (key !== 'loc' && key !== 'leadingComments' && key !== 'trailingComments') findNestedMacroCalls(value, found)
    }
    return found
}

/**
 * Reads the argument of the top-level defineToolMeta() call in `<script setup>`, without running it.
 *
 * @param source The contents of the .vue file.
 * @returns The value, or an error with the line in the .vue file where there is one.
 */
export const extractToolMeta = (source: string): Result<StaticValue, string> => {
    const { descriptor, errors } = parseSfc(source)
    if (errors.length) return err(`could not be parsed: ${errors[0]!.message}`)

    const block = descriptor.scriptSetup
    if (!block) return err(`has no <script setup>, so it cannot call ${TOOL_META_MACRO}()`)

    // Babel lines count from the start of the block
    const lineOffset = block.loc.start.line - 1
    const at = (node: Node): string => node.loc ? ` (line ${node.loc.start.line + lineOffset})` : ''

    let program: Node
    try {
        const plugins: ('typescript' | 'jsx')[] = block.lang === 'ts' || block.lang === 'tsx' ? ['typescript'] : []
        if (block.lang === 'tsx' || block.lang === 'jsx') plugins.push('jsx')
        program = babelParse(block.content, { sourceType: 'module', plugins }).program as unknown as Node
    }
    catch (error) {
        return err(`could not be parsed: ${error instanceof Error ? error.message : String(error)}`)
    }

    const calls = (program.body as Node[]).filter(isMacroCall).map(statement => unwrap(statement.expression))
    if (calls.length === 0) {
        const nested = findNestedMacroCalls(program.body)
        if (nested.length) return err(`calls ${TOOL_META_MACRO}()${at(nested[0]!)} inside other code. Call it at the top level of <script setup>`)
        return err(`does not call ${TOOL_META_MACRO}() in <script setup>`)
    }
    if (calls.length > 1) return err(`calls ${TOOL_META_MACRO}() more than once${at(calls[1]!)}`)

    const call = calls[0]!
    if (call.arguments.length !== 1) return err(`must pass exactly one object to ${TOOL_META_MACRO}()${at(call)}`)

    try {
        return ok(toStaticValue(call.arguments[0]))
    }
    catch (error) {
        if (!(error instanceof NotStaticError)) throw error
        return err(`must give ${TOOL_META_MACRO}() fixed values only, but uses ${error.what}${at(error.node)}. `
            + 'The meta is read when building, before the code runs. Use a folder with index.ts and defineTool() for meta that needs code')
    }
}

/** Loose, so it need not change when NavigationMeta grows. */
const navigationSchema = z.looseObject({
    order: z.number().optional(),
    label: z.string().optional(),
    type: z.string().optional(),
    icon: z.string().optional(),
    parent: z.string().optional(),
    visible: z.strictObject({
        header: z.boolean().optional(),
        footer: z.boolean().optional(),
    }).optional(),
})

/** Strict, so a misspelt field is reported. */
export const toolSfcMetaSchema = z.strictObject({
    slug: z.string().optional(),
    name: z.string().trim().min(1, 'is required'),
    description: z.string().trim().min(1, 'is required'),
    keywords: z.array(z.string()).optional(),
    icon: z.string().optional(),
    order: z.number().optional(),
    draft: z.boolean().optional(),
    navigation: z.union([z.boolean(), navigationSchema]).optional(),
})

export type ExtractedToolMeta = z.infer<typeof toolSfcMetaSchema>

/**
 * Reads and validates a tool component's meta.
 *
 * @returns The meta, or an error that follows the file name, e.g. "Tool.vue <error>".
 */
export const readToolSfcMeta = (source: string): Result<ExtractedToolMeta, string> => {
    const extracted = extractToolMeta(source)
    if (!extracted.ok) return extracted
    const parsed = toolSfcMetaSchema.safeParse(extracted.value)
    if (!parsed.success) return err(`has invalid ${TOOL_META_MACRO}() meta:\n${z.prettifyError(parsed.error)}`)
    return ok(parsed.data)
}
