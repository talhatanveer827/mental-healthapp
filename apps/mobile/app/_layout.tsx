import '../src/i18n';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
const client = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 30_000 }, mutations: { retry: 1 } } });
export default function RootLayout() { return <GestureHandlerRootView style={{ flex: 1 }}><QueryClientProvider client={client}><StatusBar style="auto" /><Stack screenOptions={{ headerShown: false }} /></QueryClientProvider></GestureHandlerRootView>; }
