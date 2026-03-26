import { sql } from '@/lib/db'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { requireAdminPageAccess } from '@/lib/admin-access'

async function getSubmissions() {
  const contacts = await sql`SELECT * FROM contact_submissions ORDER BY created_at DESC`
  const interests = await sql`SELECT * FROM project_interest_submissions ORDER BY created_at DESC`

  let donations: any[] = []
  try {
    donations = await sql`SELECT * FROM donations ORDER BY created_at DESC`
  } catch {
    donations = []
  }

  return { contacts, interests, donations }
}

export default async function SubmissionsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  await requireAdminPageAccess('submissions')

  const { contacts, interests, donations } = await getSubmissions()
  const params = await searchParams
  const requestedTab = params.tab
  const activeTab = requestedTab === 'contacts' || requestedTab === 'interests' || requestedTab === 'donations'
    ? requestedTab
    : 'contacts'

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Submissions</h1>

      <Tabs defaultValue={activeTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="contacts">
            Contact Messages
            {contacts.filter((c: { read: boolean }) => !c.read).length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {contacts.filter((c: { read: boolean }) => !c.read).length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="interests">
            Project Interest
            {interests.filter((i: { read: boolean }) => !i.read).length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {interests.filter((i: { read: boolean }) => !i.read).length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="donations">
            Donations
            {donations.length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {donations.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contacts">
          <div className="space-y-4">
            {contacts.length > 0 ? (
              contacts.map((submission: { id: number; name: string; email: string; subject: string | null; message: string; read: boolean; created_at: string }) => (
                <Card key={submission.id} className={submission.read ? 'opacity-60' : ''}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          {submission.name}
                          {!submission.read && (
                            <span className="w-2 h-2 rounded-full bg-primary"></span>
                          )}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">{submission.email}</p>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(submission.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {submission.subject && (
                      <Badge variant="outline" className="w-fit">{submission.subject}</Badge>
                    )}
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground whitespace-pre-wrap">{submission.message}</p>
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-12">No contact submissions yet.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="interests">
          <div className="space-y-4">
            {interests.length > 0 ? (
              interests.map((submission: { id: number; name: string; email: string; phone: string | null; organization: string | null; project_type: string; message: string; read: boolean; created_at: string }) => (
                <Card key={submission.id} className={submission.read ? 'opacity-60' : ''}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          {submission.name}
                          {!submission.read && (
                            <span className="w-2 h-2 rounded-full bg-primary"></span>
                          )}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">{submission.email}</p>
                        {submission.phone && (
                          <p className="text-sm text-muted-foreground">{submission.phone}</p>
                        )}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(submission.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Badge>{submission.project_type}</Badge>
                      {submission.organization && (
                        <Badge variant="outline">{submission.organization}</Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground whitespace-pre-wrap">{submission.message}</p>
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-12">No project interest submissions yet.</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="donations">
          <div className="space-y-4">
            {donations.length > 0 ? (
              donations.map((submission: { id: number; name: string; email: string; phone: string | null; amount: number; donation_type: 'one-time' | 'monthly'; message: string | null; created_at: string }) => (
                <Card key={submission.id}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <CardTitle className="text-lg">{submission.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{submission.email}</p>
                        {submission.phone && (
                          <p className="text-sm text-muted-foreground">{submission.phone}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold">${Number(submission.amount).toFixed(2)}</p>
                        <Badge variant="outline" className="capitalize">
                          {submission.donation_type === 'one-time' ? 'One-time' : 'Monthly'}
                        </Badge>
                        <p className="text-sm text-muted-foreground mt-1">
                          {new Date(submission.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  {submission.message && (
                    <CardContent>
                      <p className="text-muted-foreground whitespace-pre-wrap">{submission.message}</p>
                    </CardContent>
                  )}
                </Card>
              ))
            ) : (
              <p className="text-center text-muted-foreground py-12">No donations yet.</p>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
