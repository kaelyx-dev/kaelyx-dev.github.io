<template>
  <div>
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