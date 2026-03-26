import { requireAdminPageAccess } from '@/lib/admin-access'
import { ADMIN_PAGE_OPTIONS, getRoles } from '@/lib/rbac'
import { RolesManager } from './roles-manager'

export default async function RolesPage() {
  await requireAdminPageAccess('roles')
  const roles = await getRoles()

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Role Management</h1>
      <RolesManager initialRoles={roles} pageOptions={[...ADMIN_PAGE_OPTIONS]} />
    </div>
  )
}
