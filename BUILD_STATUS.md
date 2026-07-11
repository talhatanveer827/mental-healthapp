# Build Status

Last updated: 2026-07-11

## Current state

The workspace was inspected before modification and was completely empty. It was not a Git repository and contained no existing application, configuration, documentation, or hidden project instructions.

## Delivery status

| Area | Status | Evidence |
| --- | --- | --- |
| Repository inspection | Complete | Empty workspace confirmed on 2026-07-11 |
| Monorepo foundation | Implemented | pnpm lockfile installed; strict workspace type check passes |
| Shared contracts and safety | Implemented foundation | Versioned prompts/contracts and 6 consent/risk tests pass; live moderation/classifier remain pending |
| API vertical slice | Implemented foundation | Fastify build and 11 API/security tests pass; Prisma client and initial migration generated |
| Mobile vertical slice | Implemented foundation | Expo Android Hermes export succeeds (1,384 modules, 4.37 MB bundle) |
| Tests and CI | Partial | 17 tests pass; CI exists; mobile component/Maestro suites remain pending |
| Deployment configuration | Partial | Docker, EAS, and Terraform AWS data-plane baseline exist; edge/service/pipeline remain pending |
| External services | Not configured | No credentials supplied; mock adapters are used locally |

## Verified commands

- `corepack pnpm -r --if-present typecheck` — passed on 2026-07-11.
- `corepack pnpm -r --if-present test` — passed: 9 tests total; mobile currently has no component tests.
- `corepack pnpm -r --if-present build` — passed for shared libraries and API.
- `prisma generate` — passed against the PostgreSQL schema.
- Expo Android export with Hermes — passed and emitted `apps/mobile/dist-android`.

## Implemented scope

- Adult and separate required/optional consent onboarding with localization-backed copy.
- Five-tab Expo Router shell, accessible tokens, light/dark color support, Today mood check-in, chat modes, dedicated imminent-risk UI, privacy preferences, AI-history deletion, and account-deletion request.
- Shared Zod contracts for chat, AI output, memory candidates, mood input, consent rules, and risk levels.
- Fastify auth boundary, ownership checks, rate limits, redacted logs, mock AI/classifier providers, crisis registry, conversation persistence boundary, mood API, and privacy routes.
- Normalized Prisma models for the required v1 domains using opaque UUIDs and ownership relations.
- AES-256-GCM field encryption, a Prisma repository, and an initial PostgreSQL migration.
- Validated SSE chat streaming with Stop UI and a Responses API adapter using strict structured output and provider storage disabled.
- Journal CRUD, actual mood progress, secure offline mood queuing, explicit memory consent and deletion, and export requests.

## Known gaps before production use

- Prisma persistence has not yet been exercised against a running PostgreSQL container; deletion/export workers and key rotation jobs remain.
- Streaming works, but provider-native cancellation, conversation management, output moderation, and full offline synchronization remain.
- The Responses API adapter has mock contract coverage but no credentialed live test; a live classifier, moderation, cost telemetry, Cognito, RevenueCat, Sentry, and notifications remain.
- Journal CRUD and mood trends work; exercises, routines, goals, additional metrics, encrypted SQLite journal drafts, and subscription UI remain.
- Mobile component, accessibility automation, Maestro, PostgreSQL integration, adversarial AI, load, and device performance tests remain.
- Terraform has an encrypted AWS data-plane baseline; WAF/edge, ECS service, pipeline, alarms, admin operations, remote resource updates, and store-console workflows remain.

## Implementation order

1. Establish the pnpm/Turborepo workspace, strict TypeScript configuration, environment validation, design tokens, shared schemas, and safety package.
2. Build the Fastify API with Prisma/PostgreSQL, local authentication boundary, user isolation, deterministic and provider-based safety layers, an AI provider abstraction, and streaming conversation persistence.
3. Build the Expo Router application with onboarding, five-tab navigation, Today and mood check-in, Talk and crisis states, explicit memory consent, offline-aware local persistence, and privacy/deletion controls.
4. Add automated tests, CI, Docker local development, EAS profiles, AWS-ready infrastructure baseline, and operational/product documentation.
5. Install dependencies and verify formatting, linting, type checking, tests, and builds available without external credentials.

## Assumptions and centralized decisions

- `APP_NAME` remains a replaceable environment-backed display-name placeholder.
- Bundle/package identifier defaults to `com.visionxixlabs.appname`.
- United States, English, and adults 18+ are the v1 launch constraints.
- Local development uses mock authentication and AI adapters; production adapters require separately supplied credentials and review.
- Memory, analytics, notifications, voice, and live AI are opt-in or feature-flagged. Memory defaults off.
- Crisis resources, deletion, export, privacy controls, and basic grounding are never entitlement-gated.
- The approved non-medical positioning is centralized in localization content and shared policy configuration.

## Unresolved non-blocking decisions

- Final product name and visual trademark clearance.
- Production identity, AI, email, analytics, notifications, storage, and RevenueCat vendors/credentials.
- Licensed clinical review and approval of exercises, prompts, safety cases, and crisis copy.
- Legal review of Terms, Privacy Policy, state privacy obligations, and any HIPAA-related applicability.
- Final AWS workload choice (container versus Lambda) after load and streaming measurements.

## Truthfulness policy

Items are marked complete only after their implementation exists and relevant local verification succeeds. Credential-dependent and store-console workflows remain explicitly unverified until performed in the applicable external environment.
