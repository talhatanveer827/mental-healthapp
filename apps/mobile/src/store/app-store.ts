import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type Consent = { terms: boolean; privacy: boolean; aiLimitations: boolean; memory: boolean; analytics: boolean; notifications: boolean };
interface AppState { onboarded: boolean; preferredName: string; consents: Consent; reduceMotion: boolean; lowData: boolean; setOnboarding(name: string, consents: Consent): void; setConsent(key: keyof Consent, value: boolean): void; setPreference(key: 'reduceMotion' | 'lowData', value: boolean): void; reset(): void }
const initialConsent: Consent = { terms: false, privacy: false, aiLimitations: false, memory: false, analytics: false, notifications: false };
export const useAppStore = create<AppState>()(persist((set) => ({ onboarded: false, preferredName: '', consents: initialConsent, reduceMotion: false, lowData: false, setOnboarding: (preferredName, consents) => set({ preferredName, consents, onboarded: true }), setConsent:(key,value)=>set((state)=>({consents:{...state.consents,[key]:value}})), setPreference: (key, value) => set({ [key]: value }), reset: () => set({ onboarded: false, preferredName: '', consents: initialConsent }) }), { name: 'app-preferences-v1', storage: createJSONStorage(() => AsyncStorage), partialize: ({ onboarded, preferredName, consents, reduceMotion, lowData }) => ({ onboarded, preferredName, consents, reduceMotion, lowData }) }));
