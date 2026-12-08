<#
  Daily backup of one Supabase project, for Windows Task Scheduler (see register-backup-task.ps1).

  1. JSON of every table + a mirror of the media bucket  (scripts/backup-db.ts)
  2. A full pg_dump through the Supabase CLI: schema (functions, policies, triggers), data and roles,
     so the database can be rebuilt, not only read
  3. Deletes dated backup folders older than -KeepDays

  Settings come from an env file that is never committed (default: .env.ops-backup):
    NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
    SUPABASE_SECRET_KEY=sb_secret_...
    SUPABASE_DB_URL=postgresql://postgres.<ref>:<db-password>@aws-0-<region>.pooler.supabase.com:5432/postgres
    BACKUP_DIR=D:\Backups\the-day

  The dump step needs Docker Desktop running (the CLI runs pg_dump in a container that matches the
  server version); without it, or without SUPABASE_DB_URL, the JSON backup still runs.

  Backups hold guests' names and wishes: keep BACKUP_DIR off the repository and shared drives.
  Run by hand:  powershell -ExecutionPolicy Bypass -File scripts\backup-daily.ps1
#>
param(
  [string]$EnvFile = ".env.ops-backup",
  [int]$KeepDays = 30
)

$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

if (-not (Test-Path $EnvFile)) { throw "Missing $EnvFile in $repo (see the comment at the top of this script)." }
$cfg = @{}
foreach ($line in Get-Content $EnvFile) {
  if ($line -match '^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$') { $cfg[$Matches[1]] = $Matches[2].Trim('"') }
}
foreach ($k in "NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SECRET_KEY") {
  if (-not $cfg[$k]) { throw "$k is not set in $EnvFile" }
}

$backupDir = if ($cfg["BACKUP_DIR"]) { $cfg["BACKUP_DIR"] } else { Join-Path $HOME "the-day-backups" }
$ref = ([Uri]$cfg["NEXT_PUBLIC_SUPABASE_URL"]).Host.Split(".")[0]
$root = Join-Path $backupDir $ref
New-Item -ItemType Directory -Force -Path $root | Out-Null
$log = Join-Path $root "backup.log"
function Write-Log([string]$msg) { "$(Get-Date -Format s)  $msg" | Tee-Object -FilePath $log -Append }

Write-Log "Backup of $ref starting"

# 1. JSON + media (the same script as `pnpm backup:production`, with this env file).
$env:BACKUP_DIR = $backupDir
& pnpm exec tsx "--env-file=$EnvFile" scripts/backup-db.ts 2>&1 | ForEach-Object { Write-Log "$_" }
if ($LASTEXITCODE -ne 0) { Write-Log "JSON backup FAILED (exit $LASTEXITCODE)" ; $failed = $true }

# 2. pg_dump: roles, schema and data, each its own file, in a dated dump-... folder.
$dbUrl = $cfg["SUPABASE_DB_URL"]
if ($dbUrl) {
  $dumpDir = Join-Path $root ("dump-" + (Get-Date -Format "yyyy-MM-dd-HH-mm"))
  New-Item -ItemType Directory -Force -Path $dumpDir | Out-Null
  $parts = @(
    @{ File = "roles.sql";  Args = @("--role-only") },
    @{ File = "schema.sql"; Args = @() },
    @{ File = "data.sql";   Args = @("--data-only", "--use-copy") }
  )
  foreach ($p in $parts) {
    & pnpm exec supabase db dump "--remote=$dbUrl" @($p.Args) -f (Join-Path $dumpDir $p.File) 2>&1 | ForEach-Object { Write-Log "$_" }
    if ($LASTEXITCODE -ne 0) { Write-Log "pg_dump $($p.File) FAILED (exit $LASTEXITCODE)"; $failed = $true }
  }
} else {
  Write-Log "SUPABASE_DB_URL not set: skipped pg_dump (JSON backup only)"
}

# 3. Prune dated folders (JSON "yyyy-MM-dd-HH-mm" and "dump-...") older than KeepDays. The media mirror stays.
$cutoff = (Get-Date).AddDays(-$KeepDays)
Get-ChildItem $root -Directory | Where-Object { $_.Name -match '^(dump-)?\d{4}-\d{2}-\d{2}' -and $_.CreationTime -lt $cutoff } | ForEach-Object {
  Remove-Item $_.FullName -Recurse -Force
  Write-Log "Pruned $($_.Name)"
}

if ($failed) { Write-Log "Backup finished WITH ERRORS"; exit 1 }
Write-Log "Backup finished OK"
