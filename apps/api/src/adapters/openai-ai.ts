import { aiResponseJsonSchema, supportivePrompt } from '@app/ai-contracts';
import { aiResponseSchema, type AiResponse } from '@app/shared';
import type { AiProvider } from '../domain.js';

interface OpenAiResponse { output_text?: string; output?: Array<{ content?: Array<{ type?: string; text?: string }> }>; usage?: { input_tokens?: number; output_tokens?: number } }
export interface OpenAiProviderOptions { apiKey: string; model: string; timeoutMs?: number; fetchImpl?: typeof fetch }

export class OpenAiAiProvider implements AiProvider {
  private failures = 0; private circuitOpenedAt = 0;
  constructor(private readonly options: OpenAiProviderOptions) {
    if (!options.apiKey || !options.model) throw new Error('OpenAI API key and conversation model are required');
  }
  async respond(input: Parameters<AiProvider['respond']>[0]): Promise<AiResponse> {
    if (this.failures >= 3 && Date.now() - this.circuitOpenedAt < 30_000) throw new Error('AI provider temporarily unavailable');
    const history = input.history.slice(-12).map((message) => ({ role: message.role, content: message.content.slice(0, 4000) }));
    const payload = { model: this.options.model, store: false, instructions: `${supportivePrompt.text}\nCurrent internally routed risk: ${input.risk}. Conversation mode: ${input.mode}.`, input: [...history, { role: 'user', content: input.text }], max_output_tokens: 900, text: { format: { type: 'json_schema', name: 'supportive_response', strict: true, schema: aiResponseJsonSchema } } };
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), this.options.timeoutMs ?? 20_000);
      try {
        const response = await (this.options.fetchImpl ?? fetch)('https://api.openai.com/v1/responses', { method: 'POST', signal: controller.signal, headers: { authorization: `Bearer ${this.options.apiKey}`, 'content-type': 'application/json' }, body: JSON.stringify(payload) });
        if (!response.ok) { if (response.status < 500 && response.status !== 429) throw new Error(`OpenAI request rejected (${response.status})`); throw new Error('OpenAI provider unavailable'); }
        const data = await response.json() as OpenAiResponse; const output = data.output_text ?? data.output?.flatMap((item) => item.content ?? []).find((item) => item.type === 'output_text')?.text;
        if (!output) throw new Error('OpenAI returned no structured output');
        this.failures = 0; return aiResponseSchema.parse(JSON.parse(output));
      } catch (error) {
        this.failures += 1; if (this.failures >= 3) this.circuitOpenedAt = Date.now(); if (attempt === 1 || (error instanceof Error && error.message.includes('rejected'))) throw error;
      } finally { clearTimeout(timer); }
    }
    throw new Error('AI provider unavailable');
  }
}
