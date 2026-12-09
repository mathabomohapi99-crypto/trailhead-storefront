# Builds the app and searches the browser bundle (dist/client) for the PRIVATE token from .env. Never prints the token.
$line = Get-Content .env -ErrorAction Stop | Where-Object { $_ -match '^PRIVATE_STOREFRONT_API_TOKEN=' } | Select-Object -First 1
if (-not $line) { 'No PRIVATE_STOREFRONT_API_TOKEN in .env. Run: npx shopify hydrogen env pull'; exit 1 }
$token = ($line -split '=', 2)[1].Trim().Trim('"')
npm run build | Out-Null
$hits = Get-ChildItem dist\client -Recurse -File | Select-String -SimpleMatch $token -List | ForEach-Object { $_.Path }
if ($hits) { 'FOUND in the browser bundle:'; $hits } else { 'The private token is NOT in dist/client.' }