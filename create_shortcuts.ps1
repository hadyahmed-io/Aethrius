$targetDesktops = @('C:\Users\top\OneDrive\Desktop', 'C:\Users\top\Desktop') | Where-Object { Test-Path $_ }

$wshShell = New-Object -ComObject WScript.Shell
$projectDir = 'c:\Users\top\OneDrive\Desktop\Ai Story telling'
$icoPath = Join-Path $projectDir 'aetherius.ico'
$vbsPath = Join-Path $projectDir 'launch-silent.vbs'
$batPath = Join-Path $projectDir 'launch-aetherius.bat'

foreach ($desk in $targetDesktops) {
    # 1. Primary Game / App Launcher Shortcut (.lnk)
    $shortcutPath = Join-Path $desk 'Aetherius - AI Storytelling.lnk'
    $shortcut = $wshShell.CreateShortcut($shortcutPath)
    $shortcut.TargetPath = 'wscript.exe'
    $shortcut.Arguments = "`"$vbsPath`""
    $shortcut.WorkingDirectory = $projectDir
    $shortcut.IconLocation = "$icoPath, 0"
    $shortcut.Description = 'Aetherius - The Infinite Living Archive (Port 3002)'
    $shortcut.Save()

    # 2. Direct Web URL Shortcut (.url)
    $urlPath = Join-Path $desk 'Aetherius Web (Port 3002).url'
    $urlContent = @"
[InternetShortcut]
URL=http://localhost:3002/
IconFile=$icoPath
IconIndex=0
"@
    [System.IO.File]::WriteAllText($urlPath, $urlContent)

    Write-Host "Created shortcuts successfully in $desk"
}
