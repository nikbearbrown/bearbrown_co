import posts from '@/data/public-content/posts.json'
import type { Metadata } from 'next'
import BlogFeed from './BlogFeed'

export const dynamic = 'force-static'

export const metadata: Metadata = {
  title: 'Blog - Bear Brown',
  description: 'Writing on AI, startups, education, and technology by Nik Bear Brown.',
}

export default async function BlogPage() {
  return (
    <div className="container px-4 md:px-6 mx-auto py-12">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tighter mb-4">Blog</h1>
        <p className="text-muted-foreground mb-10">
          Writing on AI, startups, education, and technology.
        </p>
        <BlogFeed posts={posts} />
      </div>
    </div>
  )
}
