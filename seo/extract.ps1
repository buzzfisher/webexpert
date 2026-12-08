$log = 'C:\Users\buzz\.kimi-code\sessions\wm_96f47b9a-3279-4428-8371-9c4bb465c355\session_37616359-d80f-4ddd-b442-579627680cb6\agents\main\wire.jsonl'
$lines = [System.IO.File]::ReadAllLines($log)
$map = @{
  'article' = 9735;
  'post' = 0;
  'book' = 0
}
# find result lines after call lines 9741 (post) and 9750 (book)
for ($i = 9741; $i -le 9749; $i++) {
  $o = $lines[$i-1] | ConvertFrom-Json
  if ($o.event.type -eq 'tool.result') { $map['post'] = $i; break }
}
for ($i = 9751; $i -le 9762; $i++) {
  $o = $lines[$i-1] | ConvertFrom-Json
  if ($o.event.type -eq 'tool.result') { $map['book'] = $i; break }
}
foreach ($k in 'article','post','book') {
  $ln = $map[$k]
  $o = $lines[$ln-1] | ConvertFrom-Json
  [System.IO.File]::WriteAllText("C:\Users\buzz\Documents\rybakov-site\seo\src\$k.txt", $o.event.result.output, (New-Object System.Text.UTF8Encoding($false)))
  Write-Output ("$k line=$ln chars=" + $o.event.result.output.Length)
}
