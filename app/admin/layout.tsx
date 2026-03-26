import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/auth'
import { AdminSidebar } from '@/components/admin/admin-sidebar'
import { getRolePermissions } from '@/lib/rbac'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/admin-login')
  }

  const permissions = await getRolePermissions(user.role)

  return (
    <div className="min-h-screen flex">
      <AdminSidebar user={user} permissions={permissions} />
      <main className="flex-1 bg-background">
        {children}
      </main>
    </div>
  )
}
