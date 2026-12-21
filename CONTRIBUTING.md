# 开发与测试

在 Node.js 24 下运行 `node build.mjs`。浏览器直接打开 `dist/守护软件园.html` 即可体验离线版。联机相关测试需先运行 `npm ci --prefix hosting/online --ignore-scripts`。Node.js 的 SQLite 接口需要 22.13 或更新版本。

## 改动前

先看 [开发指南](DEVELOPMENT.md) 和 [测试目录](tests/README.md)。地图与结构破坏、客户端输入、服务端校验通常各有入口。不要修改已发布的物品、地图或存档编号。编辑器保存时请保留文件换行格式，资源和补丁按内容寻址。

## 提交前

- `node --test tests/build.test.mjs tests/sources.test.mjs` 校验源码组织及打包结果。
- `node tests/run.mjs --build-only` 验证测试页可编译。实际场景另用 Windows WebView2 [离屏宿主](tools/film/README.md) 运行。
- `node --test --test-concurrency=2 "tests/*.test.mjs"` 运行规则回归。用 Python 3.11 运行 `python -B tests/site.py` 验证临时站点。
- 地标边界变动时运行 `node tests/avenue-map.mjs`，确认客户端碰撞区域与在线服务一致。
- 联机行为在 127.0.0.1 和测试短信中验证。请使用独立数据目录，勿提交密钥、账号数据、设备标识、录制缓存或构建产物。
