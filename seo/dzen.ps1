[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
try {
    $wc = New-Object System.Net.WebClient
    $bytes = $wc.DownloadData('https://rybakov.expert/blog/metodika-diagnostiki-zdorovya-kompanii-po-soblyudeniyu-printsipov-organizatsionnogo-dizayna')
    $text = (New-Object System.Text.UTF8Encoding($false)).GetString($bytes)
    $m = [regex]::Match($text, 'href="([^"]*dzen[^"]*)"')
    if ($m.Success) { Write-Output ('DZEN: ' + $m.Groups[1].Value) } else { Write-Output 'DZEN: not found' }
} catch {
    Write-Output ('ERR: ' + $_.Exception.Message)
}
