'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Spinner } from '@/components/ui/spinner'
import type { SiteSettings } from '@/lib/site-settings'

export function SettingsManager({
  initialSettings,
  canWrite,
}: {
  initialSettings: SiteSettings
  canWrite: boolean
}) {
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [logoPath, setLogoPath] = useState(initialSettings.logo_url)
  const [faviconPath, setFaviconPath] = useState(initialSettings.favicon_url)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!canWrite) return

    setLoading(true)
    setSaved(false)
    setError('')

    const formData = new FormData(e.currentTarget)

    try {
      let nextLogoPath = logoPath
      let nextFaviconPath = faviconPath

      const logoFile = formData.get('logo_file') as File | null
      const faviconFile = formData.get('favicon_file') as File | null

      if ((logoFile && logoFile.size > 0) || (faviconFile && faviconFile.size > 0)) {
        const assetForm = new FormData()
        if (logoFile && logoFile.size > 0) {
          assetForm.append('logo_file', logoFile)
        }
        if (faviconFile && faviconFile.size > 0) {
          assetForm.append('favicon_file', faviconFile)
        }

        const uploadRes = await fetch('/api/admin/settings/assets', {
          method: 'POST',
          body: assetForm,
        })

        const uploadData = await uploadRes.json().catch(() => ({}))
        if (!uploadRes.ok) {
          setError(uploadData?.error || 'Failed to upload files')
          return
        }

        if (typeof uploadData.logo_url === 'string') {
          nextLogoPath = uploadData.logo_url
          setLogoPath(uploadData.logo_url)
        }

        if (typeof uploadData.favicon_url === 'string') {
          nextFaviconPath = uploadData.favicon_url
          setFaviconPath(uploadData.favicon_url)
        }
      }

      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          site_name: formData.get('site_name'),
          logo_url: nextLogoPath,
          favicon_url: nextFaviconPath,
          contact_email: formData.get('contact_email'),
          contact_phone: formData.get('contact_phone'),
          contact_address: formData.get('contact_address'),
          footer_description: formData.get('footer_description'),
          footer_copyright: formData.get('footer_copyright'),
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data?.error || 'Failed to save settings')
        return
      }

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch {
      setError('Failed to save settings')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel>Site Name</FieldLabel>
              <Input name="site_name" defaultValue={initialSettings.site_name} disabled={!canWrite} />
            </Field>
            <Field>
              <FieldLabel>Logo File</FieldLabel>
              <Input name="logo_file" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" disabled={!canWrite} />
              {logoPath && (
                <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
                  <img src={logoPath} alt="Current logo" className="h-8 w-8 rounded object-cover border" />
                  <span>{logoPath}</span>
                </div>
              )}
            </Field>
            <Field>
              <FieldLabel>Favicon File</FieldLabel>
              <Input name="favicon_file" type="file" accept="image/png,image/x-icon,image/vnd.microsoft.icon,image/svg+xml" disabled={!canWrite} />
              {faviconPath && (
                <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
                  <img src={faviconPath} alt="Current favicon" className="h-5 w-5 rounded object-cover border" />
                  <span>{faviconPath}</span>
                </div>
              )}
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contact Info</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel>Contact Email</FieldLabel>
              <Input name="contact_email" type="email" defaultValue={initialSettings.contact_email} disabled={!canWrite} />
            </Field>
            <Field>
              <FieldLabel>Contact Phone</FieldLabel>
              <Input name="contact_phone" defaultValue={initialSettings.contact_phone} disabled={!canWrite} />
            </Field>
            <Field>
              <FieldLabel>Contact Address</FieldLabel>
              <Textarea name="contact_address" defaultValue={initialSettings.contact_address} rows={3} disabled={!canWrite} />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Footer</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel>Footer Description</FieldLabel>
              <Textarea name="footer_description" defaultValue={initialSettings.footer_description} rows={3} disabled={!canWrite} />
            </Field>
            <Field>
              <FieldLabel>Footer Copyright Text</FieldLabel>
              <Input name="footer_copyright" defaultValue={initialSettings.footer_copyright} disabled={!canWrite} />
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {canWrite ? (
        <div className="flex items-center gap-4">
          <Button type="submit" disabled={loading}>
            {loading && <Spinner className="mr-2" />}
            Save Settings
          </Button>
          {saved && <p className="text-sm text-primary">Saved successfully.</p>}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">You have read-only access to settings.</p>
      )}
    </form>
  )
}
