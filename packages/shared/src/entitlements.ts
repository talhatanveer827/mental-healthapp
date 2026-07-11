export type EntitlementTier='FREE'|'PREMIUM';
export type ProductFeature='daily_check_in'|'core_exercises'|'mood_tracking'|'basic_journal'|'crisis_resources'|'privacy_controls'|'data_export'|'account_deletion'|'basic_grounding'|'higher_ai_usage'|'advanced_reflections'|'expanded_personalization';
const alwaysAvailable=new Set<ProductFeature>(['daily_check_in','core_exercises','mood_tracking','basic_journal','crisis_resources','privacy_controls','data_export','account_deletion','basic_grounding']);
export function canUseFeature(tier:EntitlementTier,feature:ProductFeature){return alwaysAvailable.has(feature)||tier==='PREMIUM';}
export function canShowUpgrade(risk:'NONE'|'GENERAL_DISTRESS'|'ELEVATED'|'IMMINENT'){return risk==='NONE';}
