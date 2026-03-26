import Link from 'next/link'
import { sql } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, ArrowRight } from 'lucide-react'

async function getContent() {
  const blog = await sql`
    SELECT id, title, slug, excerpt, image_url, created_at 
    FROM contents 
    WHERE type = 'blog' AND published = true 
    ORDER BY created_at DESC
  `
  const news = await sql`
    SELECT id, title, slug, excerpt, image_url, created_at 
    FROM contents 
    WHERE type = 'news' AND published = true 
    ORDER BY created_at DESC
  `
  return { blog, news }
}

function ContentCard({ item, type }: { item: { id: number; title: string; slug: string; excerpt: string | null; image_url: string | null; created_at: string }; type: string }) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1">
      {item.image_url && (
        <div className="aspect-video bg-muted">
          <img 
            src={item.image_url} 
            alt={item.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <CardHeader>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Calendar className="h-4 w-4" />
          {new Date(item.created_at).toLocaleDateString()}
        </div>
        <CardTitle className="line-clamp-2">{item.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground line-clamp-3 mb-4">{item.excerpt}</p>
        <Button variant="link" className="p-0" asChild>
          <Link href={`/blog/${item.slug}`}>
            Read More <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

export default async function BlogPage() {
  const { blog, news } = await getContent()
  const allContent = [...blog, ...news].sort((a, b) => 
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return (
    <div>
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Blog & News</h1>
            <p className="text-lg text-muted-foreground">
              Stay updated with our latest stories, insights, and announcements. 
              Learn about the impact we&apos;re making together.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          {allContent.length > 0 ? (
            <Tabs defaultValue="all" className="w-full">
              <TabsList className="mb-8">
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="blog">Blog Posts</TabsTrigger>
                <TabsTrigger value="news">News</TabsTrigger>
              </TabsList>

              <TabsContent value="all">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {allContent.map((item) => (
                    <ContentCard key={item.id} item={item} type="all" />
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="blog">
                {blog.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {blog.map((item: { id: number; title: string; slug: string; excerpt: string | null; image_url: string | null; created_at: string }) => (
                      <ContentCard key={item.id} item={item} type="blog" />
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-12">No blog posts yet.</p>
                )}
              </TabsContent>

              <TabsContent value="news">
                {news.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {news.map((item: { id: number; title: string; slug: string; excerpt: string | null; image_url: string | null; created_at: string }) => (
                      <ContentCard key={item.id} item={item} type="news" />
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-12">No news articles yet.</p>
                )}
              </TabsContent>
            </Tabs>
          ) : (
            <div className="text-center py-12">
              <div className="max-w-md mx-auto">
                <h2 className="text-2xl font-semibold mb-4">Coming Soon</h2>
                <p className="text-muted-foreground mb-6">
                  We&apos;re working on bringing you great content. Check back soon!
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
