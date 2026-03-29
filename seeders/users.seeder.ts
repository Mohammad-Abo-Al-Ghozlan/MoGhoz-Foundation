import { sql } from '../lib/db';

export async function seedUsers() {
  await sql`INSERT INTO users (name, email, password, role) VALUES
    ('Admin User', 'admin@example.com', 'adminpass', 'admin'),
    ('Editor User', 'editor@example.com', 'editorpass', 'editor'),
    ('Viewer User', 'viewer@example.com', 'viewerpass', 'viewer')
    ON DUPLICATE KEY UPDATE name=VALUES(name), password=VALUES(password), role=VALUES(role)`;
}

if (require.main === module) {
  seedUsers().then(() => {
    console.log('Users seeded');
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
