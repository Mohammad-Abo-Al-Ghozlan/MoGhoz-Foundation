import { redirect } from 'next/navigation'
import { getCurrentUser } from './auth'
import { hasAdminPageAccess, type AdminPageKey } from './rbac'

export async function requireAdminPageAccess(
  pageKey: AdminPageKey,
  requiredAccess: 'read' | 'write' = 'read',
) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/admin-login')
  }

  const allowed = await hasAdminPageAccess(user.role, pageKey, requiredAccess)
  if (!allowed) {
    redirect('/admin')
  }

  return user
}
