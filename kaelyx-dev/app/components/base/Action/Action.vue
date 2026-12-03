<template>
  <NuxtLink 
    @click="() => emits('click')" 
    :class="[
      'action', 
      { [`action--${props.type}`]: props.type }]" 
    v-if="props.href" 
    :to="props.href" 
    :target="props.target" 
    :external="props.external"
  >
    <slot />
  </NuxtLink>
  <button :class="['action', { [`action--${props.type}`]: props.type }]" v-else @click="() => emits('click')">
    <slot />
  </button>
</template>

<script lang="ts" setup>
import { type ActionProps } from './Action.type';

const props = withDefaults(defineProps<ActionProps>(), {
  type: 'text'
})

const emits = defineEmits<{
  (e: 'click'): void;
}>();

</script>