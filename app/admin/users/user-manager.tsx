'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function UserManager() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState('editor')
  const [roles, setRoles] = useState<string[]>(['editor', 'admin'])
  const router = useRouter()

  useEffect(() => {
    if (!open) return

    async function loadRoles() {
      try {
        const res = await fetch('/api/admin/roles', { cache: 'no-store' })
        if (!res.ok) return

        const data = await res.json()
        const fetchedRoles = Array.isArray(data?.roles)
          ? data.roles.map((item: { name: string }) => item.name)
          : []

        if (fetchedRoles.length > 0) {
          setRoles(fetchedRoles)
          if (!fetchedRoles.includes(role)) {
            setRole(fetchedRoles[0])
          }
        }
      } catch {
        // keep fallback roles
      }
    }

    void loadRoles()
  }, [open, role])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.get('name'),
          email: formData.get('emailLocalPart'),
          password: formData.get('password'),
          role,
        }),
      })

      if (res.ok) {
        setOpen(false)
        router.refresh()
      }
    } catch {
      // handle error
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add User
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel>Name</FieldLabel>
              <Input name="name" placeholder="Full name" required />
            </Field>
            <Field>
              <FieldLabel>Email</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  name="emailLocalPart"
                  placeholder="username"
                  pattern="[a-zA-Z0-9._-]+"
                  title="Use letters, numbers, dot, underscore, or hyphen"
                  required
                />
                <InputGroupAddon align="inline-end">@hopefoundation.org</InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel>Password</FieldLabel>
              <Input name="password" type="password" placeholder="••••••••" required minLength={8} />
            </Field>
            <Field>
              <FieldLabel>Role</FieldLabel>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((roleName) => (
                    <SelectItem key={roleName} value={roleName}>
                      {roleName.charAt(0).toUpperCase() + roleName.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Spinner className="mr-2" />}
              Create User
            </Button>
          </FieldGroup>
        </form>
      </DialogContent>
    </Dialog>
  )
}
