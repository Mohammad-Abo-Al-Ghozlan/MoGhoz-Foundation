'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'

type AdminPageOption = {
  key: string
  label: string
  path: string
}

type Role = {
  id: number
  name: string
  permissions: Record<string, 'none' | 'read' | 'write' | 'read_write'>
}

const ACCESS_LEVEL_OPTIONS: Array<{
  value: 'none' | 'read' | 'write' | 'read_write'
  label: string
}> = [
  { value: 'none', label: 'No access' },
  { value: 'read', label: 'Read' },
  { value: 'write', label: 'Write' },
  { value: 'read_write', label: 'Read & Write' },
]

function RolePermissionsEditor({
  role,
  pageOptions,
  onSave,
}: {
  role: Role
  pageOptions: AdminPageOption[]
  onSave: (roleId: number, permissions: Role['permissions']) => Promise<void>
}) {
  const [permissions, setPermissions] = useState<Role['permissions']>(role.permissions)
  const [saving, setSaving] = useState(false)

  function changePermission(permission: string, value: Role['permissions'][string]) {
    if (permission === 'dashboard' && value === 'none') return

    setPermissions((prev) => ({
      ...prev,
      [permission]: value,
    }))
  }

  async function handleSave() {
    setSaving(true)
    try {
      await onSave(role.id, permissions)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="capitalize">{role.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 mb-4">
          {pageOptions.map((page) => {
            const selected = permissions[page.key] || 'none'
            const disabled = role.name === 'admin' || page.key === 'dashboard'

            return (
              <div key={page.key} className="border rounded-md p-3">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium text-sm">{page.label}</p>
                    <p className="text-xs text-muted-foreground">{page.path}</p>
                  </div>
                  <Select
                    value={selected}
                    onValueChange={(value) => changePermission(page.key, value as Role['permissions'][string])}
                    disabled={disabled}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ACCESS_LEVEL_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )
          })}
        </div>

        {role.name !== 'admin' ? (
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Spinner className="mr-2" />}
            Save Permissions
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">Admin has full access and cannot be restricted.</p>
        )}
      </CardContent>
    </Card>
  )
}

export function RolesManager({
  initialRoles,
  pageOptions,
}: {
  initialRoles: Role[]
  pageOptions: AdminPageOption[]
}) {
  const [roles, setRoles] = useState<Role[]>(initialRoles)
  const [newRole, setNewRole] = useState('')
  const [selectedPermissions, setSelectedPermissions] = useState<Role['permissions']>(() => {
    const map: Role['permissions'] = {}
    pageOptions.forEach((page) => {
      map[page.key] = page.key === 'dashboard' ? 'read' : 'none'
    })
    return map
  })
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  function changeNewRolePermission(pageKey: string, value: Role['permissions'][string]) {
    if (pageKey === 'dashboard' && value === 'none') return

    setSelectedPermissions((prev) => ({
      ...prev,
      [pageKey]: value,
    }))
  }

  async function createRole() {
    setCreating(true)
    setError('')

    try {
      const res = await fetch('/api/admin/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newRole,
          permissions: selectedPermissions,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(data.error || 'Failed to create role')
        return
      }

      const refreshed = await fetch('/api/admin/roles', { cache: 'no-store' })
      const refreshedData = await refreshed.json()
      setRoles(refreshedData.roles || [])

      setNewRole('')
      const resetMap: Role['permissions'] = {}
      pageOptions.forEach((page) => {
        resetMap[page.key] = page.key === 'dashboard' ? 'read' : 'none'
      })
      setSelectedPermissions(resetMap)
      router.refresh()
    } catch {
      setError('Failed to create role')
    } finally {
      setCreating(false)
    }
  }

  async function updatePermissions(roleId: number, permissions: Role['permissions']) {
    const res = await fetch('/api/admin/roles', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: roleId, permissions }),
    })

    if (res.ok) {
      const refreshed = await fetch('/api/admin/roles', { cache: 'no-store' })
      const refreshedData = await refreshed.json()
      setRoles(refreshedData.roles || [])
      router.refresh()
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Create New Role</CardTitle>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel>Role Name</FieldLabel>
              <Input
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                placeholder="Example: volunteer-manager"
              />
            </Field>

            <Field>
              <FieldLabel>Page Access Levels</FieldLabel>
              <div className="space-y-3">
                {pageOptions.map((page) => {
                  const selected = selectedPermissions[page.key] || 'none'
                  const disabled = page.key === 'dashboard'

                  return (
                    <div key={page.key} className="border rounded-md p-3">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-medium text-sm">{page.label}</p>
                          <p className="text-xs text-muted-foreground">{page.path}</p>
                        </div>
                        <Select
                          value={selected}
                          onValueChange={(value) => changeNewRolePermission(page.key, value as Role['permissions'][string])}
                          disabled={disabled}
                        >
                          <SelectTrigger className="w-40">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ACCESS_LEVEL_OPTIONS.map((option) => (
                              <SelectItem key={option.value} value={option.value}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )
                })}
              </div>
            </Field>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button type="button" onClick={createRole} disabled={creating || !newRole.trim()}>
              {creating && <Spinner className="mr-2" />}
              Create Role
            </Button>
          </FieldGroup>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {roles.map((role) => (
          <RolePermissionsEditor
            key={role.id}
            role={role}
            pageOptions={pageOptions}
            onSave={updatePermissions}
          />
        ))}
      </div>
    </div>
  )
}
