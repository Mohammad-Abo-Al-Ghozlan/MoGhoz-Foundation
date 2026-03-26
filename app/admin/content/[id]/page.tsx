import { notFound } from 'next/navigation'
import { sql } from '@/lib/db'
import { ContentEditForm } from './content-edit-form'
import { requireAdminPageAccess } from '@/lib/admin-access'

async function getContent(id: string) {
  const contents = await sql`SELECT * FROM contents WHERE id = ${id}`
  return contents[0]
}

export default async function EditContentPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPageAccess('content', 'write')

  const { id } = await params
  const content = await getContent(id)

  if (!content) {
    notFound()
  }

  return <ContentEditForm content={content} />
}
