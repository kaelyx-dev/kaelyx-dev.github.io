<template>
  <ol class="content-source-list" role="list">
    <li v-for="entry in props.entries" :id="entry.id" :key="entry.id" class="content-source-list__item">
      <span class="content-source-list__number">[{{ entry.number }}]</span>
      <div class="content-source-list__reference">
        <template v-for="(part, index) in entry.parts" :key="index"><a v-if="part.href" class="content-source-list__link" :href="part.href">{{ part.text }}</a><cite v-else-if="part.italic">{{ part.text }}</cite><template v-else>{{ part.text }}</template></template>
        <span class="content-source-list__backlinks">
          <a v-for="(link, index) in entry.backlinks" :key="link.id" class="content-source-list__link" :href="`#${link.id}`" :aria-label="`Back to citation ${index + 1} of source ${entry.number}`">&uarr;{{ entry.backlinks.length > 1 ? index + 1 : '' }}</a>
        </span>
      </div>
    </li>
  </ol>
</template>

<script lang="ts" setup>
import type { ContentSourceListProps } from './ContentSourceList.type'

/** List of the page's sources. Added by the content-sources module, so it is not written in Markdown. */
const props = defineProps<ContentSourceListProps>()
</script>
