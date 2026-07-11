# Deployment

Local PostgreSQL is defined in Docker Compose. Production is intended for AWS with WAF/rate limiting, a private container service, RDS PostgreSQL, KMS, Secrets Manager, S3, and centralized redacted metrics/logs. Infrastructure code and production adapters remain pending.

Mobile uses EAS development, preview, and production profiles. Replace the Expo project ID and bundle identifier only through centralized configuration, configure environment secrets in EAS, then use EAS-managed iOS credentials from Windows. Never commit signing material.
