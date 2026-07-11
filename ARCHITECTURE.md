# Architecture

The mobile client is an Expo Router application using strict TypeScript, TanStack Query for server state, Zustand for limited preferences, localization resources, and shared Zod contracts. Secrets belong in SecureStore; structured encrypted offline data will use SQLite. The current preference store contains no journal or conversation content.

The Fastify API is the only AI boundary. It performs authentication, authorization, deterministic checks, classifier routing, provider calls, output validation, persistence, rate limiting, and redacted logging. PostgreSQL/Prisma with AES-256-GCM application-level field encryption is the production system of record; the in-memory store is development/test-only. Chat uses a validated SSE protocol and the persisted complete response remains authoritative.

AWS production target: protected API edge/WAF, container runtime initially for reliable streaming, RDS PostgreSQL, S3, KMS, Secrets Manager, and CloudWatch. The final compute choice requires load testing.
