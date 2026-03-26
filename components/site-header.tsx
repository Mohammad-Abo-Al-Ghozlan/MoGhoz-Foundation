import { getSiteSettings } from '@/lib/site-settings'
import { SiteHeaderClient } from './site-header-client'

export async function SiteHeader() {
  const settings = await getSiteSettings()

  return (
    <SiteHeaderClient
      siteName={settings.site_name}
      logoUrl={settings.logo_url}
    />
  )
}
