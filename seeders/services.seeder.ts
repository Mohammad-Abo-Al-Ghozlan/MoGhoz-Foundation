import { sql } from '../lib/db';

export async function seedServices() {
  await sql`INSERT INTO services (title, description, icon) VALUES
    ('Education', 'Education services', 'book'),
    ('Healthcare', 'Healthcare services', 'heart'),
    ('Relief', 'Relief services', 'hand')
    ON DUPLICATE KEY UPDATE description=VALUES(description), icon=VALUES(icon)`;
}

if (require.main === module) {
  seedServices().then(() => {
    console.log('Services seeded');
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
