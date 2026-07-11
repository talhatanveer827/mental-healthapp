# Infrastructure baseline

This Terraform provisions encrypted KMS, S3, Secrets Manager, CloudWatch, ECR/ECS, and private Aurora PostgreSQL foundations. It intentionally requires an existing reviewed VPC, private subnets, remote encrypted Terraform state, and API security groups. It does not yet create the public edge, WAF, load balancer, ECS task/service, alarms, budgets, backup-vault policy, or deployment pipeline; those must be added and reviewed before production deployment. Never place secret values in Terraform variables or state when a secret can be populated out of band.
