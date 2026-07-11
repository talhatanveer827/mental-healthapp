# AI Behavior

Prompt configuration is versioned outside UI code. The assistant listens, reflects naturally, asks at most one useful question, requests permission before an exercise, and stays concise by default. It does not diagnose, advise medication changes, claim feelings or consciousness, use dependency language, validate unusual beliefs as facts, or discourage professional help.

Machine output validates against `aiResponseSchema`. The Responses API adapter uses environment-selected models, `store: false`, strict Structured Outputs, bounded history, timeout, retry, and a circuit breaker. It has a mocked HTTP contract test but no credentialed live test. Local development remains on the deterministic mock provider.
