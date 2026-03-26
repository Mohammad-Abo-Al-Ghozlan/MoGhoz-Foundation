import mysql from 'mysql2/promise'

const databaseUrl = process.env.DATABASE_URL

if (!databaseUrl) {
  throw new Error('DATABASE_URL is not set')
}

const pool = mysql.createPool(databaseUrl)

export async function sql(strings: TemplateStringsArray, ...values: any[]) {
  const query = strings.reduce((acc, part, index) => {
    if (index === 0) return part
    return acc + '?' + part
  }, '')

  const [rows] = await pool.execute(query, values)
  return rows as any
}

export type User = {
  id: number
  name: string
  email: string
  password: string
  role: 'admin' | 'editor'
  created_at: Date
}

export type Content = {
  id: number
  type: 'blog' | 'news' | 'campaign'
  title: string
  slug: string
  excerpt: string | null
  body: string
  image_url: string | null
  published: boolean
  author_id: number
  created_at: Date
  updated_at: Date
}

export type Service = {
  id: number
  title: string
  description: string
  icon: string | null
  created_at: Date
}

export type About = {
  id: number
  section: string
  title: string
  content: string
  image_url: string | null
  updated_at: Date
}

export type ContactSubmission = {
  id: number
  name: string
  email: string
  subject: string | null
  message: string
  read: boolean
  created_at: Date
}

export type ProjectInterestSubmission = {
  id: number
  name: string
  email: string
  phone: string | null
  organization: string | null
  project_type: string
  message: string
  read: boolean
  created_at: Date
}

export type Donation = {
  id: number
  name: string
  email: string
  phone: string | null
  amount: number
  donation_type: 'one-time' | 'monthly'
  message: string | null
  created_at: Date
}
