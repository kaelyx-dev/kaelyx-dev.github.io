// Creates a draft blog post: pnpm blog:new "My post title"
// The front matter fields and their defaults are read from the blog layer's content.config.ts, so
// fields added there are included in new posts without changing this script.
import { mkdirSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const blogDir = join(root, 'content', 'blog')
const configPath = join(root, 'layers', '010.layer.blog', 'content.config.ts')

/** Schema fields set by the build, so not written by hand. */
const BUILD_FIELDS = ['wordCount']

/**
 * Converts a title to kebab-case, e.g. "What's in my Café?" to "whats-in-my-cafe".
 * @param {string} text
 */
const toKebabCase = text => text
  .normalize('NFKD')
  .replace(/[\u0300-\u036f'\u2018\u2019]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')

/** Today's date in local time, as YYYY-MM-DD. */
const today = () => {
  const now = new Date()
  const pad = value => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

/**
 * Reads the default of each blog front matter field. Fields without a default are empty strings.
 * @returns {Promise<Record<string, unknown>>}
 */
async function readSchemaDefaults() {
  // jiti is the loader Nuxt uses for config files. It is a dependency of @nuxt/kit, not of this project.
  const { createJiti } = createRequire(createRequire(import.meta.url).resolve('@nuxt/kit'))('jiti')
  // The config normally runs inside a Nuxt build. These stand-ins let it load without one.
  const jiti = createJiti(import.meta.url, {
    virtualModules: {
      '@nuxt/content': { defineCollection: value => value, defineContentConfig: value => value },
      '@nuxt/kit': { useNuxt: () => ({ options: { rootDir: root } }) },
    },
  })
  const config = await jiti.import(configPath, { default: true })
  const { shape } = config.collections.blog.schema

  return Object.fromEntries(Object.entries(shape)
    .filter(([name]) => !BUILD_FIELDS.includes(name))
    .map(([name, field]) => [name, field.safeParse(undefined).data ?? '']))
}

async function main() {
  const title = process.argv.slice(2).filter(arg => arg !== '--').join(' ').trim()
  const slug = toKebabCase(title)
  if (!slug) throw new Error('Give the post a title with letters or numbers, e.g. pnpm blog:new "My post title"')

  const { date: _date, ...defaults } = await readSchemaDefaults()
  // JSON values are valid YAML, which also takes care of quotes in the title
  const fields = Object.entries({ title, description: '', date: today(), ...defaults, draft: true })
    .map(([name, value]) => `${name}: ${name === 'date' ? value : JSON.stringify(value)}`)

  const file = join(blogDir, `${slug}.md`)
  mkdirSync(blogDir, { recursive: true })
  try {
    // The wx flag fails when the file exists, so a post is never overwritten
    writeFileSync(file, `---\n${fields.join('\n')}\n---\n\n`, { flag: 'wx' })
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error(`${relative(root, file)} already exists`)
    throw error
  }
  console.log(`Created ${relative(root, file)}`)
}

main().catch((error) => {
  console.error(`[blog:new] ${error.message}`)
  process.exit(1)
})
