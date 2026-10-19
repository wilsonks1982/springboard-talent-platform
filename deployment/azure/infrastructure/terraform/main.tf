resource "azurerm_resource_group" "springboard" {
  name     = var.resource_group_name
  location = var.location

  tags = {
    project     = "springboard"
    environment = "development"
    managed_by  = "terraform"
  }
}

resource "azurerm_static_web_app" "frontend" {
  name                = var.static_web_app_name
  resource_group_name = azurerm_resource_group.springboard.name
  location            = "eastasia"

  tags = {
    project     = "springboard"
    environment = "development"
    managed_by  = "terraform"
  }
}