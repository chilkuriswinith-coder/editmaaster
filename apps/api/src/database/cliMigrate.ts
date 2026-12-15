import { createDatabase, runMigrations } from './db.js';
import { logger } from '../config/logger.js';

async function main() {
  const db = createDatabase();
  await runMigrations(db);
  logger.info('Database migrations completed cleanly');
  await db.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
