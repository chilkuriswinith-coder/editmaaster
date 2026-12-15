import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { createDatabase, runMigrations } from './database/db.js';
import { seedDatabase } from './database/seed.js';
import { bootstrapOwnerAccount } from './scripts/bootstrapOwner.js';

async function startServer() {
  const db = createDatabase(env.DATABASE_URL);
  await runMigrations(db);
  await seedDatabase(db);

  if (env.OWNER_BOOTSTRAP_EMAIL && env.OWNER_BOOTSTRAP_TOKEN) {
    const bootstrapped = await bootstrapOwnerAccount(db, {
      email: env.OWNER_BOOTSTRAP_EMAIL,
      password: env.OWNER_BOOTSTRAP_TOKEN,
      enableMfa: false, // Enable via /admin/security MFA setup unless TOTP is already enrolled
    });
    logger.info(
      { email: bootstrapped.email, userId: bootstrapped.userId },
      'Owner administrator ensured via environment bootstrap'
    );
  }

  const app = createApp(db);
  const server = app.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, dbMode: db.isInMemory ? 'in_memory' : 'postgresql' },
      `THE 2BHK VERSE API listening on http://localhost:${env.PORT}`
    );
  });

  const shutdown = async () => {
    logger.info('Shutting down THE 2BHK VERSE API...');
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  logger.error({ err }, 'Fatal error starting THE 2BHK VERSE API');
  process.exit(1);
});
