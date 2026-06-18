param(
  [string]$TaskName = "ESW Video Generator Weekly Maintenance"
)

$ErrorActionPreference = "Stop"

Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false

Write-Host "Scheduled task removed: $TaskName"

