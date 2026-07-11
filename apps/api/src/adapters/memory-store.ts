import type { AcceptMemoryInput, ChatRequest, ExerciseSessionInput, Goal, GoalInput, JournalEntry, JournalEntryInput, MemoryItem, MoodEntryInput, Routine, RoutineCompletionInput, RoutineInput } from '@app/shared';
import type { ConversationRecord, MessageRecord, Store } from '../domain.js';

export class MemoryStore implements Store {
  private conversations = new Map<string, ConversationRecord>();
  private messages: MessageRecord[] = [];
  private moods: Array<{ userId: string; input: MoodEntryInput }> = [];
  private journals: Array<JournalEntry & { userId: string }> = [];
  private memories: Array<MemoryItem & { userId: string }> = [];
  private consents = new Map<string, boolean>();
  private goals:Array<Goal&{userId:string}>=[]; private routines:Array<Routine&{userId:string}>=[]; private routineCompletionIds=new Set<string>(); private exerciseSessionIds=new Set<string>();
  private entitlements=new Map<string,{tier:'FREE'|'PREMIUM';expiresAt:string|null}>();
  async saveMood(userId: string, input: MoodEntryInput) { if (!this.moods.some((m) => m.input.clientId === input.clientId)) this.moods.push({ userId, input }); }
  async getProgress(userId: string, rangeDays: number) { const after = Date.now() - rangeDays * 86_400_000; const mood = this.moods.filter((item) => item.userId === userId && new Date(item.input.recordedAt).getTime() >= after).map((item) => ({ recordedAt: item.input.recordedAt, value: item.input.mood })); return { rangeDays, mood, observation: mood.length < 3 ? null : 'Your recent check-ins show normal variation over time.' }; }
  async saveJournal(userId: string, input: JournalEntryInput) { const existing = this.journals.find((item) => item.clientId === input.clientId && item.userId === userId); if (existing) return existing; const now = new Date().toISOString(); const value = { ...input, id: crypto.randomUUID(), userId, createdAt: now, updatedAt: now }; this.journals.unshift(value); return value; }
  async listJournals(userId: string, cursor?: string) { const owned = this.journals.filter((item) => item.userId === userId && (!cursor || item.createdAt < cursor)).slice(0, 30); return { items: owned.map(({ userId: _owner, ...item }) => item), nextCursor: owned.length === 30 ? owned[29]!.createdAt : null }; }
  async deleteJournal(userId: string, id: string) { const before = this.journals.length; this.journals = this.journals.filter((item) => !(item.userId === userId && item.id === id)); return before !== this.journals.length; }
  async createConversation(userId: string, mode: ChatRequest['mode']) { const record = { id: crypto.randomUUID(), userId, title: mode === 'calm' ? 'A calming conversation' : 'New conversation', createdAt: new Date().toISOString() }; this.conversations.set(record.id, record); return record; }
  async getOwnedConversation(userId: string, id: string) { const value = this.conversations.get(id); return value?.userId === userId ? value : null; }
  async saveMessage(message: MessageRecord) { if (!this.messages.some((item) => item.id === message.id)) this.messages.push(message); }
  async listMessages(userId: string, conversationId: string) { const owned = await this.getOwnedConversation(userId, conversationId); return owned ? this.messages.filter((m) => m.conversationId === conversationId) : []; }
  async deleteAllAiHistory(userId: string) { const ids = new Set([...this.conversations.values()].filter((c) => c.userId === userId).map((c) => c.id)); this.messages = this.messages.filter((m) => !ids.has(m.conversationId)); for (const id of ids) this.conversations.delete(id); }
  async requestDeletion(_userId: string) { return { id: crypto.randomUUID(), executeAfter: new Date(Date.now() + 7 * 864e5).toISOString() }; }
  async requestExport(_userId: string) { return { id: crypto.randomUUID(), status: 'PENDING' as const }; }
  async saveMemory(userId: string, input: AcceptMemoryInput) { const value = { id: crypto.randomUUID(), userId, category: input.category, summary: input.summary, expiresAt: input.expiresAt ?? null, createdAt: new Date().toISOString() }; this.memories.push(value); return value; }
  async listMemories(userId: string) { return this.memories.filter((item) => item.userId === userId).map(({userId:_owner,...item})=>item); }
  async deleteMemory(userId: string, id: string) { const before=this.memories.length;this.memories=this.memories.filter((item)=>!(item.userId===userId&&item.id===id));return before!==this.memories.length; }
  async forgetEverything(userId: string) { this.memories=this.memories.filter((item)=>item.userId!==userId); }
  async setConsent(userId:string,kind:string,granted:boolean,_version:string){this.consents.set(`${userId}:${kind}`,granted);}
  async hasConsent(userId:string,kind:string){return this.consents.get(`${userId}:${kind}`)===true;}
  async createGoal(userId:string,input:GoalInput){const value={id:crypto.randomUUID(),userId,...input,status:'active' as const,createdAt:new Date().toISOString()};this.goals.push(value);return value;}
  async listGoals(userId:string){return this.goals.filter((item)=>item.userId===userId).map(({userId:_owner,...item})=>item);}
  async updateGoalStatus(userId:string,id:string,status:Goal['status']){const value=this.goals.find((item)=>item.userId===userId&&item.id===id);if(!value)return false;value.status=status;return true;}
  async createRoutine(userId:string,input:RoutineInput){const value={id:crypto.randomUUID(),userId,...input,active:true,createdAt:new Date().toISOString(),completionCount:0};this.routines.push(value);return value;}
  async listRoutines(userId:string){return this.routines.filter((item)=>item.userId===userId).map(({userId:_owner,...item})=>item);}
  async completeRoutine(userId:string,id:string,input:RoutineCompletionInput){const routine=this.routines.find((item)=>item.userId===userId&&item.id===id);if(!routine)throw new Error('Routine not found');if(!this.routineCompletionIds.has(input.clientId)){this.routineCompletionIds.add(input.clientId);routine.completionCount+=1;}}
  async saveExerciseSession(_userId:string,input:ExerciseSessionInput){this.exerciseSessionIds.add(input.clientId);}
  async getEntitlement(userId:string){return this.entitlements.get(userId)??{tier:'FREE' as const,expiresAt:null};}
  async applyEntitlement(userId:string,input:{entitlementId:string;status:'ACTIVE'|'EXPIRED'|'REVOKED';expiresAt:string|null}){this.entitlements.set(userId,{tier:input.status==='ACTIVE'?'PREMIUM':'FREE',expiresAt:input.expiresAt});}
}
