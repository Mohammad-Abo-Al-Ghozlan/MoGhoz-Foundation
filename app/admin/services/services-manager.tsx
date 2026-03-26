'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'

type Service = {
  id: number
  title: string
  description: string
  icon: string | null
}

const iconOptions = [
  { value: 'education', label: 'Education' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'housing', label: 'Housing' },
  { value: 'food', label: 'Food' },
  { value: 'employment', label: 'Employment' },
  { value: 'community', label: 'Community' },
]

export function ServicesManager({
  initialServices,
  canWrite,
}: {
  initialServices: Service[]
  canWrite: boolean
}) {
  const [services, setServices] = useState(initialServices)
  const [loading, setLoading] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const router = useRouter()

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await fetch('/api/admin/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.get('title'),
          description: formData.get('description'),
          icon: formData.get('icon'),
        }),
      })

      if (res.ok) {
        setShowNew(false)
        router.refresh()
      }
    } catch {
      // handle error
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete(id: number) {
    try {
      await fetch(`/api/admin/services?id=${id}`, { method: 'DELETE' })
      setServices(services.filter(s => s.id !== id))
      router.refresh()
    } catch {
      // handle error
    }
  }

  return (
    <div className="space-y-4">
      {services.map((service) => (
        <div 
          key={service.id} 
          className="flex items-start gap-4 p-4 border rounded-lg bg-card"
        >
          <GripVertical className="h-5 w-5 text-muted-foreground mt-1 cursor-move" />
          <div className="flex-1">
            <h3 className="font-medium">{service.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">{service.description}</p>
            {service.icon && (
              <span className="text-xs bg-muted px-2 py-1 rounded mt-2 inline-block">
                {service.icon}
              </span>
            )}
          </div>
          {canWrite && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(service.id)}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          )}
        </div>
      ))}

      {canWrite && showNew ? (
        <form onSubmit={handleAdd} className="p-4 border rounded-lg bg-muted/50">
          <FieldGroup>
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input name="title" placeholder="Service title" required />
            </Field>
            <Field>
              <FieldLabel>Description</FieldLabel>
              <Textarea name="description" placeholder="Service description" rows={3} required />
            </Field>
            <Field>
              <FieldLabel>Icon</FieldLabel>
              <Select name="icon">
                <SelectTrigger>
                  <SelectValue placeholder="Select an icon" />
                </SelectTrigger>
                <SelectContent>
                  {iconOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>
                {loading && <Spinner className="mr-2" />}
                Add Service
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowNew(false)}>
                Cancel
              </Button>
            </div>
          </FieldGroup>
        </form>
      ) : canWrite ? (
        <Button onClick={() => setShowNew(true)} variant="outline" className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Add Service
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">You have read-only access to services.</p>
      )}
    </div>
  )
}
