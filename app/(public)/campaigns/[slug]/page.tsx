import { notFound } from 'next/navigation'
import Link from 'next/link'
import { sql } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar, ArrowLeft, Share2 } from 'lucide-react'
import { InterestForm } from './interest-form'

async function getCampaign(slug: string) {
  const campaigns = await sql`
    SELECT c.*, u.name as author_name 
    FROM contents c 
    LEFT JOIN users u ON c.author_id = u.id 
    WHERE c.slug = ${slug} AND c.type = 'campaign' AND c.published = true
  `
  return campaigns[0]
}

export default async function CampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const campaign = await getCampaign(slug)

  if (!campaign) {
    notFound()
  }

  return (
    <div className="py-8">
      <div className="container mx-auto px-4">
        <Link 
          href="/campaigns" 
          className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-8"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Campaigns
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {campaign.image_url && (
              <div className="aspect-video rounded-lg overflow-hidden bg-muted mb-8">
                <img 
                  src={campaign.image_url} 
                  alt={campaign.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {new Date(campaign.created_at).toLocaleDateString()}
              </div>
              {campaign.author_name && (
                <span>By {campaign.author_name}</span>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-6">{campaign.title}</h1>
            
            {campaign.excerpt && (
              <p className="text-lg text-muted-foreground mb-8">{campaign.excerpt}</p>
            )}

            <div className="prose prose-lg max-w-none">
              {campaign.body.split('\n').map((paragraph: string, i: number) => (
                <p key={i} className="text-muted-foreground mb-4">{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 pt-8 border-t">
              <Button variant="outline" size="sm">
                <Share2 className="mr-2 h-4 w-4" />
                Share This Campaign
              </Button>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Support This Campaign</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Your support helps us reach more people and create lasting impact.
                  </p>
                  <Button className="w-full" size="lg" asChild>
                    <Link href="/donate">Donate Now</Link>
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Get Involved</CardTitle>
                </CardHeader>
                <CardContent>
                  <InterestForm campaignTitle={campaign.title} campaignSlug={campaign.slug} />
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
