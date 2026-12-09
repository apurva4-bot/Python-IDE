# Starts pyDE locally on Windows: database, API server and web frontend,
# each in its own window, then opens the browser.
# Run via start-local.bat (double-click) or: powershell -ExecutionPolicy Bypass -File start-local.ps1

$root = $PSScriptRoot
$db = 'postgres://postgres:postgres@127.0.0.1:5433/pyde'

# 1. Local PostgreSQL (data kept in local-db\data)
Start-Process powershell -ArgumentList '-NoExit', '-Command', "`$Host.UI.RawUI.WindowTitle='pyDE database'; Set-Location '$root\local-db'; node start-db.mjs"
Start-Sleep -Seconds 6

# 2. Make sure tables exist, then start the API server on port 8080
Start-Process powershell -ArgumentList '-NoExit', '-Command', @"
`$Host.UI.RawUI.WindowTitle='pyDE API'
`$env:DATABASE_URL='$db'; `$env:PORT='8080'; `$env:NODE_ENV='development'
Set-Location '$root\lib\db'; npx drizzle-kit push --config ./drizzle.config.ts --force
Set-Location '$root\artifacts\api-server'; node build.mjs; node --enable-source-maps dist/index.mjs
"@

# 3. Web frontend on port 5173 (proxies /api to 8080)
Start-Process powershell -ArgumentList '-NoExit', '-Command', @"
`$Host.UI.RawUI.WindowTitle='pyDE web'
`$env:PORT='5173'; `$env:BASE_PATH='/'; `$env:API_PORT='8080'
Set-Location '$root\artifacts\pyde'; npx vite --config vite.config.ts --host 127.0.0.1
"@

Start-Sleep -Seconds 15
Start-Process 'http://127.0.0.1:5173/'
