import { requireAdminPageAccess } from '@/lib/admin-access'
import { hasAdminPageAccess } from '@/lib/rbac'
import { getSiteSettings } from '@/lib/site-settings'
import { SettingsManager } from './settings-manager'

export default async function SettingsPage() {
  const user = await requireAdminPageAccess('settings', 'read')
  const canWrite = await hasAdminPageAccess(user.role, 'settings', 'write')
  const settings = await getSiteSettings()

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Site Settings</h1>
      <SettingsManager initialSettings={settings} canWrite={canWrite} />
    </div>
  )
}
