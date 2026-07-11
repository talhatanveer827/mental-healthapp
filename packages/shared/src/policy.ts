export const consentKinds = [
  'terms', 'privacy', 'aiLimitations', 'memory', 'analytics', 'notifications',
] as const;

export type ConsentKind = (typeof consentKinds)[number];

export const REQUIRED_CONSENTS: readonly ConsentKind[] = ['terms', 'privacy', 'aiLimitations'];
export const OPTIONAL_CONSENTS: readonly ConsentKind[] = ['memory', 'analytics', 'notifications'];

export function canCompleteOnboarding(consents: Partial<Record<ConsentKind, boolean>>) {
  return REQUIRED_CONSENTS.every((kind) => consents[kind] === true);
}

export function canStoreMemory(consents: Partial<Record<ConsentKind, boolean>>) {
  return consents.memory === true;
}
