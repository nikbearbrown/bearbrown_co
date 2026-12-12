import { NextResponse } from 'next/server'
import posts from '@/.generated/posts.json'

export const dynamic = 'force-static'
export function GET() {
  return NextResponse.json(posts.map(({ id, title, subtitle, slug, excerpt, published_at }) =>
    ({ id, title, subtitle, slug, excerpt, published_at })))
}
