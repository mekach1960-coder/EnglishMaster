# ============================================================
#  NY English Master - התקנה
#  מעתיק את התוכנה, יוצר קיצורי דרך ורושם אותה ב"אפליקציות" של Windows.
#  ההתקדמות בלימוד שמורה בכרום (לא בתיקייה) ולכן התקנה מחדש לא מוחקת אותה.
# ============================================================
param([string]$Dest = '', [switch]$Silent, [switch]$NoShortcuts)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing, System.IO.Compression.FileSystem
$AppName = 'NY English Master'          # השם המוצג. התיקיות הפנימיות נשארות 'English Master' — שם נשמרת ההתקדמות
$Title = "$AppName - התקנה"
$here  = Split-Path -Parent $MyInvocation.MyCommand.Path
$zip   = Join-Path $here 'app.zip'
if (-not $Dest) { $Dest = Join-Path $env:LOCALAPPDATA 'Programs\English Master' }

function Show-Msg([string]$text, [string]$buttons = 'OK', [string]$icon = 'Information') {
  if ($Silent) { Write-Host $text; if ($buttons -eq 'OK') { return 'OK' } else { return 'Yes' } }
  return [string][System.Windows.Forms.MessageBox]::Show($text, $Title, $buttons, $icon, 'Button1', 'RtlReading, RightAlign')
}

function Find-Exe($cands, [string]$cmd) {
  foreach ($c in $cands) { if ($c -and (Test-Path -LiteralPath $c)) { return $c } }
  if ($cmd) { $g = Get-Command $cmd -ErrorAction SilentlyContinue | Select-Object -First 1; if ($g) { return $g.Source } }
  return $null
}

