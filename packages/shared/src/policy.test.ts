import { describe, expect, it } from 'vitest';
import { canCompleteOnboarding, canStoreMemory } from './policy.js';

describe('consent policy', () => {
  it('requires each mandatory consent separately', () => {
    expect(canCompleteOnboarding({ terms: true, privacy: true })).toBe(false);
    expect(canCompleteOnboarding({ terms: true, privacy: true, aiLimitations: true })).toBe(true);
  });
  it('keeps memory opt-in', () => {
    expect(canStoreMemory({})).toBe(false);
    expect(canStoreMemory({ memory: true })).toBe(true);
  });
});
