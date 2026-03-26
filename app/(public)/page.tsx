import Link from 'next/link'
import { sql } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Heart, Users, Globe, ArrowRight, Calendar } from 'lucide-react'

async function getLatestContent() {
  return sql`
    SELECT id, title, slug, excerpt, type, created_at 
    FROM contents 
    WHERE type IN ('campaign', 'news', 'blog') AND published = true
    ORDER BY created_at DESC 
    LIMIT 6
  `
}

async function getServices() {
  return sql`SELECT * FROM services ORDER BY id LIMIT 6`
}

export default async function HomePage() {
  const [latestContent, services] = await Promise.all([
    getLatestContent(),
    getServices(),
  ])

  return (
    <div>
      <section className="relative py-20 md:py-32 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/hero-home-bg.png')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/65 to-accent/20"
          aria-hidden="true"
        />
        <div className="container relative z-10 mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">
              Together We Can Create Lasting Change
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 text-pretty">
              Hope Foundation works with communities worldwide to provide essential services, 
              education, and support for those in need. Join us in making a difference.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link href="/donate">Donate Now</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/about">Learn More</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center gap-4 p-6 rounded-lg bg-primary/5">
              <div className="p-3 rounded-full bg-primary/10">
                <Heart className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-3xl font-bold text-foreground">50K+</p>
                <p className="text-muted-foreground">Lives Impacted</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-6 rounded-lg bg-primary/5">
              <div className="p-3 rounded-full bg-primary/10">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-3xl font-bold text-foreground">200+</p>
                <p className="text-muted-foreground">Volunteers</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-6 rounded-lg bg-primary/5">
              <div className="p-3 rounded-full bg-primary/10">
                <Globe className="h-8 w-8 text-primary" />
              </div>
              <div>
                <p className="text-3xl font-bold text-foreground">15</p>
                <p className="text-muted-foreground">Countries</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {services.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Our Services</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                We provide comprehensive support through various programs designed to address community needs.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service: { id: number; title: string; description: string; icon: string | null }) => (
                <Card key={service.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {service.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{service.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="text-center mt-8">
              <Button variant="outline" asChild>
                <Link href="/services">View All Services <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {latestContent.length > 0 && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">Latest Updates</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                See the latest published campaigns, news, and stories in one place.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestContent.map((item: { id: number; title: string; slug: string; excerpt: string | null; type: 'campaign' | 'news' | 'blog'; created_at: string }) => (
                <Card key={item.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(item.created_at).toLocaleDateString()}
                    </div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{item.type}</p>
                    <CardTitle className="line-clamp-2">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground line-clamp-3 mb-4">{item.excerpt}</p>
                    <Button variant="link" className="p-0" asChild>
                      <Link href={item.type === 'campaign' ? `/campaigns/${item.slug}` : `/blog/${item.slug}`}>
                        Read More <ArrowRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Make a Difference?</h2>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8">
            Your support can transform lives. Whether through donation, volunteering, or spreading awareness, 
            every action counts.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" variant="secondary" asChild>
              <Link href="/donate">Donate Now</Link>
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10" asChild>
              <Link href="/contact">Get Involved</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
