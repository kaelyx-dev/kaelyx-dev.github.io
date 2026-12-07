<template>
  <!-- Single root, so the page keeps its own vertical rhythm; main's stack gap does not reach inside it -->
  <div class="stack stack--gap-l">
    <BaseRow>
      <BaseSection>
        Current
        <div>
          Current Theme: {{ labelOf(theme) }} ({{ theme }})
        </div>
        <div>
          Preference: {{ preference === 'system' ? 'System' : labelOf(preference) }}
        </div>
      </BaseSection>

      <BaseSection>
        System Themes
        <table>
          <thead>
            <tr>
              <th>System</th>
              <th>Theme</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Light</td>
              <td>{{ labelOf(system.light) }} ({{ system.light }})</td>
            </tr>
            <tr>
              <td>Dark</td>
              <td>{{ labelOf(system.dark) }} ({{ system.dark }})</td>
            </tr>
          </tbody>
        </table>
        <div v-if="!system.follow">
          Following the OS colour scheme is disabled in the themes config.
        </div>
      </BaseSection>

      <BaseSection>
        Available Themes
        <table>
          <thead>
            <tr>
              <th>Theme</th>
              <th>Name</th>
              <th>Scheme</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in themes" :key="item.name">
              <td>{{ item.label }}</td>
              <td>{{ item.name }}</td>
              <td>{{ item.scheme }}</td>
            </tr>
          </tbody>
        </table>
      </BaseSection>

      <BaseSection>
        Switchers
        <div>
          <label for="theme-switcher">Theme Switcher</label>
          <select id="theme-switcher" :value="preference" @change="onChange">
            <option value="system">
              System ({{ labelOf(system.light) }} / {{ labelOf(system.dark) }})
            </option>
            <option v-for="item in themes" :key="item.name" :value="item.name">
              {{ item.label }}
            </option>
          </select>
        </div>

        <!-- The same switcher as a BaseDropdown, to try it outside the navbar -->
        <BaseDropdown :label="`Theme: ${preference === 'system' ? 'System' : labelOf(preference)}`" inline>
          <template #default="{ close }">
            <ul>
              <li>
                <BaseAction :action="() => { setTheme('system'); close() }">
                  System ({{ labelOf(system.light) }} / {{ labelOf(system.dark) }})
                </BaseAction>
              </li>
              <li v-for="item in themes" :key="item.name">
                <BaseAction :action="() => { setTheme(item.name); close() }">
                  {{ item.label }}
                </BaseAction>
              </li>
            </ul>
          </template>
        </BaseDropdown>
      </BaseSection>
    </BaseRow>

    <BaseRow>
      <BaseSection>
        Colour Tokens
        <div>
          {{ colourTokenCount }} tokens available through
          <code>theme.colour(name)</code>, shown for {{ labelOf(theme) }}.
        </div>
        <table class="dev-themes__tokens">
          <tbody v-for="group in colourTokenGroups" :key="group.name">
            <tr>
              <th colspan="2">
                {{ group.name }}{{ group.role ? ' (role)' : '' }}
              </th>
            </tr>
            <tr v-for="token in group.tokens" :key="token.property">
              <td class="dev-themes__swatch-cell">
                <span class="dev-themes__swatch" :style="{ backgroundColor: `var(${token.property})` }" />
              </td>
              <td><code>theme.colour({{ token.name }})</code></td>
            </tr>
          </tbody>
        </table>
      </BaseSection>
    </BaseRow>
  </div>
</template>

<script lang="ts" setup>

definePageMeta({
  name: 'Themes Module',
  NavigationMeta: {
    order: 0,
    parent: 'Dev'
  }
})

const { theme, preference, system, setTheme, listThemes, getTheme } = useTheme()
const themes = listThemes()
const { groups: colourTokenGroups, count: colourTokenCount } = useColourTokens()

/** Display label for a theme name, falling back to the raw name. */
const labelOf = (name: ThemeName) => getTheme(name)?.label ?? name

/** Applies the selected preference; `theme` is read-only, so it must go through setTheme. */
const onChange = (event: Event) => {
  setTheme((event.target as HTMLSelectElement).value as ThemePreference)
}

</script>
