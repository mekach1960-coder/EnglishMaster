# Builds the single-file installer:  ..\NY-English-Master-Setup.exe  (in the app folder; not packed into itself, not in git)
# Run:  powershell -ExecutionPolicy Bypass -File build.ps1
# Packs every file of EnglishMaster (except this "installer" folder) into app.zip,
# then wraps app.zip + install.cmd + install.ps1 into a self-extracting exe with IExpress (built into Windows).
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem

$inst  = $PSScriptRoot
$app   = Split-Path -Parent $inst
$out   = Join-Path $app 'NY-English-Master-Setup.exe'
$stage = Join-Path $env:TEMP ('em-build-' + [guid]::NewGuid().ToString('N').Substring(0, 8))   # ASCII path for IExpress
New-Item -ItemType Directory -Path $stage | Out-Null

try {
  # ---- app.zip ----
  $zipPath = Join-Path $stage 'app.zip'
  $zs = [System.IO.File]::Open($zipPath, 'CreateNew')
  $za = New-Object System.IO.Compression.ZipArchive($zs, [System.IO.Compression.ZipArchiveMode]::Create, $false, [System.Text.Encoding]::UTF8)
  if (-not (Test-Path (Join-Path $app 'runtime\node.exe')) -or -not (Test-Path (Join-Path $app 'runtime\python\python.exe'))) {
    throw "runtime\ is missing. Build it first (see README: 'Building the installer')."
  }
  # not packed: the installer itself (and its output), git files, and this computer's private Chrome-profile setting
  $skip = @((Join-Path $app 'profile.txt'), (Join-Path $app '.gitignore'), (Join-Path $app '.gitattributes'), $out)
  $files = Get-ChildItem -LiteralPath $app -Recurse -File -Force |
           Where-Object { -not $_.FullName.StartsWith($inst + '\') -and -not $_.FullName.StartsWith((Join-Path $app '.git') + '\') -and
                          $_.FullName -notin $skip -and $_.FullName -notmatch '\\__pycache__\\' -and $_.Extension -ne '.lnk' -and $_.Name -notlike '*Setup.exe' }   # .lnk = this computer's shortcut; install.ps1 makes its own
  foreach ($f in $files) {
    $rel = $f.FullName.Substring($app.Length + 1).Replace('\', '/')
    # already-compressed files are stored as-is (faster, same size)
    $lvl = if ($f.Extension -in '.bin', '.gz', '.zip', '.mp3', '.png', '.ico') { 'NoCompression' } else { 'Optimal' }
    [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($za, $f.FullName, $rel, $lvl)
  }
  [void][System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($za, (Join-Path $inst 'uninstall.ps1'), 'uninstall.ps1', 'Optimal')
  $za.Dispose(); $zs.Dispose()
  Write-Output ("app.zip: {0} files, {1:N0} MB" -f ($files.Count + 1), ((Get-Item $zipPath).Length / 1MB))

  Copy-Item (Join-Path $inst 'install.cmd'), (Join-Path $inst 'install.ps1') $stage

  # ---- IExpress ----
  $exe = Join-Path $stage 'setup.exe'
  $sed = @"
[Version]
Class=IEXPRESS
SEDVersion=3
[Options]
PackagePurpose=InstallApp
ShowInstallProgramWindow=1
HideExtractAnimation=0
UseLongFileName=1
InsideCompressed=0
CAB_FixedSize=0
CAB_ResvCodeSigning=0
RebootMode=N
InstallPrompt=
DisplayLicense=
FinishMessage=
TargetName=$exe
FriendlyName=NY English Master Setup
AppLaunched=cmd.exe /c install.cmd
PostInstallCmd=<None>
AdminQuietInstCmd=
UserQuietInstCmd=
SourceFiles=SourceFiles
[Strings]
FILE0="app.zip"
FILE1="install.cmd"
FILE2="install.ps1"
[SourceFiles]
SourceFiles0=$stage\
[SourceFiles0]
%FILE0%=
%FILE1%=
%FILE2%=
"@
  $sedPath = Join-Path $stage 'setup.sed'
  [System.IO.File]::WriteAllText($sedPath, $sed, [System.Text.Encoding]::ASCII)
  $p = Start-Process -FilePath "$env:WINDIR\System32\iexpress.exe" -ArgumentList '/N', '/Q', $sedPath -Wait -PassThru -WindowStyle Hidden
  if (-not (Test-Path $exe)) { throw "IExpress failed (exit $($p.ExitCode))" }

  Move-Item -Force $exe $out
  Write-Output ("Built: {0}  ({1:N0} MB)" -f $out, ((Get-Item -LiteralPath $out).Length / 1MB))
}
finally {
  Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
}
