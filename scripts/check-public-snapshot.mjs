import { readFileSync } from 'node:fs'
const schemas = {
  posts: 'id title subtitle slug excerpt cover_image tags published_at created_at updated_at content byline',
  videos: 'id title description youtube_id tags pinned published_at',
  tools: 'id name slug description tool_type claude_url tags artifact_id artifact_embed_code updated_at',
  sections: 'id title slug description substack_url article_count updated_at',
  articles: 'id section_id slug title subtitle excerpt content original_url published_at display_date',
}
const snapshot = {}
for (const [key, fields] of Object.entries(schemas)) {
  const raw = readFileSync(new URL(`../data/public-content/${key}.json`, import.meta.url), 'utf8')
  if (/postgres(?:ql)?:\/\/[^\s]+:|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sk-(?:proj-)?[A-Za-z0-9_-]{30,}/i.test(raw)) {
    throw new Error(`Credential-like content in ${key}; verify the public snapshot before publishing`)
  }
  const rows = JSON.parse(raw)
  if (!Array.isArray(rows)) throw new Error(`Expected a public ${key} array`)
  const allowed = new Set(fields.split(' '))
  const routeIds = new Set()
  for (const row of rows) {
    if (!row || typeof row !== 'object' || Array.isArray(row) || Object.keys(row).some(field => !allowed.has(field))) {
      throw new Error(`Unexpected public fields in ${key}`)
    }
    const id = key === 'articles' ? `${row.section_id}/${row.slug}` : (row.slug ?? row.youtube_id)
    if (typeof id !== 'string' || !id || routeIds.has(id)) throw new Error(`Missing or duplicate public route ID in ${key}`)
    routeIds.add(id)
  }
  snapshot[key] = rows
  console.log(`Offline public snapshot: ${rows.length} ${key}`)
}
for (const article of snapshot.articles) {
  if (!snapshot.sections.some(section => section.id === article.section_id)) throw new Error('Public article has no section')
}
