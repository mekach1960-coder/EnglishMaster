# English Master - הסרה. מוחק את קבצי התוכנה וקיצורי הדרך.
# ההתקדמות בלימוד שמורה בכרום ולא נמחקת (התקנה מחדש תמשיך מאותה נקודה).
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
$Title = 'English Master - הסרה'
$Dest  = Split-Path -Parent $MyInvocation.MyCommand.Path
function Show-Msg([string]$t, [string]$b = 'OK', [string]$i = 'Information') {
  [string][System.Windows.Forms.MessageBox]::Show($t, $Title, $b, $i, 'Button1', 'RtlReading, RightAlign')
}

try {
  $r = Show-Msg ("להסיר את English Master מהמחשב?`n`n$Dest`n`n" +
                 "ההתקדמות בלימוד שמורה בכרום ולא תימחק.") 'YesNo' 'Question'
  if ($r -ne 'Yes') { exit 0 }
  Set-Location $env:TEMP

  # עצירת השרת המקומי אם הוא רץ מהתיקייה הזו
  Get-CimInstance Win32_Process -Filter "Name='node.exe' OR Name='python.exe'" |
    Where-Object { $_.CommandLine -and $_.CommandLine.Contains($Dest) } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 500

  foreach ($d in [Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs')) {
    $l = Join-Path $d 'English Master.lnk'
    if (Test-Path -LiteralPath $l) { Remove-Item -LiteralPath $l -Force }
  }
  $menu = Join-Path ([Environment]::GetFolderPath('Programs')) 'English Master'
  if (Test-Path -LiteralPath $menu) { Remove-Item -LiteralPath $menu -Recurse -Force }
  Remove-Item -Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\EnglishMaster' -Recurse -Force -ErrorAction SilentlyContinue
  Remove-Item -LiteralPath $Dest -Recurse -Force
  Show-Msg 'English Master הוסרה.' | Out-Null
}
catch {
  Show-Msg ("ההסרה לא הושלמה:`n`n" + $_.Exception.Message + "`n`nאפשר למחוק ידנית את התיקייה:`n$Dest") 'OK' 'Error' | Out-Null
}
