# Threat Model

Key threats include IDOR, token theft, prompt injection, model data leakage, malicious content, insider access, dependency compromise, exported-data exposure, and inference from telemetry. Controls include per-resource ownership checks, short-lived/rotating tokens, strict schemas, provider isolation, redaction, rate limits, encryption, minimal telemetry, dependency/secret scanning, RBAC, and audited operations.

Before launch, complete STRIDE review, mobile storage inspection, API authorization matrix tests, jailbreak/root warning review, penetration test, key-rotation exercise, and abuse testing. Administrators receive no default access to conversations.
