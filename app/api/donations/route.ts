import { NextResponse } from 'next/server'
import { sql } from '@/lib/db'

async function ensureDonationsTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS donations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50) NULL,
      amount DECIMAL(10, 2) NOT NULL,
      donation_type VARCHAR(20) NOT NULL,
      message TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `
}

export async function POST(req: Request) {
  try {
    await ensureDonationsTable()

    const { name, email, phone, amount, donation_type, message } = await req.json()

    const numericAmount = Number(amount)

    if (!name || !email || !donation_type || !numericAmount || numericAmount <= 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (donation_type !== 'one-time' && donation_type !== 'monthly') {
      return NextResponse.json({ error: 'Invalid donation type' }, { status: 400 })
    }

    await sql`
      INSERT INTO donations (name, email, phone, amount, donation_type, message)
      VALUES (${name}, ${email}, ${phone || null}, ${numericAmount}, ${donation_type}, ${message || null})
    `

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Donation submission error:', error)
    return NextResponse.json({ error: 'Failed to submit donation' }, { status: 500 })
  }
}
