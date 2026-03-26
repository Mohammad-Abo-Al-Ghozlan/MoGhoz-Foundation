import Link from 'next/link'
import { sql } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, ArrowRight } from 'lucide-react'

async function getCampaigns() {
  return sql`
    SELECT id, title, slug, excerpt, body, image_url, created_at 
    FROM contents 
    WHERE type = 'campaign' AND published = true 
    ORDER BY created_at DESC
  `
}

export default async function CampaignsPage() {
  const campaigns = await getCampaigns()

  return (
    <div>
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">Our Campaigns</h1>
            <p className="text-lg text-muted-foreground">
              Join our active initiatives and help us create meaningful change. Each campaign addresses 
              critical needs and every contribution makes a difference.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          {campaigns.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {campaigns.map((campaign: { id: number; title: string; slug: string; excerpt: string | null; image_url: string | null; created_at: string }) => (
                <Card key={campaign.id} className="overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1">
                  {campaign.image_url && (
                    <div className="aspect-video bg-muted">
                      <img 
                        src={campaign.image_url} 
                        alt={campaign.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                      <Calendar className="h-4 w-4" />
                      {new Date(campaign.created_at).toLocaleDateString()}
                    </div>
                    <CardTitle className="line-clamp-2">{campaign.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground line-clamp-3 mb-4">{campaign.excerpt}</p>
                    <Button asChild>
                      <Link href={`/campaigns/${campaign.slug}`}>
                        Support This Campaign <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="max-w-md mx-auto">
                <h2 className="text-2xl font-semibold mb-4">No Active Campaigns</h2>
                <p className="text-muted-foreground mb-6">
                  We&apos;re currently preparing new initiatives. Check back soon or subscribe to our newsletter for updates.
                </p>
                <Button asChild>
                  <Link href="/contact">Get Notified</Link>
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">Start Your Own Campaign</h2>
            <p className="text-muted-foreground mb-8">
              Have an idea for a community project? We support grassroots initiatives and can help 
              you turn your vision into reality. Let&apos;s work together to make it happen.
            </p>
            <Button size="lg" asChild>
              <Link href="/contact">Propose a Campaign</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
