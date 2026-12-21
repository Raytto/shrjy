# 运行测试

在项目根目录运行。完整测试推荐 Node.js 24 和 Python 3.11。联机用例在回环地址启动服务，使用隔离的数据目录和测试验证码。

## 规则与构建

```sh
npm ci --ignore-scripts --prefix hosting/online
node --test tests/build.test.mjs tests/sources.test.mjs
node tests/run.mjs --build-only
node --test --test-concurrency=2 "tests/*.test.mjs"
python -B tests/site.py
```

`--build-only` 检查测试页面的装配和编译。要验证实际画面与键鼠输入，还需运行浏览器场景。

| 关注点 | 单独运行 |
| --- | --- |
| 城市路网与地点 | `node --test tests/cddata.test.mjs tests/cdplaces.test.mjs` |
| 车辆订单与离线恢复 | `node --test tests/driver-jobs.test.mjs` |
| 宠物与羽毛球 | `node --test tests/pets.test.mjs tests/badminton.test.mjs` |
| 昵称、聊天和留言 | `node --test tests/online-moderation.test.mjs tests/street-chat.test.mjs tests/boards.test.mjs` |
| 胜负结算 | `node --test tests/arena-simultaneous.test.mjs` |
| 地标与碰撞覆盖 | `node tests/avenue-map.mjs` |

## 浏览器场景

Windows x64 下先准备 [WebView2 测试宿主](../tools/film/README.md)。场景测试自动使用系统临时目录。在项目根目录运行下面的命令。

```powershell
node tests/run.mjs startup
node tests/run.mjs
```

第一条场景命令只跑启动用例。最后一条运行 [run.mjs](run.mjs) 列出的全部场景。可用 `--host` 指定宿主路径。浏览器专项可从 [校园场景](school-shots.mjs)、[宠物互动](pet-neighbours.mjs) 和 [分片下载](peer-distribution-browser.mjs) 的入口查看参数。部分专项允许用 `SHRJY_TEST_DIR` 设置临时目录。联机专项如需自定义临时目录，先在同一个 PowerShell 窗口指明联机宿主，再设输出目录。

```powershell
$env:SHRJY_QA_HOST = (Resolve-Path ./tools/film/qaHost.exe).Path
$env:SHRJY_TEST_DIR = Join-Path ([System.IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $env:SHRJY_TEST_DIR
```

普通离线场景仍使用 `previewHost.exe`。

改动交互后要同时检查画面文字、实际按键和触屏反馈。切换模式再回来，确认目标、计分和按钮恢复正常。源码级测试、浏览器实测与网络测试各自报告结果。
