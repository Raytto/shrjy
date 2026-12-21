# 自建网站

在项目根目录运行 `node build-hosted.mjs dist/site`。只将 `web/` 暴露给浏览器。把 `service/`、玩家数据库、审核配置、短信参数和签名文件留在网站根目录之外。

- `service/visits.py` 使用 Python 3.11、SQLite 与可写的 `STATE_DIRECTORY`。首次启动会创建本机签名材料。页面的反馈和版本通知依赖这个入口。
- 进入 `service/online` 运行 `npm ci --ignore-scripts`。用独立的状态目录运行 Node.js 24。短信适配器使用环境变量前缀 `SHRJY_SMS_`，需设置 ENABLED、ROLE_NAME、SIGN_NAME、TEMPLATE_CODE 和 SCHEME_NAME。只有登录服务需要运营方自己的短信配置。
- HTTPS 站点、反向代理、WebSocket、服务的来源白名单、封面地址和 WebRTC 发现端点须匹配。替换域名时同步更新 `hosting/shrjy.nginx.in`、`hosting/online/server.mjs`、`hosting/visits.py`、`hosting/peer-wire.js`、`hosting/peer-distribution.js`、`hosting/online/ice-policy.mjs` 和构建脚本。服务只监听回环，代理应覆盖来源地址字段。配置模板中的路径、证书位置和服务用户要按实际环境设置。
- 昵称、聊天和木牌共用服务端审核。示例规则可通过 `SHRJY_CHAT_POLICY` 指向站点外的 UTF-8 JSON，使用 `sensitive`、`abuse` 字符串数组追加本地规则。自建站需自行配置审核和短信供应商，并根据实际用途告知玩家数据处理范围，见[数据说明](../PRIVACY.md)。
- 需要差量时，在构建输出路径后追加旧版主脚本文件路径。保留旧指纹资源直到旧页面完成升级。先验证静态文件、新旧缓存、服务与数据库备份，再切换入口。[互助下载](../tests/peer-distribution.md)使用独立的自愿开关。
