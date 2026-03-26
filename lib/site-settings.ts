import { sql } from './db'

export type SiteSettings = {
  site_name: string
  logo_url: string
  favicon_url: string
  contact_email: string
  contact_phone: string
  contact_address: string
  footer_description: string
  footer_copyright: string
}

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  site_name: 'Hope Foundation',
  logo_url: '',
  favicon_url: '',
  contact_email: 'info@hopefoundation.org',
  contact_phone: '+1 (555) 123-4567',
  contact_address: '123 Hope Street, City, Country',
  footer_description:
    'Making a difference in communities through compassion, action, and sustainable programs.',
  footer_copyright: 'Hope Foundation. All rights reserved.',
}

export async function ensureSiteSettingsTable() {
  await sql`
    CREATE TABLE IF NOT EXISTS site_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      setting_key VARCHAR(100) NOT NULL UNIQUE,
      setting_value TEXT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `
}

export async function getSiteSettings(): Promise<SiteSettings> {
  await ensureSiteSettingsTable()

  const rows = await sql`
    SELECT setting_key, setting_value
    FROM site_settings
  `

  const map = { ...DEFAULT_SITE_SETTINGS }

  for (const row of rows as Array<{ setting_key: string; setting_value: string | null }>) {
    const key = row.setting_key as keyof SiteSettings
    if (!(key in map)) continue

    map[key] = row.setting_value || ''
  }

  return map
}

export async function updateSiteSettings(partial: Partial<SiteSettings>) {
  await ensureSiteSettingsTable()

  const entries = Object.entries(partial) as Array<[keyof SiteSettings, string | undefined]>

  for (const [key, value] of entries) {
    if (typeof value === 'undefined') continue

    await sql`
      INSERT INTO site_settings (setting_key, setting_value)
      VALUES (${key}, ${value})
      ON DUPLICATE KEY UPDATE
        setting_value = VALUES(setting_value),
        updated_at = CURRENT_TIMESTAMP
    `
  }
}
