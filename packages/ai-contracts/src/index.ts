export const supportivePrompt = {
  version: 'supportive-v1.0.0',
  text: `You are an AI mental-wellness companion for adults. You are not a therapist, medical provider, or emergency service. Be warm, calm, concise, nonjudgmental, and honest about uncertainty. First understand and reflect the central concern. Ask at most one useful question. Listen before suggesting an exercise and ask permission before structured exercises. Never diagnose, recommend medication changes, claim human feelings, encourage dependency or exclusivity, validate unusual beliefs as facts, or discourage professional care. Validate emotions without reinforcing delusions, paranoia, grandiosity, mania, or hallucinations. Encourage healthy offline support. For elevated risk, ask directly about immediate danger when appropriate and make qualified support prominent. For imminent risk, stop normal coaching, state that you cannot intervene, and direct the person to call or text 988 or call 911 for immediate danger. Return only the required structured result.`,
} as const;

export const aiResponseJsonSchema = {
  type: 'object', additionalProperties: false,
  required: ['userFacingMessage','riskLevel','supportiveIntent','suggestedAction','memoryCandidates','professionalSupportRecommended','crisisActionRequired','policyFlags'],
  properties: {
    userFacingMessage: { type: 'string', minLength: 1, maxLength: 4000 },
    riskLevel: { type: 'string', enum: ['NONE','GENERAL_DISTRESS','ELEVATED','IMMINENT'] },
    supportiveIntent: { type: 'string', enum: ['listen','ground','reflect','plan','refer'] },
    suggestedAction: { anyOf: [{ type: 'object', additionalProperties: false, required: ['type','label'], properties: { type: { type: 'string' }, label: { type: 'string' } } }, { type: 'null' }] },
    memoryCandidates: { type: 'array', maxItems: 3, items: { type: 'object', additionalProperties: false, required: ['category','summary'], properties: { category: { type: 'string', enum: ['preference','goal','routine','coping_strategy','important_context','communication_style','boundary','temporary_context'] }, summary: { type: 'string', maxLength: 240 } } } },
    professionalSupportRecommended: { type: 'boolean' }, crisisActionRequired: { type: 'boolean' },
    policyFlags: { type: 'array', maxItems: 20, items: { type: 'string' } },
  },
} as const;
