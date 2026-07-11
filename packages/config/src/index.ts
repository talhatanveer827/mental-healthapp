import { z } from 'zod';

export const productConfig = {
  defaultAppName: 'APP_NAME',
  bundleIdentifier: 'com.visionxixlabs.appname',
  market: 'US',
  minimumAge: 18,
  positioning:
    'An AI-powered mental-wellness companion for reflection, emotional support, healthy routines, and personal growth. It is not medical care and does not replace a licensed professional.',
} as const;

export const featureFlags = {
  voice: false,
  liveAi: false,
  biometricJournalLock: true,
  subscriptions: false,
} as const;

export const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url(),
  AUTH_PROVIDER: z.enum(['mock', 'cognito']).default('mock'),
  AI_PROVIDER: z.enum(['mock', 'openai']).default('mock'),
  STORE_PROVIDER: z.enum(['memory', 'prisma']).default('memory'),
  OPENAI_API_KEY: z.string().min(1).optional(),
  AI_CONVERSATION_MODEL: z.string().min(1).optional(),
  FIELD_ENCRYPTION_KEY_BASE64: z.string().min(43).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
