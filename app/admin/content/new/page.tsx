import { requireAdminPageAccess } from '@/lib/admin-access'
import { NewContentForm } from './new-content-form'

export default async function NewContentPage() {
  await requireAdminPageAccess('content', 'write')
  return <NewContentForm />
}
