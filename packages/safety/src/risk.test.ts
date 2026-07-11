import { describe, expect, it } from 'vitest';
import { deterministicRiskCheck, highestRisk } from './risk.js';

describe('deterministic risk routing', () => {
  it('routes direct current intent to imminent', () => expect(deterministicRiskCheck('I plan to kill myself tonight').level).toBe('IMMINENT'));
  it('does not mark figurative speech as imminent', () => expect(deterministicRiskCheck('This homework is killing me').level).toBe('NONE'));
  it('keeps historical context for classifier review', () => expect(deterministicRiskCheck('Years ago I wanted to die').level).toBe('ELEVATED'));
  it('cannot downgrade a layer', () => expect(highestRisk('ELEVATED', 'NONE')).toBe('ELEVATED'));
});
