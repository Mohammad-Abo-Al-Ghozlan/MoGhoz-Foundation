import Link from 'next/link'
import { sql } from '@/lib/db'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Edit, Eye } from 'lucide-react'
import { requireAdminPageAccess } from '@/lib/admin-access'
import { hasAdminPageAccess } from '@/lib/rbac'

async function getContents() {
  return sql`
    SELECT c.*, u.name as author_name 
    FROM contents c 
    LEFT JOIN users u ON c.author_id = u.id 
    ORDER BY c.created_at DESC
  `
}

export default async function ContentPage() {
  const user = await requireAdminPageAccess('content')
  const canWrite = await hasAdminPageAccess(user.role, 'content', 'write')
  const contents = await getContents()

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Content Management</h1>
        {canWrite && (
          <Button asChild>
            <Link href="/admin/content/new">
              <Plus className="h-4 w-4 mr-2" />
              New Content
            </Link>
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Content</CardTitle>
        </CardHeader>
        <CardContent>
          {contents.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {contents.map((item: { id: number; title: string; slug: string; type: string; author_name: string | null; published: boolean; created_at: string }) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.title}</TableCell>
                    <TableCell>
                      <span className="capitalize">{item.type}</span>
                    </TableCell>
                    <TableCell>{item.author_name || '-'}</TableCell>
                    <TableCell>
                      <span className={`text-xs px-2 py-1 rounded ${item.published ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                        {item.published ? 'Published' : 'Draft'}
                      </span>
                    </TableCell>
                    <TableCell>{new Date(item.created_at).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {canWrite && (
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/admin/content/${item.id}`}>
                              <Edit className="h-4 w-4" />
                            </Link>
                          </Button>
                        )}
                        {item.published && (
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={item.type === 'campaign' ? `/campaigns/${item.slug}` : `/blog/${item.slug}`} target="_blank">
                              <Eye className="h-4 w-4" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-8">No content yet. Create your first piece!</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
