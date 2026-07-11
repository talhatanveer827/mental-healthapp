# APP_NAME

An Expo/React Native and Fastify mental-wellness application for U.S. adults. The repository is a pnpm/Turborepo monorepo. The product is not medical care and does not replace a licensed professional.

## Local development

Prerequisites: Node 22+, pnpm 10+, Docker Desktop, and Android Studio for a local Android emulator.

1. Copy `.env.example` to `.env` and keep the mock providers enabled.
2. Run `pnpm install`.
3. Run `docker compose up postgres -d`, then `pnpm --filter @app/api db:generate` and `pnpm --filter @app/api db:migrate`.
4. Run `pnpm --filter @app/api dev`.
5. In another terminal run `pnpm --filter @app/mobile android`.

The Android emulator reaches the API through `http://10.0.2.2:3000`. EAS profiles in `apps/mobile/eas.json` support iOS development, preview, production signing, and submission from Windows after an Expo project and Apple credentials are configured.

Mock AI is intentional and clearly flagged. Live AI, Cognito, RevenueCat, notifications, Sentry, and AWS require credentials and production adapters before release.
