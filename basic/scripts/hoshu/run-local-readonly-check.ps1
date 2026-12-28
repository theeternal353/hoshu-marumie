$ErrorActionPreference = "Stop"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
$webappEnv = Join-Path $repo "webapp/.env.local"
$adminEnv = Join-Path $repo "admin/.env.local"

function Read-EnvValue([string]$Path, [string]$Name) {
  $prefix = "$Name="
  foreach ($line in Get-Content -LiteralPath $Path) {
    if ($line.StartsWith($prefix)) { return $line.Substring($prefix.Length).Trim().Trim('"').Trim("'") }
  }
  throw "Required local environment variable $Name is missing."
}

$dbUrl = Read-EnvValue $webappEnv "DATABASE_URL"
$url = [System.UriBuilder]::new($dbUrl)
if ($url.Host -notin @("localhost", "127.0.0.1", "::1")) { throw "Refusing to create a role for a non-local database host." }
$rolePassword = [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(36)).TrimEnd("=").Replace("+", "-").Replace("/", "_")
$url.UserName = "marumie_webapp_ro"
$url.Password = $rolePassword
$readonlyUrl = $url.Uri.AbsoluteUri

$oldWslenv = $env:WSLENV
$oldRolePassword = $env:MARUMIE_WEBAPP_RO_PASSWORD
$oldDatabaseUrl = $env:DATABASE_URL
$oldDirectUrl = $env:DIRECT_URL
$oldReadonlyUrl = $env:WEBAPP_READONLY_DATABASE_URL
$oldSupabaseUrl = $env:SUPABASE_URL
$oldAnonKey = $env:SUPABASE_ANON_KEY
$oldBaseUrl = $env:MARUMIE_BASE_URL
$webProcess = $null

try {
  $env:MARUMIE_WEBAPP_RO_PASSWORD = $rolePassword
  $env:WSLENV = (($oldWslenv -split ":") + "MARUMIE_WEBAPP_RO_PASSWORD/u" | Where-Object { $_ } | Select-Object -Unique) -join ":"
  $sqlPath = (Resolve-Path (Join-Path $PSScriptRoot "create-readonly-role.sql")).Path.Replace("C:\", "/mnt/c/").Replace("\", "/")
  $roleExists = (& wsl.exe -d Ubuntu -- docker exec supabase_db_marumie psql -At -U postgres -d postgres -c "SELECT 1 FROM pg_roles WHERE rolname = 'marumie_webapp_ro'").Trim() -eq "1"
  if ($roleExists) { $sqlPath = (Resolve-Path (Join-Path $PSScriptRoot "rotate-readonly-role-password.sql")).Path.Replace("C:\", "/mnt/c/").Replace("\", "/") }
  $wslCommand = "docker exec -i -e MARUMIE_WEBAPP_RO_PASSWORD supabase_db_marumie psql -v ON_ERROR_STOP=1 -U postgres -d postgres < $sqlPath"
  & wsl.exe -d Ubuntu -- bash -lc $wslCommand
  if ($LASTEXITCODE -ne 0) { throw "Local read-only database role setup failed." }

  $env:WEBAPP_READONLY_DATABASE_URL = $readonlyUrl
  $env:DATABASE_URL = $readonlyUrl
  $env:DIRECT_URL = $readonlyUrl
  $env:SUPABASE_URL = Read-EnvValue $adminEnv "SUPABASE_URL"
  $env:SUPABASE_ANON_KEY = Read-EnvValue $adminEnv "SUPABASE_ANON_KEY"
  node --experimental-strip-types (Join-Path $repo "scripts/hoshu/check-db-security.ts")
  if ($LASTEXITCODE -ne 0) { throw "Local database security checks failed." }

  $env:MARUMIE_BASE_URL = "http://127.0.0.1:3199"
  $webProcess = Start-Process -FilePath "node" -ArgumentList "node_modules/next/dist/bin/next start -p 3199" -WorkingDirectory (Join-Path $repo "webapp") -WindowStyle Hidden -PassThru
  $ready = $false
  for ($attempt = 0; $attempt -lt 60; $attempt++) {
    try {
      $response = Invoke-WebRequest -Uri $env:MARUMIE_BASE_URL -TimeoutSec 2 -UseBasicParsing
      if ($response.StatusCode -eq 200) { $ready = $true; break }
    } catch {}
    Start-Sleep -Milliseconds 500
  }
  if (-not $ready) { throw "Read-only webapp did not become ready on the local test port." }
  node (Join-Path $repo "scripts/hoshu/verify-public-pages.mjs")
  if ($LASTEXITCODE -ne 0) { throw "Public page acceptance checks failed." }
} finally {
  if ($webProcess -and -not $webProcess.HasExited) { Stop-Process -Id $webProcess.Id -Force }
  foreach ($name in @("MARUMIE_WEBAPP_RO_PASSWORD", "DATABASE_URL", "DIRECT_URL", "WEBAPP_READONLY_DATABASE_URL", "SUPABASE_URL", "SUPABASE_ANON_KEY", "MARUMIE_BASE_URL")) {
    Remove-Item "Env:$name" -ErrorAction SilentlyContinue
  }
  if ($null -ne $oldWslenv) { $env:WSLENV = $oldWslenv } else { Remove-Item Env:WSLENV -ErrorAction SilentlyContinue }
  if ($null -ne $oldRolePassword) { $env:MARUMIE_WEBAPP_RO_PASSWORD = $oldRolePassword }
  if ($null -ne $oldDatabaseUrl) { $env:DATABASE_URL = $oldDatabaseUrl }
  if ($null -ne $oldDirectUrl) { $env:DIRECT_URL = $oldDirectUrl }
  if ($null -ne $oldReadonlyUrl) { $env:WEBAPP_READONLY_DATABASE_URL = $oldReadonlyUrl }
  if ($null -ne $oldSupabaseUrl) { $env:SUPABASE_URL = $oldSupabaseUrl }
  if ($null -ne $oldAnonKey) { $env:SUPABASE_ANON_KEY = $oldAnonKey }
  if ($null -ne $oldBaseUrl) { $env:MARUMIE_BASE_URL = $oldBaseUrl }
  $rolePassword = $null
  $readonlyUrl = $null
}
