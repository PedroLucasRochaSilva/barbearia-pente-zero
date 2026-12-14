# Gera o APK de teste (debug): .\scripts\construir-apk.ps1
# Requer Java 21 e o Android SDK (por padrao em %LOCALAPPDATA%\Android\Sdk).
Set-Location (Join-Path $PSScriptRoot '..')
if (-not $env:JAVA_HOME) { $env:JAVA_HOME = 'C:\Program Files\Java\jdk-21' }
if (-not $env:ANDROID_HOME) { $env:ANDROID_HOME = Join-Path $env:LOCALAPPDATA 'Android\Sdk' }

npm run build
if ($LASTEXITCODE -ne 0) { throw 'O build do site falhou.' }
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'O cap sync falhou.' }

Push-Location android
try {
  .\gradlew.bat assembleDebug --console=plain
  if ($LASTEXITCODE -ne 0) { throw 'O Gradle falhou.' }
} finally {
  Pop-Location
}
Get-Item android\app\build\outputs\apk\debug\app-debug.apk | Select-Object FullName, Length
