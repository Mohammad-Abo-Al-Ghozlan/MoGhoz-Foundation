'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'

export function InterestForm({ campaignTitle, campaignSlug }: { campaignTitle: string; campaignSlug: string }) {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await fetch('/api/interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          phone: formData.get('phone'),
          organization: formData.get('organization'),
          project_type: campaignTitle,
          campaign_title: campaignTitle,
          campaign_slug: campaignSlug,
          message: formData.get('message'),
        }),
      })

      if (res.ok) {
        setSuccess(true)
      }
    } catch {
      // handle error silently
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="text-center py-4">
        <p className="text-primary font-medium">Thanks for your interest!</p>
        <p className="text-sm text-muted-foreground mt-2">We&apos;ll be in touch soon.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input name="name" required />
        </Field>
        <Field>
          <FieldLabel>Email</FieldLabel>
          <Input name="email" type="email" required />
        </Field>
        <Field>
          <FieldLabel>Phone (optional)</FieldLabel>
          <Input name="phone" type="tel" />
        </Field>
        <Field>
          <FieldLabel>Organization (optional)</FieldLabel>
          <Input name="organization" />
        </Field>
        <Field>
          <FieldLabel>How would you like to help?</FieldLabel>
          <Textarea name="message" rows={3} />
        </Field>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Spinner className="mr-2" />}
          Express Interest
        </Button>
      </FieldGroup>
    </form>
  )
}
