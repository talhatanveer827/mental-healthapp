variable "app_name" { type = string default = "app-name" }
variable "environment" { type = string validation { condition = contains(["development","preview","production"], var.environment) error_message = "Use development, preview, or production." } }
variable "aws_region" { type = string default = "us-west-2" }
variable "vpc_id" { type = string }
variable "private_subnet_ids" { type = list(string) }
variable "api_security_group_ids" { type = list(string) description = "Security groups attached to the private API workload." }
