[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)] [string]$WebViewPackage
)
$ErrorActionPreference = 'Stop'
$version = '1.0.2903.40'
$hash = 'ef128016dd1e51c59178c827ed5b8aa3322c57afa8675d930f8109505542ad74'
$source = (Resolve-Path -LiteralPath $WebViewPackage).ProviderPath
if ((Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash -ne $hash) {
    throw "Expected official Microsoft.Web.WebView2 $version NuGet package"
}
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path -LiteralPath $compiler)) { throw "Missing .NET Framework x64 compiler" }
Add-Type -AssemblyName System.IO.Compression.FileSystem
Push-Location -LiteralPath $PSScriptRoot
try {
    $package = [IO.Compression.ZipFile]::OpenRead($source)
    try {
        foreach ($entryPath in @('lib/net462/Microsoft.Web.WebView2.Core.dll','runtimes/win-x64/native/WebView2Loader.dll')) {
            $entry = $package.GetEntry($entryPath)
            if (!$entry) { throw "Missing package entry $entryPath" }
            $file = Join-Path $PSScriptRoot $entry.Name
            [IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $file, $true)
            $signature = Get-AuthenticodeSignature -LiteralPath $file
            if ($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notlike '*Microsoft Corporation*') {
                throw "Invalid Microsoft signature on $file"
            }
        }
    } finally { $package.Dispose() }
    & $compiler /nologo /platform:x64 /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:Microsoft.Web.WebView2.Core.dll /out:previewHost.exe previewHost.cs
    if ($LASTEXITCODE -ne 0) { throw "C# build failed ($LASTEXITCODE)" }
    & $compiler /nologo /platform:x64 /define:ONLINE_QA /r:System.Windows.Forms.dll /r:System.Drawing.dll /r:Microsoft.Web.WebView2.Core.dll /out:qaHost.exe previewHost.cs
    if ($LASTEXITCODE -ne 0) { throw "Online host build failed ($LASTEXITCODE)" }
    Write-Output 'Built the offline and Online preview hosts for Windows x64'
} finally { Pop-Location }
