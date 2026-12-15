import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool, type QueryResultRow } from 'pg';
import { DataType, newDb } from 'pg-mem';
import { env } from '../config/env.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

export interface QueryResult<T extends QueryResultRow = QueryResultRow> {
  rows: T[];
  rowCount: number;
}

export interface DbClient {
  isInMemory: boolean;
  query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[]
  ): Promise<QueryResult<T>>;
  close(): Promise<void>;
}

function loadMigrationSql(filename: string): string {
  return readFileSync(join(__dirname, '..', 'migrations', filename), 'utf8');
}

export function createDatabase(connectionString = env.DATABASE_URL): DbClient {
  if (connectionString.startsWith('memory://')) {
    const mem = newDb({ autoCreateForeignKeyIndices: true });
    mem.public.registerFunction({
      name: 'gen_random_uuid',
      returns: DataType.uuid,
      implementation: () => randomUUID(),
      impure: true,
    });
    const pgCompat = mem.adapters.createPg();
    const memPool = new pgCompat.Pool() as unknown as Pool;

    return {
      isInMemory: true,
      async query<T extends QueryResultRow = QueryResultRow>(
        text: string,
        params: unknown[] = []
      ): Promise<QueryResult<T>> {
        const res = await memPool.query<T>(text, params);
        return { rows: res.rows, rowCount: res.rowCount ?? res.rows.length };
      },
      async close(): Promise<void> {
        // In-memory instance requires no network pool teardown
      },
    };
  }

  const pool = new Pool({
    connectionString,
    ssl:
      connectionString.includes('supabase.co') || env.NODE_ENV === 'production'
        ? { rejectUnauthorized: false }
        : undefined,
  });

    return {
    isInMemory: false,
    async query<T extends QueryResultRow = QueryResultRow>(
      text: string,
      params: unknown[] = []
    ): Promise<QueryResult<T>> {
      const raw =
        params.length > 0 ? await pool.query<T>(text, params) : await pool.query<T>(text);
      const last = Array.isArray(raw) ? raw[raw.length - 1] : raw;
      const rows = last?.rows ?? [];
      return { rows, rowCount: last?.rowCount ?? rows.length };
    },
    async close(): Promise<void> {
      await pool.end();
    },
  };
}

export async function runMigrations(db: DbClient): Promise<void> {
  const files = ['001_initial_schema.sql', '002_admin_and_ai_tables.sql'];
  if (!db.isInMemory) {
    files.push('003_rls_policies.sql');
  }
  for (const file of files) {
    const sql = loadMigrationSql(file);
    await db.query(sql);
  }
}
