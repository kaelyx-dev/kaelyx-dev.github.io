import { computed, toValue, type MaybeRefOrGetter } from 'vue'

/** Class that applies the background set through --background-colour. See utilities/_background.scss. */
const BACKGROUND_CLASS = 'has-background'

/**
 * Gives any component a background colour prop without component-specific CSS.
 * Bind the returned class and style on the root element.
 * @param colour A theme colour token or a hex colour, e.g. () => props.background.
 * @returns backgroundClass and backgroundStyle, both undefined when no valid colour is set.
 */
export const useBackground = (colour: MaybeRefOrGetter<Colour | undefined>) => {
  const value = computed(() => resolveColour(toValue(colour)))

  const backgroundClass = computed(() => value.value ? BACKGROUND_CLASS : undefined)
  const backgroundStyle = computed(() => value.value ? { '--background-colour': value.value } : undefined)

  return { backgroundClass, backgroundStyle }
}
