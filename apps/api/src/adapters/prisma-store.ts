import { PrismaClient, type MessageRole, type RiskLevel as PrismaRiskLevel } from '@prisma/client';
import type { AcceptMemoryInput, ChatRequest, JournalEntryInput, MoodEntryInput } from '@app/shared';
import type { ConversationRecord, MessageRecord, Store } from '../domain.js';
import { FieldEncryptor } from '../security/field-encryption.js';

export class PrismaStore implements Store {
  constructor(private readonly prisma: PrismaClient, private readonly encryption: FieldEncryptor) {}

  private async user(userId: string) {
    return this.prisma.user.upsert({ where: { id: userId }, update: {}, create: { id: userId, externalAuthId: `local:${userId}` } });
  }

  async saveMood(userId: string, input: MoodEntryInput) {
    await this.user(userId);
    await this.prisma.moodEntry.upsert({
      where: { clientId: input.clientId },
      update: {},
      create: {
        userId, clientId: input.clientId, mood: input.mood, recordedAt: new Date(input.recordedAt),
        ...(input.stress === undefined ? {} : { stress: input.stress }),
        ...(input.energy === undefined ? {} : { energy: input.energy }),
        ...(input.sleepQuality === undefined ? {} : { sleepQuality: input.sleepQuality }),
        ...(input.note === undefined ? {} : { noteEncrypted: this.encryption.encrypt(input.note, `${userId}:mood:${input.clientId}`) }),
      },
    });
  }

  async getProgress(userId: string, rangeDays: number) {
    const values = await this.prisma.moodEntry.findMany({ where: { userId, deletedAt: null, recordedAt: { gte: new Date(Date.now() - rangeDays * 86_400_000) } }, select: { mood: true, recordedAt: true }, orderBy: { recordedAt: 'asc' } });
    return { rangeDays, mood: values.map((value) => ({ recordedAt: value.recordedAt.toISOString(), value: value.mood })), observation: values.length < 3 ? null : 'Your recent check-ins show normal variation over time.' };
  }

  async saveJournal(userId: string, input: JournalEntryInput) {
    await this.user(userId);
    const existing = await this.prisma.journalEntry.findFirst({ where: { id: input.clientId, userId } });
    const value = existing ?? await this.prisma.journalEntry.create({ data: { id: input.clientId, userId, titleEncrypted: input.title ? this.encryption.encrypt(input.title, `${userId}:journal:${input.clientId}:title`) : null, bodyEncrypted: this.encryption.encrypt(input.body, `${userId}:journal:${input.clientId}:body`), promptKey: input.promptKey ?? null, favorite: input.favorite, entryDate: new Date(input.entryDate) } });
    return { id: value.id, clientId: value.id, ...(value.titleEncrypted ? { title: this.encryption.decrypt(value.titleEncrypted, `${userId}:journal:${value.id}:title`) } : {}), body: this.encryption.decrypt(value.bodyEncrypted, `${userId}:journal:${value.id}:body`), ...(value.promptKey ? { promptKey: value.promptKey } : {}), favorite: value.favorite, entryDate: value.entryDate.toISOString(), createdAt: value.createdAt.toISOString(), updatedAt: value.updatedAt.toISOString() };
  }

  async listJournals(userId: string, cursor?: string) {
    const values = await this.prisma.journalEntry.findMany({ where: { userId, deletedAt: null, ...(cursor ? { createdAt: { lt: new Date(cursor) } } : {}) }, orderBy: { createdAt: 'desc' }, take: 30 });
    const items = values.map((value) => ({ id: value.id, clientId: value.id, ...(value.titleEncrypted ? { title: this.encryption.decrypt(value.titleEncrypted, `${userId}:journal:${value.id}:title`) } : {}), body: this.encryption.decrypt(value.bodyEncrypted, `${userId}:journal:${value.id}:body`), ...(value.promptKey ? { promptKey: value.promptKey } : {}), favorite: value.favorite, entryDate: value.entryDate.toISOString(), createdAt: value.createdAt.toISOString(), updatedAt: value.updatedAt.toISOString() }));
    return { items, nextCursor: values.length === 30 ? values[29]!.createdAt.toISOString() : null };
  }

  async deleteJournal(userId: string, id: string) { const result = await this.prisma.journalEntry.updateMany({ where: { id, userId, deletedAt: null }, data: { deletedAt: new Date(), bodyEncrypted: '', titleEncrypted: null } }); return result.count === 1; }

  async createConversation(userId: string, mode: ChatRequest['mode']): Promise<ConversationRecord> {
    await this.user(userId);
    const created = await this.prisma.conversation.create({ data: { userId, mode } });
    return { id: created.id, userId, title: 'New conversation', createdAt: created.createdAt.toISOString() };
  }

