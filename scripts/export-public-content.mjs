import { neon } from '@neondatabase/serverless'
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import nextEnv from '@next/env'

nextEnv.loadEnvConfig(process.cwd())
if (!process.env.DATABASE_URL) {
  console.error('Refreshing public content requires DATABASE_URL. Regular builds use the reviewed files already in Git.')
  process.exit(1)
}

const sql = neon(process.env.DATABASE_URL)
try {
  // One consistent, read-only snapshot. Never copy drafts or select entire rows.
  const [posts, videos, tools, sections, articles] = await sql.transaction([
    sql`SELECT id, title, subtitle, slug, excerpt, cover_image, tags, published_at, created_at, updated_at, content, byline
        FROM blog_posts WHERE published = true ORDER BY published_at DESC, slug`,
    sql`SELECT id, title, description, youtube_id, tags, pinned, published_at
        FROM videos WHERE published = true AND pinned IS NOT NULL ORDER BY published_at DESC, id`,
    sql`SELECT id, name, slug, description, tool_type, claude_url, tags, artifact_id, artifact_embed_code, updated_at
        FROM tools ORDER BY created_at DESC, slug`,
    sql`SELECT id, title, slug, description, substack_url, article_count, updated_at
        FROM substack_sections ORDER BY created_at DESC, slug`,
    sql`SELECT id, section_id, slug, title, subtitle, excerpt, content, original_url, published_at, to_jsonb(substack_articles)->>'display_date' AS display_date
        FROM substack_articles ORDER BY published_at DESC, slug`,
  ], { isolationLevel: 'RepeatableRead', readOnly: true })
  const output = process.argv[2] ?? '.generated'
  mkdirSync(output, { recursive: true })
  for (const [key, rows] of Object.entries({ posts, videos, tools, sections, articles })) {
    writeFileSync(`${output}/${key}.json.tmp`, JSON.stringify(rows), { mode: 0o600 })
    renameSync(`${output}/${key}.json.tmp`, `${output}/${key}.json`)
    console.log(`Public snapshot: ${rows.length} ${key}`)
  }
} catch {
  // Do not print credentials, payloads or database error detail in build logs.
  console.error('Public content export failed. Check the configured database and schema.')
  process.exit(1)
}
