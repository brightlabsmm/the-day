<#
  Registers (or updates) a Windows scheduled task that runs scripts\backup-daily.ps1 every day.

    powershell -ExecutionPolicy Bypass -File scripts\register-backup-task.ps1            # 02:00 daily
    powershell -ExecutionPolicy Bypass -File scripts\register-backup-task.ps1 -At 23:30

  The task runs as the current user, only when they are signed in (no stored password), and catches
  up after a missed run (StartWhenAvailable). Remove it with:
    Unregister-ScheduledTask -TaskName "The Day daily backup" -Confirm:$false
#>
param(
  [string]$At = "02:00",
  [string]$EnvFile = ".env.ops-backup",
  [string]$TaskName = "The Day daily backup"
)

$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
$script = Join-Path $PSScriptRoot "backup-daily.ps1"
if (-not (Test-Path (Join-Path $repo $EnvFile))) { throw "Create $EnvFile in $repo first (see scripts\backup-daily.ps1)." }

$action = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$script`" -EnvFile `"$EnvFile`"" -WorkingDirectory $repo
$trigger = New-ScheduledTaskTrigger -Daily -At $At
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 2) -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings `
  -Description "Backs up The Day's Supabase project (JSON, media, pg_dump) into BACKUP_DIR." -Force | Out-Null
Write-Output "Registered '$TaskName' daily at $At. Run it now with: Start-ScheduledTask -TaskName '$TaskName'"
