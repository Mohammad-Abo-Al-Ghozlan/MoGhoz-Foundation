'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'

export function NewContentForm() {
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState('blog')
  const [published, setPublished] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)

    try {
      const res = await fetch('/api/admin/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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

  function generateSlug(title: string) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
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

      <h1 className="text-3xl font-bold mb-8">Create New Content</h1>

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
                      placeholder="Enter title"
                      required
                      onChange={(e) => {
                        const slugInput = document.querySelector('input[name="slug"]') as HTMLInputElement
                        if (slugInput && !slugInput.dataset.edited) {
                          slugInput.value = generateSlug(e.target.value)
                        }
                      }}
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Slug</FieldLabel>
                    <Input
                      name="slug"
                      placeholder="url-friendly-slug"
                      required
                      onKeyDown={(e) => {
                        ;(e.target as HTMLInputElement).dataset.edited = 'true'
                      }}
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Excerpt</FieldLabel>
                    <Textarea
                      name="excerpt"
                      placeholder="Brief description..."
                      rows={3}
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Body</FieldLabel>
                    <Textarea
                      name="body"
                      placeholder="Main content..."
                      rows={12}
                      required
                    />
                  </Field>

                  <Field>
                    <FieldLabel>Image URL (optional)</FieldLabel>
                    <Input
                      name="image_url"
                      placeholder="https://..."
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
                    Create Content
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
