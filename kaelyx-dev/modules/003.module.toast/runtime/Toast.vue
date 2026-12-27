<template>
    <div
        class="toast"
        :data-tone="TONES[type]"
        :role="type === 'error' ? 'alert' : undefined"
        @mouseenter="pause"
        @mouseleave="start"
        @focusin="pause"
        @focusout="start"
    >
        <p class="toast__message">{{ message }}</p>
        <button v-if="dismissible" type="button" class="toast__dismiss" aria-label="Dismiss" @click="emit('dismiss')">
            &times;
        </button>
    </div>
</template>

<script lang="ts" setup>
import { onBeforeUnmount, onMounted } from 'vue'
import type { ToastItem, ToastType } from './Toast.types'

const props = defineProps<ToastItem>()
const emit = defineEmits<{ dismiss: [] }>()

/** The theme role that colours each toast type. */
const TONES: Record<ToastType, string> = { success: 'success', error: 'danger', info: 'info', warning: 'warning' }

// The timer runs only on the client (onMounted), and pauses while the pointer or focus is on the toast
let timer: ReturnType<typeof setTimeout> | undefined
let remaining = props.duration
let startedAt = 0

const start = () => {
    if (props.duration <= 0 || timer) return
    startedAt = Date.now()
    timer = setTimeout(() => emit('dismiss'), Math.max(remaining, 0))
}

const pause = () => {
    if (!timer) return
    clearTimeout(timer)
    timer = undefined
    remaining -= Date.now() - startedAt
}

onMounted(start)
onBeforeUnmount(pause)
</script>

