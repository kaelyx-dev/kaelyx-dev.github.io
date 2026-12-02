<template>
    <template v-if="props.items?.length > 0">
        <ul class="navigation__list">
            <li class="navigation__item" v-for="(item, index) in props.items" :key="index">
                <BaseAction v-bind="item" :href="item.path">
                    <BaseText component="span" :text="item.name" />
                </BaseAction>
            </li>
        </ul>
    </template>
</template>

<script lang="ts" setup>
import type { NavListProps } from './NavList.type'

const props = withDefaults(defineProps<NavListProps>(), {
    items: () => []
})
</script>
