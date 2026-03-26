import { notFound } from 'next/navigation'
import Link from 'next/link'
import { sql } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Calendar, ArrowLeft, Share2, User } from 'lucide-react'

async function getPost(slug: string) {
  const posts = await sql`
    SELECT c.*, u.name as author_name 
    FROM contents c 
    LEFT JOIN users u ON c.author_id = u.id 
    WHERE c.slug = ${slug} AND c.published = true AND (c.type = 'blog' OR c.type = 'news')
  `
  return posts[0]
}

async function getRelatedPosts(type: string, currentId: number) {
  return sql`
    SELECT id, title, slug, created_at 
    FROM contents 
    WHERE type = ${type} AND published = true AND id != ${currentId}
    ORDER BY created_at DESC 
    LIMIT 3
  `
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug)

  if (!post) {
    notFound()
  }

  const relatedPosts = await getRelatedPosts(post.type, post.id)

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <Link 
          href="/blog" 
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-8"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Blog
        </Link>

        <article className="max-w-3xl mx-auto">
          {post.image_url && (
            <div className="aspect-video rounded-lg overflow-hidden bg-muted mb-8">
              <img 
                src={post.image_url} 
                alt={post.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
            <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs uppercase font-medium">
              {post.type}
            </span>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              {new Date(post.created_at).toLocaleDateString()}
            </div>
            {post.author_name && (
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                {post.author_name}
              </div>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{post.title}</h1>
          
          {post.excerpt && (
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">{post.excerpt}</p>
          )}

          <div className="prose prose-lg max-w-none">
            {post.body.split('\n').map((paragraph: string, i: number) => (
              paragraph.trim() && <p key={i} className="text-muted-foreground mb-4 leading-relaxed">{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 pt-8 border-t flex items-center justify-between">
            <Button variant="outline" size="sm">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
          </div>
        </article>

        {relatedPosts.length > 0 && (
          <div className="max-w-3xl mx-auto mt-16 pt-8 border-t">
            <h2 className="text-2xl font-bold mb-6">Related Posts</h2>
            <div className="space-y-4">
              {relatedPosts.map((related: { id: number; title: string; slug: string; created_at: string }) => (
                <Link 
                  key={related.id} 
                  href={`/blog/${related.slug}`}
                  className="block p-4 rounded-lg border hover:bg-secondary/50 transition-colors"
                >
                  <p className="font-medium text-foreground">{related.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {new Date(related.created_at).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
