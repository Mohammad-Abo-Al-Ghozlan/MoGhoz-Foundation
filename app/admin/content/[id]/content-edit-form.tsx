'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

type Content = {
  id: number
  type: string
  title: string
  slug: string
  excerpt: string | null
  body: string
  image_url: string | null
  published: boolean
}

export function ContentEditForm({ content }: { content: Content }) {
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [type, setType] = useState(content.type)
  const [published, setPublished] = useState(content.published)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: content.id,
          type,
          title: formData.get('title'),
          slug: formData.get('slug'),
          excerpt: formData.get('excerpt'),
          body: formData.get('body'),
          image_url: formData.get('image_url') || null,
          published,
        }),
      })

      if (res.ok) {
        router.push('/admin/content')
        router.refresh()
      }
    } catch {
      // handle error
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/content?id=${content.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        router.push('/admin/content')
        router.refresh()
      }
    } catch {
      // handle error
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="p-8">
      <Link 
        href="/admin/content" 
        className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Content
      </Link>

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Edit Content</h1>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this content?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the content.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Content Details</CardTitle>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel>Title</FieldLabel>
                    <Input 
                      name="title" 
                      defaultValue={content.title}
                      required
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Slug</FieldLabel>
                    <Input 
                      name="slug" 
                      defaultValue={content.slug}
                      required
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Excerpt</FieldLabel>
                    <Textarea 
                      name="excerpt" 
                      defaultValue={content.excerpt || ''}
                      rows={3}
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Body</FieldLabel>
                    <Textarea 
                      name="body" 
                      defaultValue={content.body}
                      rows={12}
                      required
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Image URL (optional)</FieldLabel>
                    <Input 
                      name="image_url" 
                      defaultValue={content.image_url || ''}
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel>Content Type</FieldLabel>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="blog">Blog Post</SelectItem>
                        <SelectItem value="news">News</SelectItem>
                        <SelectItem value="campaign">Campaign</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field>
                    <div className="flex items-center justify-between">
                      <FieldLabel className="mb-0">Published</FieldLabel>
                      <Switch 
                        checked={published} 
                        onCheckedChange={setPublished}
                      />
                    </div>
                  </Field>

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading && <Spinner className="mr-2" />}
                    Save Changes
                  </Button>
                </FieldGroup>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  )
}
