'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'

type AboutData = {
  id: number
  title: string
  content: string
  image_url: string | null
}

export function AboutEditor({ 
  section, 
  initialData,
  canWrite,
}: { 
  section: string
  initialData?: AboutData 
  canWrite: boolean
}) {
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setSaved(false)

    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await fetch('/api/admin/about', {
        method: initialData ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: initialData?.id,
          section,
          title: formData.get('title'),
          content: formData.get('content'),
          image_url: formData.get('image_url') || null,
        }),
      })

      if (res.ok) {
        setSaved(true)
        router.refresh()
        setTimeout(() => setSaved(false), 3000)
      }
    } catch {
      // handle error
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel>Title</FieldLabel>
          <Input 
            name="title" 
            defaultValue={initialData?.title || ''} 
            placeholder={`${section.charAt(0).toUpperCase() + section.slice(1)} title`}
            disabled={!canWrite}
          />
        </Field>
        <Field>
          <FieldLabel>Content</FieldLabel>
          <Textarea 
            name="content" 
            defaultValue={initialData?.content || ''} 
            rows={6}
            placeholder="Enter content..."
            disabled={!canWrite}
          />
        </Field>
        <Field>
          <FieldLabel>Image URL (optional)</FieldLabel>
          <Input 
            name="image_url" 
            defaultValue={initialData?.image_url || ''} 
            placeholder="https://..."
            disabled={!canWrite}
          />
        </Field>
        {canWrite ? (
          <div className="flex items-center gap-4">
            <Button type="submit" disabled={loading}>
              {loading && <Spinner className="mr-2" />}
              Save Changes
            </Button>
            {saved && (
              <span className="text-sm text-primary">Saved!</span>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">You have read-only access to this section.</p>
        )}
      </FieldGroup>
    </form>
  )
}
