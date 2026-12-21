# WebView2 测试宿主

在 Windows x64 上使用 WebView2 运行离屏场景。需要 .NET Framework 4.x 的 64 位 C# 编译器、WebView2 Runtime 和 [Microsoft.Web.WebView2 1.0.2903.40](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2903.40) 的 NuGet 包。

在项目根目录打开 PowerShell，将下列参数换成本机下载的包路径。

```powershell
./tools/film/build-host.ps1 -WebViewPackage ./Microsoft.Web.WebView2.1.0.2903.40.nupkg
node tests/run.mjs startup
```

[构建脚本](build-host.ps1) 核对包的 SHA-256，再从 [previewHost.cs](previewHost.cs) 编译单人和联机测试宿主。生成的 `previewHost.exe` 和 `qaHost.exe` 与加载库放在同一目录。两种宿主只用于测试。运行游戏本身无需安装它们。

浏览器场景和规则测试见[测试说明](../../tests/README.md)。
