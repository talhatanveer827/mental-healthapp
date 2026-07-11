import type { AcceptMemoryInput, AiResponse, ChatRequest, ExerciseContent, ExerciseSessionInput, Goal, GoalInput, JournalEntry, JournalEntryInput, MemoryItem, MoodEntryInput, ProgressSummary, Routine, RoutineCompletionInput, RoutineInput } from '@app/shared';
const baseUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:3000';
const localUserId = '11111111-1111-4111-8111-111111111111';
async function request<T>(path: string, init?: RequestInit): Promise<T> { const response = await fetch(`${baseUrl}${path}`, { ...init, headers: { 'content-type': 'application/json', authorization: `Bearer dev-user:${localUserId}`, ...init?.headers } }); if (!response.ok) throw new Error(`Request failed: ${response.status}`); return response.status === 204 ? undefined as T : response.json() as Promise<T>; }
type ChatResult = AiResponse & { conversationId: string };
async function streamChat(input: ChatRequest, onDelta: (delta: string) => void, signal: AbortSignal): Promise<ChatResult> {
  const response = await fetch(`${baseUrl}/v1/chat/stream`, { method: 'POST', signal, headers: { 'content-type': 'application/json', accept: 'text/event-stream', authorization: `Bearer dev-user:${localUserId}` }, body: JSON.stringify(input) });
  if (!response.ok) throw new Error(`Request failed: ${response.status}`);
  if (!response.body) return api.chat(input);
  const reader = response.body.getReader(); const decoder = new TextDecoder(); let buffer = ''; let completed: ChatResult | undefined;
  while (true) { const { done, value } = await reader.read(); if (done) break; buffer += decoder.decode(value, { stream: true }); const events = buffer.split('\n\n'); buffer = events.pop() ?? ''; for (const event of events) { const type = event.match(/^event: (.+)$/m)?.[1]; const raw = event.match(/^data: (.+)$/m)?.[1]; if (!raw) continue; const data = JSON.parse(raw) as { delta?: string } | ChatResult; if (type === 'delta' && 'delta' in data && data.delta) onDelta(data.delta); if (type === 'complete') completed = data as ChatResult; } }
  if (!completed) throw new Error('Stream ended before completion'); return completed;
}
export const api = {
  saveMood: (input: MoodEntryInput) => request('/v1/moods', { method: 'POST', body: JSON.stringify(input) }),
  getProgress: (days = 30) => request<ProgressSummary>(`/v1/progress?days=${days}`),
  saveJournal: (input: JournalEntryInput) => request<JournalEntry>('/v1/journals', { method: 'POST', body: JSON.stringify(input) }),
  listJournals: () => request<{ items: JournalEntry[]; nextCursor: string | null }>('/v1/journals'),
  deleteJournal: (id: string) => request(`/v1/journals/${id}`, { method: 'DELETE' }),
  chat: (input: ChatRequest) => request<AiResponse & { conversationId: string }>('/v1/chat', { method: 'POST', body: JSON.stringify(input) }),
  streamChat,
  deleteAiHistory: () => request('/v1/privacy/ai-history', { method: 'DELETE' }),
  requestAccountDeletion: () => request<{ id: string; executeAfter: string }>('/v1/privacy/account-deletion', { method: 'POST' }),
  requestExport: () => request<{ id: string; status: 'PENDING' }>('/v1/privacy/export', { method: 'POST' }),
  setConsent: (kind:'memory'|'analytics'|'notifications',granted:boolean) => request('/v1/consents',{method:'POST',body:JSON.stringify({kind,granted,version:'1.0'})}),
  listMemories:()=>request<{items:MemoryItem[]}>('/v1/memories'),
  saveMemory:(input:AcceptMemoryInput)=>request<MemoryItem>('/v1/memories',{method:'POST',body:JSON.stringify(input)}),
  deleteMemory:(id:string)=>request(`/v1/memories/${id}`,{method:'DELETE'}),
  forgetEverything:()=>request('/v1/memories',{method:'DELETE'}),
  listExercises:()=>request<{items:ExerciseContent[]}>('/v1/exercises'),
  saveExerciseSession:(input:ExerciseSessionInput)=>request('/v1/exercise-sessions',{method:'POST',body:JSON.stringify(input)}),
  listGoals:()=>request<{items:Goal[]}>('/v1/goals'), createGoal:(input:GoalInput)=>request<Goal>('/v1/goals',{method:'POST',body:JSON.stringify(input)}), updateGoalStatus:(id:string,status:Goal['status'])=>request(`/v1/goals/${id}/status`,{method:'PATCH',body:JSON.stringify({status})}),
  listRoutines:()=>request<{items:Routine[]}>('/v1/routines'), createRoutine:(input:RoutineInput)=>request<Routine>('/v1/routines',{method:'POST',body:JSON.stringify(input)}), completeRoutine:(id:string,input:RoutineCompletionInput)=>request(`/v1/routines/${id}/completions`,{method:'POST',body:JSON.stringify(input)}),
};
