<template>
  <!-- Single root, so the page keeps its own vertical rhythm; main's stack gap does not reach inside it -->
  <div class="stack stack--gap-l">
    <BaseRow>
      <BaseSection>
        Key Values
        <table>
          <thead>
            <tr>
              <th>Key</th>
              <th>Value</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(value, key) in useKv().kv.value" :key="key">
              <td>{{ key }}</td>
              <td>{{ value }}</td>
            </tr>
          </tbody>
        </table>
      </BaseSection>
    </BaseRow>
  </div>
</template>

<script lang="ts" setup>

definePageMeta({
  name: 'KeyValue Module',
  NavigationMeta: {
    order: 0,
    parent: 'Dev'
  }
})

</script>