import { sql } from './db'

export const ADMIN_PAGE_OPTIONS = [
  { key: 'dashboard', label: 'Dashboard', path: '/admin' },
  { key: 'content', label: 'Content', path: '/admin/content' },
  { key: 'services', label: 'Services', path: '/admin/services' },
  { key: 'about', label: 'About Page', path: '/admin/about' },
  { key: 'settings', label: 'Settings', path: '/admin/settings' },
  { key: 'submissions', label: 'Submissions', path: '/admin/submissions' },
  { key: 'users', label: 'Users', path: '/admin/users' },
  { key: 'roles', label: 'Roles', path: '/admin/roles' },
] as const

export type AdminPageKey = (typeof ADMIN_PAGE_OPTIONS)[number]['key']
export type AccessLevel = 'none' | 'read' | 'write' | 'read_write'
export type RolePermissions = Record<AdminPageKey, AccessLevel>

const ALL_ADMIN_PAGES = ADMIN_PAGE_OPTIONS.map((item) => item.key)
const DEFAULT_EDITOR_PAGES: AdminPageKey[] = [
  'dashboard',
  'content',
  'services',
  'about',
  'submissions',
]

const VALID_ACCESS_LEVELS: AccessLevel[] = ['none', 'read', 'write', 'read_write']

function buildPermissionMap(defaultLevel: AccessLevel = 'none'): RolePermissions {
  return ALL_ADMIN_PAGES.reduce((acc, pageKey) => {
    acc[pageKey] = defaultLevel
    return acc
  }, {} as RolePermissions)
}

function getDefaultRolePermissions(roleName: string): RolePermissions {
  if (roleName === 'admin') {
    return buildPermissionMap('read_write')
  }

  if (roleName === 'editor') {
    const editorPermissions = buildPermissionMap('none')
    for (const page of DEFAULT_EDITOR_PAGES) {
      editorPermissions[page] = 'read_write'
    }
    return editorPermissions
  }

  const fallback = buildPermissionMap('none')
  fallback.dashboard = 'read'
  return fallback
}

function normalizePermissionMap(map: Partial<RolePermissions>): RolePermissions {
  const normalized = buildPermissionMap('none')

  for (const key of ALL_ADMIN_PAGES) {
    const value = map[key]
    if (value && VALID_ACCESS_LEVELS.includes(value)) {
      normalized[key] = value
    }
  }

  if (normalized.dashboard === 'none') {
    normalized.dashboard = 'read'
  }

  return normalized
}

function parsePermissions(value: unknown, roleName: string): RolePermissions {
  if (roleName === 'admin') {
    return buildPermissionMap('read_write')
  }

  let parsed: unknown = value

  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value)
    } catch {
      parsed = null
    }
  }

  if (Array.isArray(parsed)) {
    // Backward compatibility: old schema stored page keys only.
    const permissionMap = buildPermissionMap('none')
    const allowed = new Set<AdminPageKey>(ALL_ADMIN_PAGES)

    for (const item of parsed) {
      const pageKey = String(item) as AdminPageKey
      if (allowed.has(pageKey)) {
        permissionMap[pageKey] = 'read_write'
      }
    }

    return normalizePermissionMap(permissionMap)
  }

  if (typeof parsed === 'object' && parsed !== null) {
    return normalizePermissionMap(parsed as Partial<RolePermissions>)
  }

  return getDefaultRolePermissions(roleName)
}

export async function ensureRolesTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS roles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE,
      permissions JSON NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `

  await sql`
    INSERT IGNORE INTO roles (name, permissions)
    VALUES
      ('admin', ${JSON.stringify(getDefaultRolePermissions('admin'))}),
      ('editor', ${JSON.stringify(getDefaultRolePermissions('editor'))})
  `
}

export async function getRoles() {
  await ensureRolesTable()

  const rows = await sql`
    SELECT id, name, permissions, created_at, updated_at
    FROM roles
    ORDER BY name ASC
  `

  return rows.map(
    (row: {
      id: number
      name: string
      permissions: unknown
      created_at: string
      updated_at: string
    }) => ({
      id: row.id,
      name: row.name,
      permissions: parsePermissions(row.permissions, row.name),
      created_at: row.created_at,
      updated_at: row.updated_at,
    }),
  )
}

export async function getRolePermissions(roleName: string): Promise<RolePermissions> {
  await ensureRolesTable()

  const rows = await sql`
    SELECT permissions
    FROM roles
    WHERE name = ${roleName}
    LIMIT 1
  `

  if (rows.length === 0) {
    return getDefaultRolePermissions(roleName)
  }

  return parsePermissions(rows[0].permissions, roleName)
}

function canRead(level: AccessLevel) {
  return level === 'read' || level === 'read_write'
}

function canWrite(level: AccessLevel) {
  return level === 'write' || level === 'read_write'
}

export async function hasAdminPageAccess(
  roleName: string,
  pageKey: AdminPageKey,
  requiredAccess: 'read' | 'write' = 'read',
) {
  const permissions = await getRolePermissions(roleName)
  const level = permissions[pageKey] || 'none'

  return requiredAccess === 'write' ? canWrite(level) : canRead(level)
}
