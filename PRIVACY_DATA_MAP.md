# Privacy Data Map

Chat, journals, profile names, goals, coping plans, contacts, and free-text notes are highly sensitive and require application-level encryption plus encrypted storage. Authentication tokens use platform secure storage. Operational audit records use hashed resource references. Analytics uses an allowlist and never contains raw text, mood notes, account/payment identifiers, or AI prompts.

The Prisma schema records ownership and retention intent. Production work remains for a KMS envelope-encryption adapter, key rotation, retention jobs, export packaging, deletion execution, backup validation, and vendor data-processing review.
