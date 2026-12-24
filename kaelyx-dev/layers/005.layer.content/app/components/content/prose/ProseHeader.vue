<template>
  <BaseText :id="props.id" class="prose-header" :component="props.level" :font-size="props.level">
    <slot />
    <BaseAction v-if="props.id" class="prose-header__copy" icon="link" icon-size="p2" tooltip="Copy link to this section" :action="copyLink" />
  </BaseText>
</template>

<script lang="ts" setup>
/** Shared by ProseH1 to ProseH6, which pass their id through. */
const props = defineProps<{ level: HTMLHeaderTags, id?: string }>()

const interactive = useInteractive()
const toast = useToast()

/** Copies the page URL with this heading's #id. */
async function copyLink() {
  const url = new URL(`#${props.id}`, window.location.href).href
  if (await interactive.copyUrlToClipboard(url)) toast.success('Link copied to clipboard.')
  else toast.error('Could not copy the link. Your browser may not allow it.')
}
</script>
