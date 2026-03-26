import { sql } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ServicesManager } from './services-manager'
import { requireAdminPageAccess } from '@/lib/admin-access'
import { hasAdminPageAccess } from '@/lib/rbac'

async function getServices() {
  return sql`SELECT * FROM services ORDER BY id`
}

export default async function ServicesAdminPage() {
  const user = await requireAdminPageAccess('services')
  const canWrite = await hasAdminPageAccess(user.role, 'services', 'write')
  const services = await getServices()

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Manage Services</h1>

      <Card>
        <CardHeader>
          <CardTitle>Services</CardTitle>
        </CardHeader>
        <CardContent>
          <ServicesManager
            initialServices={services as { id: number; title: string; description: string; icon: string | null }[]}
            canWrite={canWrite}
          />
        </CardContent>
      </Card>
    </div>
  )
}
