variable "subscription_id" {
  description = "Azure subscription ID for Springboard development."
  type        = string
}

variable "resource_group_name" {
  description = "Development resource group."
  type        = string
  default     = "rg-springboard-dev"
}

variable "location" {
  description = "Azure region for the resource group."
  type        = string
  default     = "centralindia"
}

variable "static_web_app_name" {
  description = "Globally unique name for the Static Web App."
  type        = string
  default     = "swa-springboard-dev"
}