try {
  if (-not (Test-Path -LiteralPath $zip)) { throw "קובץ התוכנה (app.zip) חסר ליד קובץ ההתקנה." }

  $browser = Find-Exe @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
                        "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
                        "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe",
                        "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
                        "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") $null
  $ollama = Find-Exe @("$env:LOCALAPPDATA\Programs\Ollama\ollama.exe", "$env:ProgramFiles\Ollama\ollama.exe") 'ollama'

  # ---------- אישור ----------
  $r = Show-Msg ("התוכנה $AppName תותקן בתיקייה:`n$Dest`n`n" +
                 "ייווצר קיצור דרך בשולחן העבודה ובתפריט התחל.`n" +
                 "אם התוכנה כבר מותקנת — היא תתעדכן, וההתקדמות בלימוד תישמר.`n`nלהמשיך?") 'YesNo' 'Question'
  if ($r -ne 'Yes') { exit 0 }

  # ---------- חלון התקדמות ----------
  $form = $null; $label = $null
  if (-not $Silent) {
    $form = New-Object System.Windows.Forms.Form
    $form.Text = $Title; $form.Width = 460; $form.Height = 140
    $form.StartPosition = 'CenterScreen'; $form.FormBorderStyle = 'FixedDialog'
    $form.ControlBox = $false; $form.RightToLeft = 'Yes'; $form.TopMost = $true
    $label = New-Object System.Windows.Forms.Label
    $label.Dock = 'Fill'; $label.TextAlign = 'MiddleCenter'
    $label.Font = New-Object System.Drawing.Font('Segoe UI', 11)
    $label.Text = 'מתקין... רגע אחד'
    $form.Controls.Add($label); $form.Show(); [System.Windows.Forms.Application]::DoEvents()
  }

  # ---------- העתקת הקבצים (חילוץ עם דריסה — עדכון של התקנה קיימת) ----------
  New-Item -ItemType Directory -Force -Path $Dest | Out-Null
  $destFull = [System.IO.Path]::GetFullPath($Dest).TrimEnd('\') + '\'
  $archive = [System.IO.Compression.ZipFile]::OpenRead($zip)
  try {
    $total = $archive.Entries.Count; $n = 0
    foreach ($e in $archive.Entries) {
      $n++
      $target = [System.IO.Path]::GetFullPath((Join-Path $Dest $e.FullName))
      if (-not $target.StartsWith($destFull, [System.StringComparison]::OrdinalIgnoreCase)) { continue }
      if ($e.FullName.EndsWith('/')) { New-Item -ItemType Directory -Force -Path $target | Out-Null; continue }
      New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
      [System.IO.Compression.ZipFileExtensions]::ExtractToFile($e, $target, $true)
      if ($label -and ($n % 50 -eq 0 -or $e.Length -gt 20MB)) {
        $label.Text = "מתקין...  {0}%" -f [int](100 * $n / $total)
        [System.Windows.Forms.Application]::DoEvents()
      }
    }
  } finally { $archive.Dispose() }

  # ---------- קיצורי דרך ----------
  $sh = New-Object -ComObject WScript.Shell
  function New-Link([string]$path, [string]$target = '', [string]$icon = '') {
    $l = $sh.CreateShortcut($path)
    if ($target) {
      $l.TargetPath = $target
    } else {
      $l.TargetPath = Join-Path $env:WINDIR 'System32\wscript.exe'
      $l.Arguments  = '"' + (Join-Path $Dest 'English Master.vbs') + '"'
      $l.Description = "$AppName - לימוד אנגלית"
    }
    $l.WorkingDirectory = $Dest
    if ($icon) { $l.IconLocation = $icon } elseif (-not $target) { $l.IconLocation = (Join-Path $Dest 'app.ico') + ',0' }
    $l.Save()
  }
  # השם הקודם של הקיצורים (עד גרסה 1.1) — מוחקים כדי שלא יהיו שניים
  $old = @((Join-Path $Dest 'English Master.lnk'))
  if (-not $NoShortcuts) { $old += (Join-Path ([Environment]::GetFolderPath('Desktop')) 'English Master.lnk'), (Join-Path ([Environment]::GetFolderPath('Programs')) 'English Master') }
  foreach ($o in $old) { if (Test-Path -LiteralPath $o) { Remove-Item -LiteralPath $o -Recurse -Force -ErrorAction SilentlyContinue } }
  New-Link (Join-Path $Dest "$AppName.lnk")      # הקיצור שבתוך התיקייה מצביע למקום החדש

  $guide = Join-Path $Dest 'מדריך.html'
  if (-not $NoShortcuts) {
    New-Link (Join-Path ([Environment]::GetFolderPath('Desktop')) "$AppName.lnk")
    $menu = Join-Path ([Environment]::GetFolderPath('Programs')) $AppName
    New-Item -ItemType Directory -Force -Path $menu | Out-Null
    New-Link (Join-Path $menu "$AppName.lnk")
    New-Link (Join-Path $menu 'מדריך התקנה ושימוש.lnk') $guide
    New-Link (Join-Path $menu 'הורדת מודל לשיחה.lnk') (Join-Path $Dest 'הורדת מודל לשיחה.cmd') "$env:WINDIR\System32\imageres.dll,184"

    # רישום ב"אפליקציות" (למשתמש הנוכחי בלבד) — משם אפשר להסיר
    $key = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\EnglishMaster'
    New-Item -Force -Path $key | Out-Null
    $kb = [int]((Get-ChildItem -Recurse -File -LiteralPath $Dest | Measure-Object Length -Sum).Sum / 1KB)
    $un = 'powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + (Join-Path $Dest 'uninstall.ps1') + '"'
    $vals = @{ DisplayName = $AppName; DisplayIcon = (Join-Path $Dest 'app.ico'); InstallLocation = $Dest;
               UninstallString = $un; Publisher = $AppName; DisplayVersion = '1.3' }
    foreach ($k in $vals.Keys) { Set-ItemProperty -Path $key -Name $k -Value $vals[$k] }
    Set-ItemProperty -Path $key -Name EstimatedSize -Value $kb -Type DWord
    Set-ItemProperty -Path $key -Name NoModify -Value 1 -Type DWord
    Set-ItemProperty -Path $key -Name NoRepair -Value 1 -Type DWord
  }

  if ($form) { $form.Close(); $form.Dispose() }

  # ---------- סיום ----------
  $extra = ''
  if (-not $browser) { $extra += "`n`nשים לב: לא נמצא Chrome או Edge. מומלץ להתקין Google Chrome." }
  if (-not $ollama)  { $extra += "`n`nכל התוכנה מוכנה לשימוש. רק לשיחה הקולית עם AI צריך הכנה חד-פעמית (התקנת Ollama) — ההוראות במדריך." }
  $r = Show-Msg ("ההתקנה הסתיימה בהצלחה.$extra`n`n" +
                 "המדריך המלא נמצא בתפריט התחל ← $AppName.`n`nלפתוח את התוכנה ואת המדריך עכשיו?") 'YesNo' 'Information'
  if ($r -eq 'Yes' -and -not $Silent) {
    Start-Process -FilePath (Join-Path $env:WINDIR 'System32\wscript.exe') -ArgumentList ('"' + (Join-Path $Dest 'English Master.vbs') + '"') -WorkingDirectory $Dest
    Start-Process -FilePath $guide
  }
  exit 0
}
catch {
  if ($form) { $form.Close() }
  Show-Msg ("ההתקנה נכשלה:`n`n" + $_.Exception.Message) 'OK' 'Error' | Out-Null
  exit 1
}
