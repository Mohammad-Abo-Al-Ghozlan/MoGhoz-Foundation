import { sql } from '../lib/db';

export async function seedContents() {
  await sql`INSERT INTO contents (title, slug, type, description, body, images, featured) VALUES
    ('Welcome Blog', 'welcome-blog', 'blog', 'Welcome to our blog', 'This is the first post.', '[]', false),
    ('First Project', 'first-project', 'project', 'Our first project', 'Project details here.', '[]', true)
    ON DUPLICATE KEY UPDATE description=VALUES(description), body=VALUES(body), images=VALUES(images), featured=VALUES(featured)`;
}

if (require.main === module) {
  seedContents().then(() => {
    console.log('Contents seeded');
    process.exit(0);
  }).catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
