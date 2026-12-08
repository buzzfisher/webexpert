[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
try {
    $r = Invoke-WebRequest -Uri 'https://rybakov.expert/files/012/381/108/12381108/original/diagnostic_models_content.html' -UseBasicParsing
    [System.IO.File]::WriteAllText('C:\Users\buzz\Documents\rybakov-site\seo\diag-content.html', $r.Content, [System.Text.Encoding]::UTF8)
    Write-Output ('OK ' + $r.Content.Length)
} catch {
    Write-Output ('ERR: ' + $_.Exception.Message)
}
