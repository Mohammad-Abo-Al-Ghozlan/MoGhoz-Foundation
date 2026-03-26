import { sql } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { AboutEditor } from './about-editor'
import { requireAdminPageAccess } from '@/lib/admin-access'
import { hasAdminPageAccess } from '@/lib/rbac'

async function getAboutSections() {
  return sql`SELECT * FROM about ORDER BY section`
}

export default async function AboutAdminPage() {
  const user = await requireAdminPageAccess('about')
  const canWrite = await hasAdminPageAccess(user.role, 'about', 'write')
  const sections = await getAboutSections()
  
  const sectionMap: Record<string, { id: number; title: string; content: string; image_url: string | null }> = {}
  sections.forEach((s: { section: string; id: number; title: string; content: string; image_url: string | null }) => {
    sectionMap[s.section] = s
  })

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Edit About Page</h1>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Mission</CardTitle>
          </CardHeader>
          <CardContent>
            <AboutEditor 
              section="mission" 
              initialData={sectionMap.mission}
              canWrite={canWrite}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Vision</CardTitle>
          </CardHeader>
          <CardContent>
            <AboutEditor 
              section="vision" 
              initialData={sectionMap.vision}
              canWrite={canWrite}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Values</CardTitle>
          </CardHeader>
          <CardContent>
            <AboutEditor 
              section="values" 
              initialData={sectionMap.values}
              canWrite={canWrite}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Our Story / History</CardTitle>
          </CardHeader>
          <CardContent>
            <AboutEditor 
              section="history" 
              initialData={sectionMap.history}
              canWrite={canWrite}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
