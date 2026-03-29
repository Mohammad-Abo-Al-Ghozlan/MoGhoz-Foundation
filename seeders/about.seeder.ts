import { sql } from '../lib/db';

export async function seedAbout() {
  await sql`INSERT INTO about (content) VALUES ('About MoGhoz Foundation') ON DUPLICATE KEY UPDATE content=VALUES(content)`;
}

if (require.main === module) {
  seedAbout().then(() => {
    console.log('About seeded');
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
