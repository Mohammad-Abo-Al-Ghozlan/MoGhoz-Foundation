'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { 
  LayoutDashboard, 
  FileText, 
  Briefcase, 
  Info, 
  Mail, 
  Settings,
  Users,
  ShieldCheck,
  LogOut,
  Heart
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import type { AdminPageKey, RolePermissions } from '@/lib/rbac'

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, pageKey: 'dashboard' as AdminPageKey },
  { href: '/admin/content', label: 'Content', icon: FileText, pageKey: 'content' as AdminPageKey },
  { href: '/admin/services', label: 'Services', icon: Briefcase, pageKey: 'services' as AdminPageKey },
  { href: '/admin/about', label: 'About Page', icon: Info, pageKey: 'about' as AdminPageKey },
  { href: '/admin/settings', label: 'Settings', icon: Settings, pageKey: 'settings' as AdminPageKey },
  { href: '/admin/submissions', label: 'Submissions', icon: Mail, pageKey: 'submissions' as AdminPageKey },
  { href: '/admin/users', label: 'Users', icon: Users, pageKey: 'users' as AdminPageKey },
  { href: '/admin/roles', label: 'Roles', icon: ShieldCheck, pageKey: 'roles' as AdminPageKey },
]

export function AdminSidebar({
  user,
  permissions,
}: {
  user: { name: string; email: string; role: string }
  permissions: RolePermissions
}) {
  const pathname = usePathname()
  const router = useRouter()
  const visibleNavItems = navItems.filter((item) => {
    const level = permissions[item.pageKey]
    return level === 'read' || level === 'read_write'
  })

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/admin/login')
  }

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
      <div className="p-4 border-b border-sidebar-border">
        <Link href="/admin" className="flex items-center gap-2">
          <Heart className="h-6 w-6 text-sidebar-primary fill-sidebar-primary" />
          <span className="font-bold text-sidebar-foreground">Admin Panel</span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {visibleNavItems.map((item) => {
          const isActive = pathname === item.href || 
            (item.href !== '/admin' && pathname.startsWith(item.href))
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                isActive 
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' 
                  : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50'
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-sidebar-border">
        <div className="mb-4">
          <p className="font-medium text-sm text-sidebar-foreground">{user.name}</p>
          <p className="text-xs text-sidebar-foreground/60">{user.email}</p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          className="w-full justify-start"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </aside>
  )
}
