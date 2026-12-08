<template>
  <section>
    <ul>
        <li v-for="item in getItems" :key="item.label">
            <BaseAction type="link" :href="item.href" :target="props.target">
                <Icon v-if="props.display.showIcons" :name="item.icon as IconName" />
                <span v-if="props.display.showLabels">{{ item.label }}</span>
            </BaseAction>
        </li>
    </ul>
  </section>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import type { SocialListProps } from './SocialList.types'
const props = withDefaults(defineProps<SocialListProps>(), {
    items: () => [],
    display: () => ({
        showIcons: true,
        showLabels: true
    }),
    target: '_blank'
})

const getItems = computed(() => getConfItems())

const getConfItems = () => {
    if(!useKv().getBool('socials.enabled')) return []

    const iconList = useKv().getList('socials.links').map(e => {
        const label = e
        const href: string = useKv().get(`socials.${label}`) ?? ''
        const icon = useKv().get(`socials.${label}.icon`) ?? ''
        return { label, href, icon }
    })
    return iconList
}

</script>