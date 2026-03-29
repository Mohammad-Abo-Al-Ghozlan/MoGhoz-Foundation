import { sql } from '../lib/db';

export async function seedRoles() {
  await sql`INSERT INTO roles (name, permissions) VALUES
    ('admin', '{"all": true}'),
    ('editor', '{"edit": true, "delete": false}'),
    ('viewer', '{"view": true}')
    ON DUPLICATE KEY UPDATE permissions=VALUES(permissions)`;
}

if (require.main === module) {
  seedRoles().then(() => {
    console.log('Roles seeded');
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
