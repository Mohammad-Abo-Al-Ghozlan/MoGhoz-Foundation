import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession, hashPassword } from '@/lib/auth'
import { ensureRolesTable } from '@/lib/rbac'

const USER_EMAIL_DOMAIN = 'hopefoundation.org'

function normalizeUserEmail(input: unknown) {
  const raw = String(input || '').trim().toLowerCase()
  if (!raw) return null

  const localPart = raw.includes('@') ? raw.split('@')[0] : raw
  if (!localPart || !/^[a-z0-9._-]+$/.test(localPart)) return null

  return `${localPart}@${USER_EMAIL_DOMAIN}`
}

export async function POST(req: Request) {
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    await ensureRolesTable()

    const { name, email, password, role } = await req.json()
    const normalizedEmail = normalizeUserEmail(email)
    const targetRole = String(role || 'editor').toLowerCase()

    if (!name || !normalizedEmail || !password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const existing = await sql`SELECT id FROM users WHERE email = ${normalizedEmail}`
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)

    const roleRows = await sql`SELECT id FROM roles WHERE name = ${targetRole} LIMIT 1`
    if (roleRows.length === 0) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 })
    }

    await sql`
      INSERT INTO users (name, email, password, role)
      VALUES (${name}, ${normalizedEmail}, ${hashedPassword}, ${targetRole})
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('User creation error:', error)
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
  }
}
