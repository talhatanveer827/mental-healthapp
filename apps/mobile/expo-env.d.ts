/// <reference types="expo/types" />

declare namespace NodeJS {
  interface ProcessEnv {
    readonly EXPO_PUBLIC_API_URL?: string;
    readonly EXPO_PUBLIC_USE_MOCK_AUTH?: string;
    readonly EXPO_PUBLIC_ENABLE_VOICE?: string;
    readonly EXPO_PUBLIC_ENABLE_LIVE_AI?: string;
  }
}

declare const process: { env: NodeJS.ProcessEnv };
