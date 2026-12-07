<template>
    <template v-if="props.items?.length > 0">
        <ul class="nav-list">
            <li class="nav-list__item" v-for="(item, index) in props.items" :key="index">
                <BaseAction :type="item.type" :href="item.path" :target="item.target" :external="item.external">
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

const handleActiveNavItemClick = (item: any) => {
    
};

</script>
