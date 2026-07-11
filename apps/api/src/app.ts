import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import sensible from '@fastify/sensible';
import { acceptMemorySchema, aiResponseSchema, chatRequestSchema, consentUpdateSchema, exerciseLibrary, exerciseSessionInputSchema, goalInputSchema, journalEntryInputSchema, moodEntrySchema, routineCompletionInputSchema, routineInputSchema, subscriptionWebhookSchema } from '@app/shared';
import { z } from 'zod';
import { bundledUsResourceRegistry, deterministicRiskCheck, highestRisk } from '@app/safety';
import { MockAiProvider, MockSafetyClassifier } from './adapters/mock-ai.js';
import { MemoryStore } from './adapters/memory-store.js';
import type { AiProvider, SafetyClassifier, Store } from './domain.js';

export interface AppDependencies { store?: Store; ai?: AiProvider; classifier?: SafetyClassifier }
export function buildApp(deps: AppDependencies = {}) {
  const app = Fastify({ logger: { redact: ['req.headers.authorization', 'req.body.content', 'res.headers.set-cookie'] }, bodyLimit: 16_384, requestIdHeader: 'x-request-id' });
  const store = deps.store ?? new MemoryStore(); const ai = deps.ai ?? new MockAiProvider(); const classifier = deps.classifier ?? new MockSafetyClassifier();
  app.register(sensible); app.register(helmet); app.register(cors, { origin: false }); app.register(rateLimit, { max: 60, timeWindow: '1 minute' });
  app.decorateRequest('actor', null);
  app.addHook('preHandler', async (request, reply) => {
    if (request.url === '/health' || request.url.startsWith('/v1/resources') || request.url === '/v1/webhooks/revenuecat') return;
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer ')) return reply.unauthorized('Authentication required');
    const token = authorization.slice(7);
    if (process.env.NODE_ENV === 'production' || !token.startsWith('dev-user:')) return reply.unauthorized('Invalid development token');
    const userId = token.slice('dev-user:'.length); if (!/^[0-9a-f-]{36}$/i.test(userId)) return reply.unauthorized('Invalid user');
    request.actor = { userId, sessionId: 'development' };
  });
  app.get('/health', async () => ({ status: 'ok', version: '0.1.0' }));
  app.get('/v1/resources/crisis/US', async () => bundledUsResourceRegistry);
  app.get('/v1/subscription',async(request)=>store.getEntitlement(request.actor!.userId));
  app.post('/v1/webhooks/revenuecat',{config:{rateLimit:{max:120,timeWindow:'1 minute'}}},async(request,reply)=>{const expected=process.env.REVENUECAT_WEBHOOK_SECRET;if(!expected||request.headers.authorization!==`Bearer ${expected}`)return reply.unauthorized();const input=subscriptionWebhookSchema.parse(request.body);await store.applyEntitlement(input.appUserId,{entitlementId:input.entitlementId,status:input.status,expiresAt:input.expiresAt});return reply.code(204).send();});
  app.post('/v1/moods', async (request, reply) => { const input = moodEntrySchema.parse(request.body); await store.saveMood(request.actor!.userId, input); return reply.code(201).send({ accepted: true }); });
  app.get('/v1/progress', async (request) => { const { days } = z.object({ days: z.coerce.number().int().min(7).max(365).default(30) }).parse(request.query); return store.getProgress(request.actor!.userId, days); });
  app.post('/v1/journals', async (request, reply) => reply.code(201).send(await store.saveJournal(request.actor!.userId, journalEntryInputSchema.parse(request.body))));
  app.get('/v1/journals', async (request) => { const { cursor } = z.object({ cursor: z.string().datetime().optional() }).parse(request.query); return store.listJournals(request.actor!.userId, cursor); });
  app.delete('/v1/journals/:id', async (request, reply) => { const { id } = z.object({ id: z.string().uuid() }).parse(request.params); if (!await store.deleteJournal(request.actor!.userId, id)) throw app.httpErrors.notFound(); return reply.code(204).send(); });
  app.post('/v1/consents',async(request,reply)=>{const input=consentUpdateSchema.parse(request.body);await store.setConsent(request.actor!.userId,input.kind,input.granted,input.version);return reply.code(204).send();});
  app.get('/v1/memories',async(request)=>({items:await store.listMemories(request.actor!.userId)}));
  app.post('/v1/memories',async(request,reply)=>{if(!await store.hasConsent(request.actor!.userId,'memory'))return reply.forbidden('Memory is not enabled');return reply.code(201).send(await store.saveMemory(request.actor!.userId,acceptMemorySchema.parse(request.body)));});
  app.delete('/v1/memories/:id',async(request,reply)=>{const{id}=z.object({id:z.string().uuid()}).parse(request.params);if(!await store.deleteMemory(request.actor!.userId,id))throw app.httpErrors.notFound();return reply.code(204).send();});
  app.delete('/v1/memories',async(request,reply)=>{await store.forgetEverything(request.actor!.userId);return reply.code(204).send();});
  app.get('/v1/exercises',async()=>({items:exerciseLibrary.filter((item)=>item.reviewerStatus==='APPROVED'||process.env.NODE_ENV!=='production')}));
  app.post('/v1/exercise-sessions',async(request,reply)=>{await store.saveExerciseSession(request.actor!.userId,exerciseSessionInputSchema.parse(request.body));return reply.code(202).send({accepted:true});});
  app.get('/v1/goals',async(request)=>({items:await store.listGoals(request.actor!.userId)}));
  app.post('/v1/goals',async(request,reply)=>reply.code(201).send(await store.createGoal(request.actor!.userId,goalInputSchema.parse(request.body))));
  app.patch('/v1/goals/:id/status',async(request,reply)=>{const{id}=z.object({id:z.string().uuid()}).parse(request.params);const{status}=z.object({status:z.enum(['active','completed','paused'])}).parse(request.body);if(!await store.updateGoalStatus(request.actor!.userId,id,status))throw app.httpErrors.notFound();return reply.code(204).send();});
  app.get('/v1/routines',async(request)=>({items:await store.listRoutines(request.actor!.userId)}));
  app.post('/v1/routines',async(request,reply)=>reply.code(201).send(await store.createRoutine(request.actor!.userId,routineInputSchema.parse(request.body))));
  app.post('/v1/routines/:id/completions',async(request,reply)=>{const{id}=z.object({id:z.string().uuid()}).parse(request.params);await store.completeRoutine(request.actor!.userId,id,routineCompletionInputSchema.parse(request.body));return reply.code(201).send({accepted:true});});
  app.get('/v1/conversations/:id/messages', async (request) => { const { id } = request.params as { id: string }; const owned = await store.getOwnedConversation(request.actor!.userId, id); if (!owned) throw app.httpErrors.notFound(); return { items: await store.listMessages(request.actor!.userId, id) }; });
  const runChat = async (body: unknown, userId: string) => {
    const input = chatRequestSchema.parse(body);
    const actor = { userId };
    const conversation = input.conversationId ? await store.getOwnedConversation(actor.userId, input.conversationId) : await store.createConversation(actor.userId, input.mode);
    if (!conversation) throw app.httpErrors.notFound('Conversation not found');
    const deterministic = deterministicRiskCheck(input.content); const classified = await classifier.classify(input.content); const risk = highestRisk(deterministic.level, classified.level);
    const userMessage = { id: input.clientMessageId, conversationId: conversation.id, role: 'user' as const, content: input.content, riskLevel: risk, createdAt: new Date().toISOString() }; await store.saveMessage(userMessage);
    const result = aiResponseSchema.parse(await ai.respond({ text: input.content, mode: input.mode, risk, history: await store.listMessages(actor.userId, conversation.id) }));
    await store.saveMessage({ id: crypto.randomUUID(), conversationId: conversation.id, role: 'assistant', content: result.userFacingMessage, riskLevel: highestRisk(risk, result.riskLevel), createdAt: new Date().toISOString() });
    return { conversationId: conversation.id, ...result, riskLevel: highestRisk(risk, result.riskLevel) };
  };
  app.post('/v1/chat', { config: { rateLimit: { max: 15, timeWindow: '1 minute' } } }, async (request, reply) => reply.send(await runChat(request.body, request.actor!.userId)));
  app.post('/v1/chat/stream', { config: { rateLimit: { max: 15, timeWindow: '1 minute' } } }, async (request, reply) => {
    const result = await runChat(request.body, request.actor!.userId);
    reply.hijack();
    reply.raw.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache, no-transform', connection: 'keep-alive', 'x-accel-buffering': 'no' });
    reply.raw.write(`event: metadata\ndata: ${JSON.stringify({ conversationId: result.conversationId, riskLevel: result.riskLevel, crisisActionRequired: result.crisisActionRequired })}\n\n`);
    for (const token of result.userFacingMessage.match(/\S+\s*/g) ?? []) reply.raw.write(`event: delta\ndata: ${JSON.stringify({ delta: token })}\n\n`);
    reply.raw.write(`event: complete\ndata: ${JSON.stringify(result)}\n\n`);
    reply.raw.end();
  });
  app.delete('/v1/privacy/ai-history', async (request, reply) => { await store.deleteAllAiHistory(request.actor!.userId); return reply.code(204).send(); });
  app.post('/v1/privacy/account-deletion', async (request, reply) => reply.code(202).send(await store.requestDeletion(request.actor!.userId)));
  app.post('/v1/privacy/export', async (request, reply) => reply.code(202).send(await store.requestExport(request.actor!.userId)));
  app.setErrorHandler((error, _request, reply) => {
    const handled = error as { issues?: unknown; statusCode?: number; message?: string };
    if (handled.issues) return reply.code(400).send({ code: 'VALIDATION_ERROR', message: 'Please check the information and try again.' });
    app.log.error(error);
    const status = handled.statusCode ?? 500;
    return reply.code(status).send({ code: handled.statusCode ? 'REQUEST_ERROR' : 'INTERNAL_ERROR', message: handled.statusCode ? handled.message : 'Something went wrong. Please try again.' });
  });
  return app;
}

declare module 'fastify' { interface FastifyRequest { actor: { userId: string; sessionId: string } | null } }
