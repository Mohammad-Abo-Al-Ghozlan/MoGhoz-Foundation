import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

function isUnknownColumnError(error: unknown, columnName: string) {
  return (
    error instanceof Error &&
    error.message.includes(`Unknown column '${columnName}'`)
  )
}

export async function POST(req: Request) {
  try {
    const { name, email, subject, message } = await req.json()

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    try {
      await sql`
        INSERT INTO contact_submissions (name, email, subject, message)
        VALUES (${name}, ${email}, ${subject || null}, ${message})
      `
    } catch (error) {
      if (!isUnknownColumnError(error, 'subject')) throw error

      await sql`
        INSERT INTO contact_submissions (name, email, message)
        VALUES (${name}, ${email}, ${message})
      `
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Contact submission error:', error)
    return NextResponse.json({ error: 'Failed to submit' }, { status: 500 })
  }
}
