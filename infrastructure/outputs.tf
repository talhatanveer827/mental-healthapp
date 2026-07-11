output "kms_key_arn" { value = aws_kms_key.application.arn }
output "private_bucket" { value = aws_s3_bucket.private.id }
output "api_repository_url" { value = aws_ecr_repository.api.repository_url }
output "database_endpoint" { value = aws_rds_cluster.database.endpoint sensitive = true }
output "api_secret_arn" { value = aws_secretsmanager_secret.api.arn }
