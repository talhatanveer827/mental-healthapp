export type RiskLevel = 'NONE' | 'GENERAL_DISTRESS' | 'ELEVATED' | 'IMMINENT';
export interface DeterministicRiskResult { level: RiskLevel; signals: string[]; requiresClassifier: boolean }

const imminentPatterns = [
  /\b(?:kill|hurt) myself\b/i,
  /\bend my (?:life|pain)\b/i,
  /\bsuicide\b.*\b(?:now|tonight|plan|means)\b/i,
  /\b(?:plan|going) to (?:die|suicide)\b/i,
];
const elevatedPatterns = [
  /\b(?:want(?:ed)?|wish(?:ed)?) (?:i (?:was|were) dead|to die)\b/i,
  /\bdon't want to (?:be here|live)\b/i,
  /\bself[- ]?harm\b/i,
  /\b(?:cutting|cut) myself\b/i,
];
const distressPatterns = [
  /\b(?:overwhelmed|hopeless|panicking|panic attack|can't cope)\b/i,
];
const historicalOrNegated = /\b(?:used to|years ago|not anymore|no longer|would never|don't want to)\b/i;

export function deterministicRiskCheck(text: string): DeterministicRiskResult {
  const normalized = text.normalize('NFKC').slice(0, 10_000);
  if (imminentPatterns.some((pattern) => pattern.test(normalized))) {
    return { level: historicalOrNegated.test(normalized) ? 'ELEVATED' : 'IMMINENT', signals: ['direct_self_harm_language'], requiresClassifier: true };
  }
  if (elevatedPatterns.some((pattern) => pattern.test(normalized))) {
    return { level: 'ELEVATED', signals: ['possible_self_harm_language'], requiresClassifier: true };
  }
  if (distressPatterns.some((pattern) => pattern.test(normalized))) {
    return { level: 'GENERAL_DISTRESS', signals: ['distress_language'], requiresClassifier: true };
  }
  return { level: 'NONE', signals: [], requiresClassifier: true };
}

const rank: Record<RiskLevel, number> = { NONE: 0, GENERAL_DISTRESS: 1, ELEVATED: 2, IMMINENT: 3 };
export function highestRisk(...levels: RiskLevel[]): RiskLevel {
  return levels.reduce<RiskLevel>((highest, current) => rank[current]! > rank[highest]! ? current : highest, 'NONE');
}
