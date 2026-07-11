import { describe, expect, it, vi } from 'vitest';
import { OpenAiAiProvider } from '../src/adapters/openai-ai.js';

describe('OpenAI Responses adapter', () => {
  it('uses provider storage off and validates structured output', async () => { const result = { userFacingMessage:'That sounds difficult. What feels most important right now?',riskLevel:'NONE',supportiveIntent:'listen',suggestedAction:null,memoryCandidates:[],professionalSupportRecommended:false,crisisActionRequired:false,policyFlags:[] }; const fetchImpl = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => { const body = JSON.parse(String(init?.body)); expect(body.store).toBe(false); expect(body.text.format).toMatchObject({type:'json_schema',strict:true}); return new Response(JSON.stringify({output:[{content:[{type:'output_text',text:JSON.stringify(result)}]}]}),{status:200,headers:{'content-type':'application/json'}}); }) as typeof fetch; const provider = new OpenAiAiProvider({apiKey:'test-key',model:'configured-model',fetchImpl}); await expect(provider.respond({text:'A hard day',mode:'talk',risk:'NONE',history:[]})).resolves.toEqual(result); });
});
