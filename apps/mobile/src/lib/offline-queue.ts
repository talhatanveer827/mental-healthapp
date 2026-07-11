import * as SecureStore from 'expo-secure-store';
import { moodEntrySchema, type MoodEntryInput } from '@app/shared';
import { api } from './api';

const MOOD_QUEUE_KEY = 'offline-mood-queue-v1';
async function readQueue() { const raw = await SecureStore.getItemAsync(MOOD_QUEUE_KEY); if (!raw) return []; try { return moodEntrySchema.array().parse(JSON.parse(raw)); } catch { await SecureStore.deleteItemAsync(MOOD_QUEUE_KEY); return []; } }
export async function enqueueMood(input: MoodEntryInput) { const queue = await readQueue(); if (!queue.some((item) => item.clientId === input.clientId)) queue.push(input); await SecureStore.setItemAsync(MOOD_QUEUE_KEY, JSON.stringify(queue.slice(-100))); }
export async function flushMoodQueue() { const queue = await readQueue(); const remaining: MoodEntryInput[] = []; for (const input of queue) { try { await api.saveMood(input); } catch { remaining.push(input); } } if (remaining.length) await SecureStore.setItemAsync(MOOD_QUEUE_KEY, JSON.stringify(remaining)); else await SecureStore.deleteItemAsync(MOOD_QUEUE_KEY); return remaining.length; }
