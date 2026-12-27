<template>
  <figure class="content-image">
    <img v-if="isUnprocessed" class="content-image__img" :src="props.src" v-bind="attributes">
    <NuxtImg v-else class="content-image__img" :src="props.src" format="webp" :sizes="sizes" v-bind="attributes" />
    <figcaption v-if="$slots.default" class="content-image__caption"><slot mdc-unwrap="p" /></figcaption>
  </figure>
</template>

<script lang="ts" setup>
import type { ContentImageProps } from './ContentImage.type'

/**
 * Markdown image shortcode, with an optional caption.
 *
 * @example
 * :image{src="prompt" alt="My prompt"}
 *
 * ::image{src="/images/shared/logo" alt="Logo"}
 * A caption
 * ::
 */
const props = defineProps<ContentImageProps>()

/** SVGs scale already, resizing can break animated GIFs, and other sites' images are not ours to process. */
const isUnprocessed = computed(() => /\.(?:svg|gif)$/i.test(props.src) || !/^\/(?!\/)/.test(props.src))

/** Full width up to the 960px content width. With a set width, only the 1x and 2x versions are needed. */
const sizes = computed(() => props.width ? undefined : 'sm:100vw md:100vw lg:960px')

const attributes = computed(() => ({
  alt: props.alt ?? '',
  width: props.width,
  height: props.height,
  loading: props.eager ? 'eager' as const : 'lazy' as const,
  decoding: 'async' as const
}))
</script>
