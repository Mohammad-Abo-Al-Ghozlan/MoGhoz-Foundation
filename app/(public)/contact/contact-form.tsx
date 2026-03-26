'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'

export function ContactForm() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [subject, setSubject] = useState('')

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('email'),
          subject: subject,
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
      <div className="text-center py-8">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold mb-2">Message Sent!</h3>
        <p className="text-muted-foreground">
          Thank you for reaching out. We&apos;ll get back to you as soon as possible.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field>
            <FieldLabel>Name</FieldLabel>
            <Input name="name" placeholder="Your name" required />
          </Field>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input name="email" type="email" placeholder="your@email.com" required />
          </Field>
        </div>

        <Field>
          <FieldLabel>Subject</FieldLabel>
          <Select value={subject} onValueChange={setSubject} required>
            <SelectTrigger>
              <SelectValue placeholder="Select a subject" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="general">General Inquiry</SelectItem>
              <SelectItem value="volunteering">Volunteering</SelectItem>
              <SelectItem value="partnership">Partnership</SelectItem>
              <SelectItem value="donation">Donation Question</SelectItem>
              <SelectItem value="media">Media Inquiry</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </Field>

        <Field>
          <FieldLabel>Message</FieldLabel>
          <Textarea 
            name="message" 
            placeholder="How can we help you?" 
            rows={6}
            required 
          />
        </Field>

        <Button type="submit" size="lg" disabled={loading}>
          {loading && <Spinner className="mr-2" />}
          Send Message
        </Button>
      </FieldGroup>
    </form>
  )
}
