import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().default('memory://2bhk-dev'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  JWT_ACCESS_SECRET: z
    .string()
    .min(16)
    .default('dev_access_secret_replace_in_production_2bhk_verse'),
  JWT_REFRESH_SECRET: z
    .string()
    .min(16)
    .default('dev_refresh_secret_replace_in_production_2bhk_verse'),
  APP_ENCRYPTION_KEY: z
    .string()
    .min(16)
    .default('dev_aes_256_gcm_key_material_32b'),
  OWNER_BOOTSTRAP_EMAIL: z.string().email().optional(),
  OWNER_BOOTSTRAP_TOKEN: z.string().optional(),
  VIDEO_PROVIDER: z.enum(['local', 'mux', 'cloudflare_stream']).default('local'),
  MUX_SIGNING_PRIVATE_KEY: z.string().optional(),
  STORAGE_PROVIDER: z.enum(['local', 'r2', 'supabase']).default('local'),
  AI_PROVIDER: z.enum(['azure_foundry', 'openai_compatible', 'unconfigured']).default('unconfigured'),
  AZURE_AI_FOUNDRY_ENDPOINT: z.string().optional(),
  AZURE_AI_FOUNDRY_API_KEY: z.string().optional(),
  AZURE_AI_FOUNDRY_MODEL: z.string().default('gpt-4o'),
  AI_DAILY_USER_TOKEN_LIMIT: z.coerce.number().int().positive().default(25000),
});

export type AppEnv = z.infer<typeof EnvSchema>;

export function loadEnv(): AppEnv {
  return EnvSchema.parse(process.env);
}

export const env: AppEnv = loadEnv();
