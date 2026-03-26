import { NextResponse } from 'next/server'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { getSession } from '@/lib/auth'
import { hasAdminPageAccess } from '@/lib/rbac'

const MAX_FILE_SIZE = 5 * 1024 * 1024

function getFileExtension(file: File, fallback: '.png' | '.ico') {
  const mime = file.type

  if (mime === 'image/png') return '.png'
  if (mime === 'image/jpeg') return '.jpg'
  if (mime === 'image/webp') return '.webp'
  if (mime === 'image/svg+xml') return '.svg'
  if (mime === 'image/x-icon' || mime === 'image/vnd.microsoft.icon') return '.ico'

  const name = file.name.toLowerCase()
  if (name.endsWith('.png')) return '.png'
  if (name.endsWith('.jpg') || name.endsWith('.jpeg')) return '.jpg'
  if (name.endsWith('.webp')) return '.webp'
  if (name.endsWith('.svg')) return '.svg'
  if (name.endsWith('.ico')) return '.ico'

  return fallback
}

async function saveAsset(file: File, fileBaseName: 'site-logo' | 'site-favicon') {
  if (!file || file.size === 0) return null

  if (file.size > MAX_FILE_SIZE) {
    throw new Error('File size exceeds 5MB limit')
  }

  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files are allowed')
  }

  const ext = getFileExtension(file, fileBaseName === 'site-favicon' ? '.ico' : '.png')
  const filename = `${fileBaseName}${ext}`

  const uploadDir = path.join(process.cwd(), 'public', 'uploads')
  await mkdir(uploadDir, { recursive: true })

  const targetPath = path.join(uploadDir, filename)
  const buffer = Buffer.from(await file.arrayBuffer())
  await writeFile(targetPath, buffer)

  return `/uploads/${filename}`
}

export async function POST(req: Request) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const canWrite = await hasAdminPageAccess(session.role, 'settings', 'write')
  if (!canWrite) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const formData = await req.formData()
    const logoFile = formData.get('logo_file') as File | null
    const faviconFile = formData.get('favicon_file') as File | null

    if ((!logoFile || logoFile.size === 0) && (!faviconFile || faviconFile.size === 0)) {
      return NextResponse.json({ error: 'No files uploaded' }, { status: 400 })
    }

    const logo_url = logoFile && logoFile.size > 0 ? await saveAsset(logoFile, 'site-logo') : undefined
    const favicon_url =
      faviconFile && faviconFile.size > 0 ? await saveAsset(faviconFile, 'site-favicon') : undefined

    return NextResponse.json({ logo_url, favicon_url })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to upload assets'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
