import type { ToolComponentMeta } from '#layers/tools/shared/types/tool.types'

/**
 * @param _meta The tool's meta.
 *
 * @example
 * ```vue
 * <script lang="ts" setup>
 * defineToolMeta({
 *   name: 'Case converter',
 *   description: 'Convert text between camelCase, snake_case, kebab-case and more.',
 *   navigation: true,
 * })
 * </script>
 * ```
 */
export const defineToolMeta = (_meta: ToolComponentMeta): void => {}

export default defineToolMeta
