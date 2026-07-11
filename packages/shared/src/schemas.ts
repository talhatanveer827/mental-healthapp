import { z } from 'zod';

export const idSchema = z.string().uuid();
export const riskLevelSchema = z.enum(['NONE', 'GENERAL_DISTRESS', 'ELEVATED', 'IMMINENT']);
export const memoryCategorySchema = z.enum([
  'preference', 'goal', 'routine', 'coping_strategy', 'important_context',
  'communication_style', 'boundary', 'temporary_context',
]);
export const memoryCandidateSchema = z.object({
  category: memoryCategorySchema,
  summary: z.string().min(1).max(240),
  sourceMessageId: idSchema.optional(),
  expiresAt: z.string().datetime().optional(),
});
export const aiResponseSchema = z.object({
  userFacingMessage: z.string().min(1).max(4000),
  riskLevel: riskLevelSchema,
  supportiveIntent: z.enum(['listen', 'ground', 'reflect', 'plan', 'refer']),
  suggestedAction: z.object({ type: z.string(), label: z.string() }).nullable(),
  memoryCandidates: z.array(memoryCandidateSchema).max(3),
  professionalSupportRecommended: z.boolean(),
  crisisActionRequired: z.boolean(),
  policyFlags: z.array(z.string()).max(20),
});
export const chatRequestSchema = z.object({
  conversationId: idSchema.optional(),
  clientMessageId: idSchema,
  content: z.string().trim().min(1).max(8000),
  mode: z.enum(['talk', 'calm', 'reflect', 'plan']).default('talk'),
});
export const moodEntrySchema = z.object({
  clientId: idSchema,
  mood: z.number().int().min(1).max(5),
  stress: z.number().int().min(1).max(5).optional(),
  energy: z.number().int().min(1).max(5).optional(),
  sleepQuality: z.number().int().min(1).max(5).optional(),
  note: z.string().max(500).optional(),
  recordedAt: z.string().datetime(),
});
export const journalEntryInputSchema = z.object({
  clientId: idSchema,
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(1).max(50_000),
  promptKey: z.string().max(120).optional(),
  favorite: z.boolean().default(false),
  entryDate: z.string().datetime(),
});
export const journalEntrySchema = journalEntryInputSchema.extend({ id: idSchema, createdAt: z.string().datetime(), updatedAt: z.string().datetime() });
export const progressSummarySchema = z.object({
  rangeDays: z.number().int().min(7).max(365),
  mood: z.array(z.object({ recordedAt: z.string().datetime(), value: z.number().int().min(1).max(5) })),
  observation: z.string().nullable(),
});
export const memoryItemSchema = z.object({ id: idSchema, category: memoryCategorySchema, summary: z.string().min(1).max(240), expiresAt: z.string().datetime().nullable(), createdAt: z.string().datetime() });
export const acceptMemorySchema = memoryCandidateSchema.pick({ category: true, summary: true, expiresAt: true });
export const consentUpdateSchema = z.object({ kind: z.enum(['memory','analytics','notifications']), granted: z.boolean(), version: z.string().min(1).max(40) });
export const goalInputSchema = z.object({ title:z.string().trim().min(1).max(160), targetDate:z.string().datetime().optional() });
export const goalSchema = goalInputSchema.extend({id:idSchema,status:z.enum(['active','completed','paused']),createdAt:z.string().datetime()});
export const routineInputSchema = z.object({title:z.string().trim().min(1).max(160),daysOfWeek:z.array(z.number().int().min(0).max(6)).min(1).max(7)});
export const routineSchema = routineInputSchema.extend({id:idSchema,active:z.boolean(),createdAt:z.string().datetime(),completionCount:z.number().int().nonnegative()});
export const routineCompletionInputSchema = z.object({clientId:idSchema,completedAt:z.string().datetime()});
export const exerciseSessionInputSchema = z.object({exerciseSlug:z.string().min(1).max(100),clientId:idSchema,startedAt:z.string().datetime(),completedAt:z.string().datetime().optional()});
export const subscriptionWebhookSchema=z.object({appUserId:idSchema,entitlementId:z.string().min(1).max(120),status:z.enum(['ACTIVE','EXPIRED','REVOKED']),expiresAt:z.string().datetime().nullable()});

export type AiResponse = z.infer<typeof aiResponseSchema>;
export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type MoodEntryInput = z.infer<typeof moodEntrySchema>;
export type JournalEntryInput = z.infer<typeof journalEntryInputSchema>;
export type JournalEntry = z.infer<typeof journalEntrySchema>;
export type ProgressSummary = z.infer<typeof progressSummarySchema>;
export type MemoryItem = z.infer<typeof memoryItemSchema>;
export type AcceptMemoryInput = z.infer<typeof acceptMemorySchema>;
export type GoalInput = z.infer<typeof goalInputSchema>; export type Goal = z.infer<typeof goalSchema>;
export type RoutineInput = z.infer<typeof routineInputSchema>; export type Routine = z.infer<typeof routineSchema>;
export type RoutineCompletionInput = z.infer<typeof routineCompletionInputSchema>;
export type ExerciseSessionInput = z.infer<typeof exerciseSessionInputSchema>;
