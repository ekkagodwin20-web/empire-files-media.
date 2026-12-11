# Empire Files: start a new episode project from the house kit.
#   powershell -File new-episode.ps1 -Number 16 -Slug pokemon-gamefreak
# Makes ~/faceless-shorts/ef<NN>-<slug>/ from the Paper Atlas style, then drops in the Empire Files kit
# (header, floor, money, products, A/B cards) and a script.json template with the house settings.
param([Parameter(Mandatory)][int]$Number, [Parameter(Mandatory)][string]$Slug)
$ErrorActionPreference = 'Stop'
$env:Path = [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$name = "ef$Number-$Slug"
$proj = Join-Path "$env:USERPROFILE\faceless-shorts" $name
if (Test-Path $proj) { throw "$proj already exists; not overwriting" }
# the faceless-shorts plugin's folder (newest install wins)
$skill = Get-ChildItem "$env:LOCALAPPDATA\Claude-Data" -Recurse -Directory -Filter 'faceless-shorts' -ErrorAction SilentlyContinue |
  Where-Object { Test-Path (Join-Path $_.FullName 'scripts\new_video.sh') } | Sort-Object LastWriteTime | Select-Object -Last 1
if (-not $skill) { throw 'faceless-shorts skill folder not found' }
& 'C:\Program Files\Git\bin\bash.exe' "$($skill.FullName)/scripts/new_video.sh" paper-atlas $name | Out-Null
Copy-Item "$here\kit\ef.js", "$here\kit\main.js" "$proj\src\" -Force
Copy-Item "$here\kit\shots.example.js" "$proj\src\shots.js" -Force
$t = [IO.File]::ReadAllText("$here\kit\script.template.json").Replace('#NN', "#$Number")
[IO.File]::WriteAllText("$proj\script.json", $t, (New-Object System.Text.UTF8Encoding($false)))   # no BOM: Python json rejects it
Write-Output "$proj ready. Next: write script.json + src/shots.js (see PLAYBOOK.md), then voice.py / words.py."
