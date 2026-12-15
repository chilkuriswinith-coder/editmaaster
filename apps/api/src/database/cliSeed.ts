import { createDatabase, runMigrations } from './db.js';
import { seedDatabase } from './seed.js';
import { logger } from '../config/logger.js';

async function main() {
  const db = createDatabase();
  await runMigrations(db);
  await seedDatabase(db);
  logger.info('Database seed completed cleanly');
  await db.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
