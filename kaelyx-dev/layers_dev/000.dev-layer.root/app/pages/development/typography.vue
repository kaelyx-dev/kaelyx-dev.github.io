<template>
  <!-- Single root, so the page keeps its own vertical rhythm; main's stack gap does not reach inside it -->
  <div class="stack stack--gap-l">
    <BaseSection>
      Font Sizes
      <table>
        <thead>
          <tr>
            <th>Token</th>
            <th>BaseText</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="size in fontSizes" :key="size">
            <td><code>{{ size }}</code></td>
            <td><BaseText :font-size="size" :text="sample" /></td>
          </tr>
        </tbody>
      </table>
    </BaseSection>

    <BaseSection>
      Heading Elements
      <BaseText v-for="tag in headingTags" :key="tag" :component="tag" :text="`<${tag}> ${sample}`" />
    </BaseSection>
  </div>
</template>

<script lang="ts" setup>
import type { FontSize } from '#layers/base/shared/types/style.types'
import type { HTMLHeaderTags } from '#layers/base/shared/types/global.types'

definePageMeta({
  name: 'Typography',
  NavigationMeta: {
    order: 3,
    parent: 'Dev'
  }
})

/** Every FontSize token, in display order. Keep in step with the FontSize type. */
const fontSizes: FontSize[] = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'p1', 'p1-bold', 'p2', 'p2-bold', 'p3', 'p3-bold',
]

const headingTags: HTMLHeaderTags[] = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']

/** Text shown at every size. */
const sample = 'The quick brown fox jumps over the lazy dog'
</script>
