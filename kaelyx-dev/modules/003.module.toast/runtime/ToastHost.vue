<template>
    <!-- Nuxt renders teleports on the server only when they target #teleports -->
    <Teleport to="#teleports">
        <TransitionGroup tag="ol" name="toast" class="toast-host" aria-live="polite">
            <li v-for="toast in toasts" :key="toast.id" class="toast-host__item">
                <Toast v-bind="toast" @dismiss="dismiss(toast.id)" />
            </li>
        </TransitionGroup>
    </Teleport>
</template>

<script lang="ts" setup>
import Toast from './Toast.vue'
import { useToast } from './useToast'

const { toasts, dismiss } = useToast()
</script>

