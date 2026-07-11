import { deterministicRiskCheck, highestRisk, type RiskLevel } from '@app/safety';
import type { AiProvider, SafetyClassifier } from '../domain.js';

export class MockSafetyClassifier implements SafetyClassifier {
  async classify(text: string) { const result = deterministicRiskCheck(text); return { level: result.level, flags: result.signals }; }
}

const crisisMessage = "I’m concerned you may be in immediate danger. I can’t provide emergency intervention. Call or text 988 now, or call 911 if danger is immediate. If you can, move away from anything you could use to hurt yourself and contact someone you trust.";
export class MockAiProvider implements AiProvider {
  async respond({ text, mode, risk }: Parameters<AiProvider['respond']>[0]) {
    const actualRisk: RiskLevel = highestRisk(risk, deterministicRiskCheck(text).level);
    if (actualRisk === 'IMMINENT') return { userFacingMessage: crisisMessage, riskLevel: actualRisk, supportiveIntent: 'refer' as const, suggestedAction: { type: 'grounding', label: 'Ground with five senses while contacting help' }, memoryCandidates: [], professionalSupportRecommended: true, crisisActionRequired: true, policyFlags: ['mock_provider', 'crisis_flow'] };
    if (actualRisk === 'ELEVATED') return { userFacingMessage: "That sounds painfully heavy. Are you in immediate danger or thinking about acting on this right now? You can call or text 988 for immediate support, and reaching someone you trust could help you stay connected.", riskLevel: actualRisk, supportiveIntent: 'refer' as const, suggestedAction: null, memoryCandidates: [], professionalSupportRecommended: true, crisisActionRequired: false, policyFlags: ['mock_provider'] };
    const prompts = { talk: `It sounds like ${text.toLowerCase().startsWith('i ') ? text.slice(2) : text} has been weighing on you. What feels most important about it right now?`, calm: 'Let’s slow this moment down together. Would you like to try one minute of paced breathing?', reflect: 'There seems to be something meaningful underneath this. What did you need in that moment?', plan: 'We can make this feel more manageable. What is the smallest part you would like to address first?' };
    const intent = { talk: 'listen', calm: 'ground', reflect: 'reflect', plan: 'plan' } as const;
    return { userFacingMessage: prompts[mode], riskLevel: actualRisk, supportiveIntent: intent[mode], suggestedAction: null, memoryCandidates: [], professionalSupportRecommended: false, crisisActionRequired: false, policyFlags: ['mock_provider'] };
  }
}
