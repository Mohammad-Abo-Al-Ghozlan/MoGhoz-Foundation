import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

function isUnknownColumnError(error: unknown, columnName: string) {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : ''

  return (
    message.includes(`Unknown column '${columnName}'`)
  )
}

async function ensureInterestSubmissionsTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS project_interest_submissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NULL,
      organization VARCHAR(255) NULL,
      project_type VARCHAR(255) NOT NULL,
      campaign_title VARCHAR(255) NULL,
      campaign_slug VARCHAR(255) NULL,
      message TEXT NULL,
      \`read\` TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `
}

export async function POST(req: Request) {
  try {
    await ensureInterestSubmissionsTable()

    const {
      name,
      email,
      phone,
      organization,
      project_type,
      campaign_title,
      campaign_slug,
      message,
    } = await req.json()

    if (!name || !email || !project_type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    try {
      await sql`
        INSERT INTO project_interest_submissions (name, email, phone, organization, project_type, campaign_title, campaign_slug, message)
        VALUES (${name}, ${email}, ${phone || null}, ${organization || null}, ${project_type}, ${campaign_title || null}, ${campaign_slug || null}, ${message || ''})
      `
    } catch (error) {
      if (
        !isUnknownColumnError(error, 'campaign_title') &&
        !isUnknownColumnError(error, 'campaign_slug') &&
        !isUnknownColumnError(error, 'phone') &&
        !isUnknownColumnError(error, 'organization') &&
        !isUnknownColumnError(error, 'project_type')
      ) {
        throw error
      }

      try {
        await sql`
          INSERT INTO project_interest_submissions (name, email, phone, organization, project_type, message)
          VALUES (${name}, ${email}, ${phone || null}, ${organization || null}, ${project_type}, ${message || ''})
        `
      } catch (legacyError) {
        if (
          !isUnknownColumnError(legacyError, 'phone') &&
          !isUnknownColumnError(legacyError, 'organization') &&
          !isUnknownColumnError(legacyError, 'project_type')
        ) {
          throw legacyError
        }

        const compactMessage = [
          message || '',
          campaign_title ? `Campaign: ${campaign_title}` : '',
          campaign_slug ? `Slug: ${campaign_slug}` : '',
          organization ? `Organization: ${organization}` : '',
          phone ? `Phone: ${phone}` : '',
        ]
          .filter(Boolean)
          .join('\n')

        await sql`
          INSERT INTO project_interest_submissions (name, email, message)
          VALUES (${name}, ${email}, ${compactMessage || 'No message provided'})
        `
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Interest submission error:', error)
    const detail = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json(
      {
        error: 'Failed to submit',
        ...(process.env.NODE_ENV !== 'production' ? { detail } : {}),
      },
      { status: 500 },
    )
  }
}
