import type { AcceptMemoryInput, AiResponse, ChatRequest, ExerciseSessionInput, Goal, GoalInput, JournalEntry, JournalEntryInput, MemoryItem, MoodEntryInput, ProgressSummary, Routine, RoutineCompletionInput, RoutineInput } from '@app/shared';
import type { RiskLevel } from '@app/safety';

export interface Actor { userId: string; sessionId: string }
export interface ConversationRecord { id: string; userId: string; title: string; createdAt: string }
export interface MessageRecord { id: string; conversationId: string; role: 'user' | 'assistant'; content: string; riskLevel: RiskLevel; createdAt: string }
export interface Store {
  saveMood(userId: string, input: MoodEntryInput): Promise<void>;
  getProgress(userId: string, rangeDays: number): Promise<ProgressSummary>;
  saveJournal(userId: string, input: JournalEntryInput): Promise<JournalEntry>;
  listJournals(userId: string, cursor?: string): Promise<{ items: JournalEntry[]; nextCursor: string | null }>;
  deleteJournal(userId: string, id: string): Promise<boolean>;
  createConversation(userId: string, mode: ChatRequest['mode']): Promise<ConversationRecord>;
  getOwnedConversation(userId: string, id: string): Promise<ConversationRecord | null>;
  saveMessage(message: MessageRecord): Promise<void>;
  listMessages(userId: string, conversationId: string): Promise<MessageRecord[]>;
  deleteAllAiHistory(userId: string): Promise<void>;
  requestDeletion(userId: string): Promise<{ id: string; executeAfter: string }>;
  requestExport(userId: string): Promise<{ id: string; status: 'PENDING' }>;
  saveMemory(userId: string, input: AcceptMemoryInput): Promise<MemoryItem>;
  listMemories(userId: string): Promise<MemoryItem[]>;
  deleteMemory(userId: string, id: string): Promise<boolean>;
  forgetEverything(userId: string): Promise<void>;
  setConsent(userId: string, kind: string, granted: boolean, version: string): Promise<void>;
  hasConsent(userId: string, kind: string): Promise<boolean>;
  createGoal(userId:string,input:GoalInput):Promise<Goal>;
  listGoals(userId:string):Promise<Goal[]>;
  updateGoalStatus(userId:string,id:string,status:Goal['status']):Promise<boolean>;
  createRoutine(userId:string,input:RoutineInput):Promise<Routine>;
  listRoutines(userId:string):Promise<Routine[]>;
  completeRoutine(userId:string,id:string,input:RoutineCompletionInput):Promise<void>;
  saveExerciseSession(userId:string,input:ExerciseSessionInput):Promise<void>;
  getEntitlement(userId:string):Promise<{tier:'FREE'|'PREMIUM';expiresAt:string|null}>;
  applyEntitlement(userId:string,input:{entitlementId:string;status:'ACTIVE'|'EXPIRED'|'REVOKED';expiresAt:string|null}):Promise<void>;
  close?(): Promise<void>;
}
export interface SafetyClassifier { classify(text: string): Promise<{ level: RiskLevel; flags: string[] }> }
export interface AiProvider { respond(input: { text: string; mode: ChatRequest['mode']; risk: RiskLevel; history: MessageRecord[] }): Promise<AiResponse> }
