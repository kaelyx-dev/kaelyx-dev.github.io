<template>
  <span :id="props.id" class="content-source"><slot mdc-unwrap="p" /><sup class="content-source__numbers"><template v-for="(citation, index) in props.citations" :key="citation.label">{{ index ? ', ' : '' }}<a v-if="citation.target" class="content-source__link" :href="`#${citation.target}`" :aria-label="`Source ${citation.label}`">[{{ citation.label }}]</a><span v-else class="content-source__missing" title="Source not found">[{{ citation.label }}]</span></template></sup></span>
</template>

<script lang="ts" setup>
import type { ContentSourceProps } from './ContentSource.type'

/**
 * Markdown source shortcode. Adds IEEE source numbers after the text, linked to the list at the end of the page.
 * `cite` takes keys from the page's `sources` frontmatter, or URLs. The template is on one line because
 * spaces between its tags would show in the text.
 *
 * @example
 * :source[Some text]{cite="spec"}
 * :source[Some text]{cite="spec" p="5-7"}
 * :source[Some text]{cite="spec:5 history:12"}
 * :source[Some text]{cite="https://example.com/article"}
 */
const props = defineProps<ContentSourceProps>()
</script>