  async getOwnedConversation(userId: string, id: string): Promise<ConversationRecord | null> {
    const value = await this.prisma.conversation.findFirst({ where: { id, userId, deletedAt: null } });
    return value ? { id: value.id, userId, title: value.titleEncrypted ? this.encryption.decrypt(value.titleEncrypted, `${userId}:conversation:${id}:title`) : 'New conversation', createdAt: value.createdAt.toISOString() } : null;
  }

  async saveMessage(message: MessageRecord) {
    const owner = await this.prisma.conversation.findUnique({ where: { id: message.conversationId }, select: { userId: true } });
    if (!owner) throw new Error('Conversation not found');
    await this.prisma.message.upsert({
      where: { id: message.id }, update: {},
      create: { id: message.id, clientId: message.role === 'user' ? message.id : null, conversationId: message.conversationId, role: message.role.toUpperCase() as MessageRole, contentEncrypted: this.encryption.encrypt(message.content, `${owner.userId}:message:${message.id}`), riskLevel: message.riskLevel as PrismaRiskLevel, createdAt: new Date(message.createdAt) },
    });
  }

  async listMessages(userId: string, conversationId: string): Promise<MessageRecord[]> {
    const owned = await this.getOwnedConversation(userId, conversationId);
    if (!owned) return [];
    const values = await this.prisma.message.findMany({ where: { conversationId, deletedAt: null }, orderBy: { createdAt: 'asc' }, take: 200 });
    return values.map((value) => ({ id: value.id, conversationId, role: value.role === 'USER' ? 'user' : 'assistant', content: this.encryption.decrypt(value.contentEncrypted, `${userId}:message:${value.id}`), riskLevel: value.riskLevel, createdAt: value.createdAt.toISOString() }));
  }

  async deleteAllAiHistory(userId: string) {
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.message.updateMany({ where: { conversation: { userId } }, data: { deletedAt: now, contentEncrypted: '' } }),
      this.prisma.conversation.updateMany({ where: { userId }, data: { deletedAt: now, titleEncrypted: null } }),
      this.prisma.memoryItem.updateMany({ where: { userId }, data: { deletedAt: now, summaryEncrypted: '' } }),
    ]);
  }

  async requestDeletion(userId: string) {
    await this.user(userId);
    const existing = await this.prisma.accountDeletionRequest.findFirst({ where: { userId, status: 'PENDING' }, orderBy: { createdAt: 'desc' } });
    const request = existing ?? await this.prisma.accountDeletionRequest.create({ data: { userId, executeAfter: new Date(Date.now() + 7 * 86_400_000) } });
    return { id: request.id, executeAfter: request.executeAfter.toISOString() };
  }

  async requestExport(userId: string) { await this.user(userId); const request=await this.prisma.dataExportRequest.create({data:{userId}});return {id:request.id,status:'PENDING' as const}; }
  async saveMemory(userId: string,input:AcceptMemoryInput){await this.user(userId);const id=crypto.randomUUID();const value=await this.prisma.memoryItem.create({data:{id,userId,category:input.category,summaryEncrypted:this.encryption.encrypt(input.summary,`${userId}:memory:${id}`),expiresAt:input.expiresAt?new Date(input.expiresAt):null}});return{id:value.id,category:input.category,summary:input.summary,expiresAt:value.expiresAt?.toISOString()??null,createdAt:value.createdAt.toISOString()};}
  async listMemories(userId:string){const values=await this.prisma.memoryItem.findMany({where:{userId,deletedAt:null,OR:[{expiresAt:null},{expiresAt:{gt:new Date()}}]},orderBy:{createdAt:'desc'}});return values.map((value)=>({id:value.id,category:value.category as AcceptMemoryInput['category'],summary:this.encryption.decrypt(value.summaryEncrypted,`${userId}:memory:${value.id}`),expiresAt:value.expiresAt?.toISOString()??null,createdAt:value.createdAt.toISOString()}));}
  async deleteMemory(userId:string,id:string){const result=await this.prisma.memoryItem.updateMany({where:{id,userId,deletedAt:null},data:{deletedAt:new Date(),summaryEncrypted:''}});return result.count===1;}
  async forgetEverything(userId:string){await this.prisma.memoryItem.updateMany({where:{userId,deletedAt:null},data:{deletedAt:new Date(),summaryEncrypted:''}});}
  async setConsent(userId:string,kind:string,granted:boolean,version:string){await this.user(userId);if(!granted&&kind==='memory')await this.forgetEverything(userId);await this.prisma.consentRecord.create({data:{userId,kind,granted,version,source:'mobile'}});}
  async hasConsent(userId:string,kind:string){const value=await this.prisma.consentRecord.findFirst({where:{userId,kind},orderBy:{capturedAt:'desc'}});return value?.granted===true&&!value.withdrawnAt;}

  async close() { await this.prisma.$disconnect(); }
}
