import { onMounted, ref } from 'vue'

const COLOUR_PREFIX = '--colour-'

export interface ColourToken {
  name: string
  property: string
}

export interface ColourTokenGroup {
  name: string
  role: boolean
  tokens: ColourToken[]
}

const collect = (rules: CSSRuleList, found: Set<string>) => {
  for (const rule of Array.from(rules)) {
    if (rule instanceof CSSStyleRule) {
      for (const property of Array.from(rule.style)) {
        if (property.startsWith(COLOUR_PREFIX)) found.add(property)
      }
    }
    if ('cssRules' in rule) collect((rule as CSSGroupingRule).cssRules, found)
  }
}

const findColourProperties = () => {
  const found = new Set<string>()
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      collect(sheet.cssRules, found)
    } catch {
    }
  }
  return [...found]
}

const toGroups = (tokens: ColourToken[], roles: readonly string[]): ColourTokenGroup[] => {
  const groups = new Map<string, ColourToken[]>()
  for (const token of tokens) {
    const group = token.name.split('-')[0]!
    groups.set(group, [...(groups.get(group) ?? []), token])
  }

  const rank = (name: string) => roles.indexOf(name)
  return [...groups.entries()]
    .map(([name, list]) => ({
      name,
      role: rank(name) !== -1,
      // The group's base token (e.g. `primary`) first, the rest in source order
      tokens: [...list.filter(t => t.name === name), ...list.filter(t => t.name !== name)],
    }))
    .sort((a, b) => Number(a.role) - Number(b.role) || (a.role ? rank(a.name) - rank(b.name) : 0))
}

export const useColourTokens = () => {
  const groups = ref<ColourTokenGroup[]>([])
  const count = ref(0)

  const read = () => {
    const tokens = findColourProperties().map(property => ({
      name: property.slice(COLOUR_PREFIX.length),
      property,
    }))
    count.value = tokens.length
    groups.value = toGroups(tokens, themeRoles)
  }

  onMounted(read)

  return { groups, count, refresh: read }
}
