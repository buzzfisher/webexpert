[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
try {
    $wc = New-Object System.Net.WebClient
    $bytes = $wc.DownloadData('https://rybakov.expert/blog/smena-pokoleniy-dlya-biznesa')
    $text = (New-Object System.Text.UTF8Encoding($false)).GetString($bytes)
    $m = [regex]::Match($text, '\b(0[1-9]|[12][0-9]|3[01])\.(0[1-9]|1[0-2])\.(20[0-9]{2})\b')
    if ($m.Success) { Write-Output ('DATE: ' + $m.Value) } else { Write-Output 'DATE: not found' }
} catch {
    Write-Output ('ERR: ' + $_.Exception.Message)
}
