import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { hasAdminPageAccess } from '@/lib/rbac'

export async function POST(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const canAccess = await hasAdminPageAccess(session.role, 'about', 'write')
  if (!canAccess) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { section, title, content, image_url } = await req.json()

    if (!section) {
      return NextResponse.json({ error: 'Missing section' }, { status: 400 })
    }

    await sql`
      INSERT INTO about (section, title, content, image_url)
      VALUES (${section}, ${title || ''}, ${content || ''}, ${image_url || null})
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('About creation error:', error)
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const canAccess = await hasAdminPageAccess(session.role, 'about', 'write')
  if (!canAccess) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { id, section, title, content, image_url } = await req.json()

    if (id) {
      await sql`
        UPDATE about 
        SET title = ${title || ''}, content = ${content || ''}, image_url = ${image_url || null}, updated_at = NOW()
        WHERE id = ${id}
      `
    } else {
      await sql`
        INSERT INTO about (section, title, content, image_url)
        VALUES (${section}, ${title || ''}, ${content || ''}, ${image_url || null})
        ON DUPLICATE KEY UPDATE
          title = ${title || ''}, content = ${content || ''}, image_url = ${image_url || null}, updated_at = NOW()
      `
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('About update error:', error)
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 })
  }
}
