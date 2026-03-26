import { sql } from '@/lib/db'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, HandCoins, Mail, Users, TrendingUp } from 'lucide-react'
import { requireAdminPageAccess } from '@/lib/admin-access'

function isUnknownColumnError(error: unknown, columnName: string) {
  return (
    error instanceof Error &&
    error.message.includes(`Unknown column '${columnName}'`)
  )
}

async function getStats() {
  const [contents, users] = await Promise.all([
    sql`SELECT COUNT(*) as count FROM contents WHERE published = true`,
    sql`SELECT COUNT(*) as count FROM users`,
  ])

  let contacts: Array<{ count: number }> = []
  let interests: Array<{ count: number }> = []
  let donations: Array<{ count: number }> = []

  try {
    contacts = await sql`SELECT COUNT(*) as count FROM contact_submissions WHERE \`read\` = 0`
  } catch (error) {
    if (!isUnknownColumnError(error, 'read')) throw error
    contacts = await sql`SELECT COUNT(*) as count FROM contact_submissions`
  }

  try {
    interests = await sql`SELECT COUNT(*) as count FROM project_interest_submissions WHERE \`read\` = 0`
  } catch (error) {
    if (!isUnknownColumnError(error, 'read')) throw error
    interests = await sql`SELECT COUNT(*) as count FROM project_interest_submissions`
  }

  try {
    donations = await sql`SELECT COUNT(*) as count FROM donations`
  } catch {
    donations = [{ count: 0 }]
  }

  return {
    publishedContent: Number(contents[0]?.count || 0),
    unreadContacts: Number(contacts[0]?.count || 0),
    unreadInterests: Number(interests[0]?.count || 0),
    totalUsers: Number(users[0]?.count || 0),
    totalDonations: Number(donations[0]?.count || 0),
  }
}

async function getRecentContent() {
  return sql`
    SELECT id, title, type, published, created_at 
    FROM contents 
    ORDER BY created_at DESC 
    LIMIT 5
  `
}

async function getRecentSubmissions() {
  try {
    return await sql`
      SELECT id, name, email, subject, \`read\`, created_at 
      FROM contact_submissions 
      ORDER BY created_at DESC 
      LIMIT 5
    `
  } catch (error) {
    if (
      !isUnknownColumnError(error, 'subject') &&
      !isUnknownColumnError(error, 'read')
    ) {
      throw error
    }

    const rows = await sql`
      SELECT id, name, email, created_at 
      FROM contact_submissions 
      ORDER BY created_at DESC 
      LIMIT 5
    `

    return rows.map((row: { id: number; name: string; email: string; created_at: string }) => ({
      ...row,
      subject: null,
      read: false,
    }))
  }
}

async function getRecentDonations() {
  try {
    return await sql`
      SELECT id, name, email, phone, amount, donation_type, created_at
      FROM donations
      ORDER BY created_at DESC
      LIMIT 5
    `
  } catch {
    return []
  }
}

export default async function AdminDashboard() {
  await requireAdminPageAccess('dashboard')

  const [stats, recentContent, recentSubmissions, recentDonations] = await Promise.all([
    getStats(),
    getRecentContent(),
    getRecentSubmissions(),
    getRecentDonations(),
  ])

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-4">
          <Link href="/admin/settings" className="text-sm font-medium text-primary hover:underline">
            Manage Settings
          </Link>
          <Link href="/admin/roles" className="text-sm font-medium text-primary hover:underline">
            Manage Roles
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <Link href="/admin/content" className="block">
        <Card className="transition-colors hover:border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Published Content</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.publishedContent}</div>
          </CardContent>
        </Card>
        </Link>

        <Link href="/admin/submissions?tab=contacts" className="block">
        <Card className="transition-colors hover:border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Unread Messages</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.unreadContacts}</div>
          </CardContent>
        </Card>
        </Link>

        <Link href="/admin/submissions?tab=interests" className="block">
        <Card className="transition-colors hover:border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">New Interests</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.unreadInterests}</div>
          </CardContent>
        </Card>
        </Link>

        <Link href="/admin/users" className="block">
        <Card className="transition-colors hover:border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Team Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
          </CardContent>
        </Card>
        </Link>

        <Link href="/admin/submissions?tab=donations" className="block">
        <Card className="transition-colors hover:border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Donations</CardTitle>
            <HandCoins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalDonations}</div>
          </CardContent>
        </Card>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>
              <Link href="/admin/content" className="hover:text-primary transition-colors">Recent Content</Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentContent.length > 0 ? (
              <div className="space-y-4">
                {recentContent.map((item: { id: number; title: string; type: string; published: boolean; created_at: string }) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.type} • {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${item.published ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                      {item.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No content yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <Link href="/admin/submissions?tab=contacts" className="hover:text-primary transition-colors">Recent Submissions</Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentSubmissions.length > 0 ? (
              <div className="space-y-4">
                {recentSubmissions.map((item: { id: number; name: string; email: string; subject: string | null; read: boolean; created_at: string }) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {item.subject || 'No subject'} • {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-primary"></span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No submissions yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              <Link href="/admin/submissions?tab=donations" className="hover:text-primary transition-colors">Recent Donations</Link>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentDonations.length > 0 ? (
              <div className="space-y-4">
                {recentDonations.map((item: { id: number; name: string; email: string; phone: string | null; amount: number; donation_type: 'one-time' | 'monthly'; created_at: string }) => (
                  <div key={item.id} className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium">{item.name}</p>
                      <p className="text-sm text-muted-foreground">{item.email}</p>
                      {item.phone && (
                        <p className="text-sm text-muted-foreground">{item.phone}</p>
                      )}
                      <p className="text-sm text-muted-foreground">
                        {new Date(item.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">${Number(item.amount).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {item.donation_type === 'one-time' ? 'One-time' : 'Monthly'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No donations yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
