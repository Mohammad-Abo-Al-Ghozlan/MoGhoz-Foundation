import { sql } from '@/lib/db'
import { Card, CardContent } from '@/components/ui/card'
import { Heart, Target, Eye, Users } from 'lucide-react'

async function getAboutContent() {
  const sections = await sql`SELECT * FROM about ORDER BY section`
  const sectionMap: Record<string, { title: string; content: string; image_url: string | null }> = {}
  sections.forEach((s: { section: string; title: string; content: string; image_url: string | null }) => {
    sectionMap[s.section] = s
  })
  return sectionMap
}

export default async function AboutPage() {
  const sections = await getAboutContent()

  return (
    <div>
      <section className="bg-gradient-to-br from-primary/10 via-background to-accent/10 py-16 md:py-24">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">About Us</h1>
            <p className="text-lg text-muted-foreground">
              {sections.story?.content || 
                'Hope Foundation has been working tirelessly to create positive change in communities worldwide since our founding. Our dedicated team and volunteers work together to address critical needs and build a better future.'}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Target className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Our Mission</h3>
                <p className="text-muted-foreground">
                  {sections.mission?.content || 
                    'To empower communities through sustainable programs that address education, healthcare, and economic development, creating lasting positive change.'}
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Eye className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Our Vision</h3>
                <p className="text-muted-foreground">
                  {sections.vision?.content || 
                    'A world where every individual has access to basic necessities, education, and opportunities to thrive regardless of their circumstances.'}
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-6">
              <CardContent className="pt-6">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <Heart className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Our Values</h3>
                <p className="text-muted-foreground">
                  {sections.values?.content || 
                    'Compassion, integrity, transparency, and collaboration guide everything we do. We believe in the power of community and collective action.'}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Our Story</h2>
            <div className="prose prose-lg max-w-none text-muted-foreground">
              <p>
                {sections.history?.content || 
                  `Founded in 2010, Hope Foundation began as a small community initiative with a handful of dedicated volunteers. What started as local food drives and educational workshops has grown into a global organization reaching millions of people across 15 countries.
                  
                  Our journey has been marked by countless stories of transformation - children gaining access to education, families receiving healthcare, and communities becoming self-sufficient. Each milestone reminds us why we do what we do.
                  
                  Today, we continue to expand our reach while staying true to our roots: putting people first, working alongside communities, and creating sustainable solutions that last.`}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Our Team</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { name: 'Sarah Johnson', role: 'Executive Director', initials: 'SJ' },
              { name: 'Michael Chen', role: 'Programs Director', initials: 'MC' },
              { name: 'Emily Rodriguez', role: 'Communications Lead', initials: 'ER' },
              { name: 'David Kim', role: 'Partnerships Manager', initials: 'DK' },
            ].map((member) => (
              <Card key={member.name} className="text-center p-6">
                <CardContent className="pt-6">
                  <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-xl font-semibold text-primary">{member.initials}</span>
                  </div>
                  <h3 className="font-semibold">{member.name}</h3>
                  <p className="text-sm text-muted-foreground">{member.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <h2 className="text-3xl font-bold mb-4">Join Our Team</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            We&apos;re always looking for passionate individuals who want to make a difference. 
            Whether as staff or volunteer, there&apos;s a place for you here.
          </p>
        </div>
      </section>
    </div>
  )
}
