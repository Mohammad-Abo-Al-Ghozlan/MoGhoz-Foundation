import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'
import { getSession } from '@/lib/auth'
import {
  ADMIN_PAGE_OPTIONS,
  ensureRolesTable,
  getRoles,
  type AccessLevel,
  type AdminPageKey,
  type RolePermissions,
} from '@/lib/rbac'

const allowedPages = new Set<AdminPageKey>(ADMIN_PAGE_OPTIONS.map((item) => item.key))
const allowedLevels = new Set<AccessLevel>(['none', 'read', 'write', 'read_write'])

function normalizeRoleName(input: unknown) {
  return String(input || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9_-]/g, '')
}

function normalizePermissions(input: unknown): RolePermissions {
  const normalized = ADMIN_PAGE_OPTIONS.reduce((acc, page) => {
    acc[page.key] = 'none'
    return acc
  }, {} as RolePermissions)

  if (typeof input === 'object' && input !== null) {
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      if (!allowedPages.has(key as AdminPageKey)) continue

      const level = String(value) as AccessLevel
      if (allowedLevels.has(level)) {
        normalized[key as AdminPageKey] = level
      }
    }
  }

  if (normalized.dashboard === 'none') {
    normalized.dashboard = 'read'
  }

  return normalized
}

export async function GET() {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const roles = await getRoles()
    return NextResponse.json({ roles })
  } catch (error) {
    console.error('Roles fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch roles' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    await ensureRolesTable()

    const { name, permissions } = await req.json()
    const roleName = normalizeRoleName(name)
    const rolePermissions = normalizePermissions(permissions)

    if (!roleName) {
      return NextResponse.json({ error: 'Role name is required' }, { status: 400 })
    }

    const existing = await sql`SELECT id FROM roles WHERE name = ${roleName}`
    if (existing.length > 0) {
      return NextResponse.json({ error: 'Role already exists' }, { status: 400 })
    }

    await sql`
      INSERT INTO roles (name, permissions)
      VALUES (${roleName}, ${JSON.stringify(rolePermissions)})
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Role creation error:', error)
    return NextResponse.json({ error: 'Failed to create role' }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  const session = await getSession()
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    await ensureRolesTable()

    const { id, permissions } = await req.json()
    const roleId = Number(id)
    const rolePermissions = normalizePermissions(permissions)

    if (!roleId) {
      return NextResponse.json({ error: 'Role id is required' }, { status: 400 })
    }

    const rows = await sql`SELECT name FROM roles WHERE id = ${roleId} LIMIT 1`
    if (rows.length === 0) {
      return NextResponse.json({ error: 'Role not found' }, { status: 404 })
    }

    const roleName = String(rows[0].name)

    if (roleName === 'admin') {
      return NextResponse.json({ error: 'Admin role permissions cannot be changed' }, { status: 400 })
    }

    await sql`
      UPDATE roles
      SET permissions = ${JSON.stringify(rolePermissions)}
      WHERE id = ${roleId}
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Role update error:', error)
    return NextResponse.json({ error: 'Failed to update role' }, { status: 500 })
  }
}
