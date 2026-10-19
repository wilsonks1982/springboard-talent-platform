output "resource_group_name" {
  value = azurerm_resource_group.springboard.name
}

output "static_web_app_hostname" {
  value = azurerm_static_web_app.frontend.default_host_name
}