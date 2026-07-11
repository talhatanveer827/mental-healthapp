import { buildApp } from './app.js';
import { PrismaClient } from '@prisma/client';
import { PrismaStore } from './adapters/prisma-store.js';
import { FieldEncryptor } from './security/field-encryption.js';
import { OpenAiAiProvider } from './adapters/openai-ai.js';

const store = process.env.STORE_PROVIDER === 'prisma'
  ? new PrismaStore(new PrismaClient(), FieldEncryptor.fromBase64(process.env.FIELD_ENCRYPTION_KEY_BASE64 ?? ''))
  : undefined;
const ai = process.env.AI_PROVIDER === 'openai'
  ? new OpenAiAiProvider({ apiKey: process.env.OPENAI_API_KEY ?? '', model: process.env.AI_CONVERSATION_MODEL ?? '' })
  : undefined;
const app = buildApp({ ...(store ? { store } : {}), ...(ai ? { ai } : {}) });
if (store) app.addHook('onClose', () => store.close());
try { await app.listen({ host: '0.0.0.0', port: Number(process.env.PORT ?? 3000) }); } catch (error) { app.log.error(error); process.exit(1); }
