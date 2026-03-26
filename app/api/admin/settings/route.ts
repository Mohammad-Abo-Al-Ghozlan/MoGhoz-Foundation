import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { hasAdminPageAccess } from '@/lib/rbac'
import { getSiteSettings, updateSiteSettings } from '@/lib/site-settings'

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const canAccess = await hasAdminPageAccess(session.role, 'settings', 'read')
  if (!canAccess) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const settings = await getSiteSettings()
    return NextResponse.json({ settings })
  } catch (error) {
    console.error('Settings fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const canAccess = await hasAdminPageAccess(session.role, 'settings', 'write')
  if (!canAccess) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()

    await updateSiteSettings({
      site_name: String(body.site_name || ''),
      logo_url: String(body.logo_url || ''),
      favicon_url: String(body.favicon_url || ''),
      contact_email: String(body.contact_email || ''),
      contact_phone: String(body.contact_phone || ''),
      contact_address: String(body.contact_address || ''),
      footer_description: String(body.footer_description || ''),
      footer_copyright: String(body.footer_copyright || ''),
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Settings update error:', error)
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}
