import { sql } from '../lib/db';

export async function seedSiteSettings() {
  await sql`INSERT INTO site_settings (setting_key, setting_value) VALUES
    ('site_name', 'MoGhoz Foundation'),
    ('contact_email', 'info@moghoz.org'),
    ('theme', 'default')
    ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)`;
}

if (require.main === module) {
  seedSiteSettings().then(() => {
    console.log('Site settings seeded');
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
