# Testing

Run `pnpm typecheck`, `pnpm test`, and `pnpm build`. Current tests cover consent policy, deterministic risk routing and false positives, unauthenticated API rejection, crisis escalation, and mood idempotency.

Required before release: Prisma integration tests with real PostgreSQL, encryption/rotation tests, auth isolation matrix, export/deletion jobs, offline sync conflicts, subscription webhooks, notification privacy, component accessibility tests, Maestro critical paths, performance profiles, and the full versioned adversarial AI dataset. Live-model evaluation runs only in a protected manual workflow without production user content.
