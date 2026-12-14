// Run after next build, using the same committed inputs as the public routes.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const json = (p) => JSON.parse(readFileSync(p, 'utf8'))
const skills = json('data/skills/catalog.json')
const audited = json('data/catalog/audit-entries.json')
const manifest = json('.next/prerender-manifest.json')
const app = '.next/server/app'

assert.ok(skills.length > 0)
assert.ok(audited.some((entry) => entry.typeSlug === 'skills'))
const expected = [
  '/skills', '/claude/skills',
  ...skills.flatMap(({ slug }) => [`/skills/${slug}`, `/skills/${slug}/skill.md`]),
  ...audited.map(({ typeSlug, urlSlug }) => `/claude/${typeSlug}/${urlSlug}`),
]
for (const route of expected) {
  const entry = manifest.routes[route]
  assert.equal(entry?.initialRevalidateSeconds, false, `${route} is not prebuilt without revalidation`)
  if (route.endsWith('/skill.md')) {
    const slug = route.split('/')[2]
    const source = readFileSync(join('content/skills', slug, 'SKILL.md'))
    const packaged = readFileSync(join(app, `${route.slice(1)}.body`))
    assert.deepEqual(packaged, source, `${route} changed the downloadable source`)
    const { headers } = json(join(app, `${route.slice(1)}.meta`))
    assert.match(headers['content-type'], /^text\/markdown\b/)
    assert.match(headers['content-disposition'], /filename="SKILL\.md"/)
  } else {
    assert.ok(readFileSync(join(app, `${route.slice(1)}.html`), 'utf8').length > 0)
  }
}
for (const route of ['/skills/[slug]', '/skills/[slug]/skill.md', '/claude/[type]', '/claude/[type]/[slug]']) {
  assert.equal(manifest.dynamicRoutes[route]?.fallback, false, `${route} still falls back to runtime`)
}
console.log(`Verified ${new Set(expected).size} prerendered skill/audit routes, including ${skills.length} exact Markdown downloads.`)
