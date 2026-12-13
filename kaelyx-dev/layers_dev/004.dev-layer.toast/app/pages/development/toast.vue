<template>
  <!-- Single root, so the page keeps its own vertical rhythm; main's stack gap does not reach inside it -->
  <div class="stack stack--gap-l">
    <BaseSection title="Toast Settings">
      <BaseRow align="start">
        <FormInput v-model="message" label="Message" />
        <FormSelect v-model="type" label="Type" :options="typeOptions" />
        <FormInput v-model="duration" label="Duration (ms)" type="number" hint="0 stays open until dismissed" />
      </BaseRow>
      <FormCheckboxGroup v-model="flags" label="Options" :options="flagOptions" inline />
      <BaseRow justify="start">
        <BaseAction type="primary" :action="showCustom">Show toast</BaseAction>
      </BaseRow>
    </BaseSection>

    <BaseRow align="start">
      <BaseSection title="Types">
        <BaseRow justify="start">
          <BaseAction type="secondary" :action="() => toast.info('Something you should know')">Info</BaseAction>
          <BaseAction type="secondary" :action="() => toast.success('Saved')">Success</BaseAction>
          <BaseAction type="secondary" :action="() => toast.warning('Running low on space')">Warning</BaseAction>
          <BaseAction type="secondary" :action="() => toast.error('Could not save')">Error</BaseAction>
        </BaseRow>
      </BaseSection>

      <BaseSection title="Behaviour">
        <BaseRow justify="start">
          <BaseAction type="secondary" :action="showPersistent">Persistent error</BaseAction>
          <BaseAction type="secondary" :action="showUndismissible">Not dismissible</BaseAction>
          <BaseAction type="secondary" :action="showBurst">Five at once</BaseAction>
          <BaseAction type="secondary" :action="showProgress">Progress (dismiss from code)</BaseAction>
          <BaseAction type="secondary" :action="showLong">Long message</BaseAction>
          <BaseAction type="success" :action="toast.clear">Clear all</BaseAction>
        </BaseRow>
      </BaseSection>
    </BaseRow>

    <BaseSection>
      Queue ({{ toast.toasts.value.length }})
      <table>
        <thead>
          <tr>
            <th>Id</th>
            <th>Type</th>
            <th>Message</th>
            <th>Duration</th>
            <th>Dismissible</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in toast.toasts.value" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.type }}</td>
            <td>{{ item.message }}</td>
            <td>{{ item.duration }}</td>
            <td>{{ item.dismissible ? 'yes' : 'no' }}</td>
          </tr>
          <tr v-if="!toast.toasts.value.length">
            <td colspan="5">(empty)</td>
          </tr>
        </tbody>
      </table>
    </BaseSection>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import type { FormOption } from '~~/layers/002.layer.form/shared/types/form.types'

definePageMeta({
  name: 'Toast Module',
  NavigationMeta: {
    order: 3,
    parent: 'Dev'
  }
})

const toast = useToast()

// Custom toast settings
const message = ref('Hello from the toast test page')
const type = ref<ToastType>('info')
const duration = ref<string | number>(3000)
const flags = ref<string[]>(['dismissible'])

const typeOptions: FormOption[] = (['info', 'success', 'warning', 'error'] as const)
  .map(value => ({ label: value, value }))
const flagOptions: FormOption[] = [{ label: 'Dismissible', value: 'dismissible' }]

const showCustom = () => toast.show({
  message: message.value,
  type: type.value,
  duration: Math.max(Number(duration.value) || 0, 0),
  dismissible: flags.value.includes('dismissible'),
})

// Behaviour examples
const showPersistent = () => toast.error('This stays until you close it', { duration: 0 })

const showUndismissible = () => toast.info('No close button; closes after 5 seconds', { duration: 5000, dismissible: false })

const showBurst = () => {
  for (let i = 1; i <= 5; i++) toast.info(`Toast ${i} of 5`, { duration: 2000 + i * 500 })
}

/** Shows a toast that stays open, then replaces it with a result after a fake delay. */
const showProgress = () => {
  const id = toast.info('Uploading...', { duration: 0, dismissible: false })
  setTimeout(() => {
    toast.dismiss(id)
    toast.success('Upload complete')
  }, 2000)
}

const showLong = () => toast.warning(
  'This is a long message to check wrapping. It should wrap inside the toast and not push the close '
  + 'button out of view, on a narrow screen as well as a wide one.',
  { duration: 8000 },
)
</script>
