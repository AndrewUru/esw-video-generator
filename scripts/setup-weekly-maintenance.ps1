param(
  [string]$TaskName = "ESW Video Generator Weekly Maintenance",
  [ValidateSet("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday")]
  [string]$Day = "Monday",
  [string]$Time = "09:00"
)

$ErrorActionPreference = "Stop"

$projectDir = Resolve-Path (Join-Path $PSScriptRoot "..")
$npm = (Get-Command npm.cmd -ErrorAction Stop).Source

$action = New-ScheduledTaskAction `
  -Execute $npm `
  -Argument "run maintenance:weekly" `
  -WorkingDirectory $projectDir

$trigger = New-ScheduledTaskTrigger `
  -Weekly `
  -DaysOfWeek $Day `
  -At ([datetime]::ParseExact($Time, "HH:mm", $null))

$settings = New-ScheduledTaskSettingsSet `
  -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries `
  -StartWhenAvailable

Register-ScheduledTask `
  -TaskName $TaskName `
  -Action $action `
  -Trigger $trigger `
  -Settings $settings `
  -Description "Runs npm run maintenance:weekly for ESW Video Generator." `
  -Force | Out-Null

Write-Host "Scheduled task installed: $TaskName"
Write-Host "Schedule: every $Day at $Time"
Write-Host "Project: $projectDir"

