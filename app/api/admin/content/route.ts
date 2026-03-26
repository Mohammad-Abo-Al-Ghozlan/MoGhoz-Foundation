import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { hasAdminPageAccess } from '@/lib/rbac'

export async function POST(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const canAccess = await hasAdminPageAccess(session.role, 'content', 'write')
  if (!canAccess) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { type, title, slug, excerpt, body, image_url, published } = await req.json()

    if (!type || !title || !slug || !body) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    await sql`
      INSERT INTO contents (type, title, slug, excerpt, body, image_url, published, author_id)
      VALUES (${type}, ${title}, ${slug}, ${excerpt || null}, ${body}, ${image_url || null}, ${published}, ${session.userId})
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Content creation error:', error)
    return NextResponse.json({ error: 'Failed to create content' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const canAccess = await hasAdminPageAccess(session.role, 'content', 'write')
  if (!canAccess) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { id, type, title, slug, excerpt, body, image_url, published } = await req.json()

    if (!id || !type || !title || !slug || !body) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    await sql`
      UPDATE contents 
      SET type = ${type}, title = ${title}, slug = ${slug}, excerpt = ${excerpt || null}, 
          body = ${body}, image_url = ${image_url || null}, published = ${published}, updated_at = NOW()
      WHERE id = ${id}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Content update error:', error)
    return NextResponse.json({ error: 'Failed to update content' }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const canAccess = await hasAdminPageAccess(session.role, 'content', 'write')
  if (!canAccess) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Missing ID' }, { status: 400 })
    }

    await sql`DELETE FROM contents WHERE id = ${id}`

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Content deletion error:', error)
    return NextResponse.json({ error: 'Failed to delete content' }, { status: 500 })
  }
}
