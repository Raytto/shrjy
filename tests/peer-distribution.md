# 互助下载

## 玩家选择

网站版默认关闭。加载页左上角、设置页和手机设置都可以开启或关闭。首次访问带 `?share=ask` 的站点时可以先选「仅用服务器」或「允许互助」。普通地址不需要等待选择。已开始的 HTTP 下载不会因为中途打开互助而重新开始。

互助只传当前版本的公开游戏主脚本。直连会向对方显示网络地址，并使用上传流量。每页最多向一位玩家发送一份，压缩内容最多 12 MiB。切到后台、离开页面或关闭开关会断开连接。浏览器开启节省流量模式时不发起新的直连。不支持 WebRTC、原生压缩流或安全上下文时仍可从服务器下载。离线版不包含此通道。

## 下载与校验

1. 启动器先检查浏览器缓存和可用差量。命中后先整包校验，再执行脚本。按普通地址首次访问且未开启互助时，保持原来的整包请求。
2. 需要下载完整包且已开启互助时，通过同源 `/online/ws?package=1` 握手。仅匹配相同 SHA-256 的供方。服务器随登记和心跳采样响应时间，超过 1.5 秒的供方排在后面，同等条件优先同出口、再选延迟低的供方，最多三路。没有样本时立即选取，不阻塞下载。每路只转发一对经过校验的数据通道描述。无须账号，不占街区或战场名额。浏览器按当前正式域名使用固定第一方 STUN 地址，其余站点的包分发仅尝试本地直连。
3. 供方按未压缩内容切成 512 KiB 的片，压缩后按 16 KiB 发送。每路一次领取一片。先完成的连接先领下一片。坏片、断线、超时会关闭该路并退回任务。同一片最多尝试三路。下载端检查帧大小、压缩长度、解压上限和每片摘要。
4. 没有可用供方或没有任何已验证片时，走原来的整包下载。获得部分有效片时，只用 HTTP 补缺。每片命名为 `city-<该片摘要前16位>.js`，可由现有站点规则直接发送预压缩的 `.gz`。遇到 408、5xx、网络中断或摘要不符，仅重取受影响的片一次。若资源缺失、限流、超时或再次失败，回到整包下载。
5. 合并后的内容必须再次通过整包长度和 SHA-256 校验。未经验证的内容不会执行或写入互助缓存。服务器不登记玩家身份、游戏数据、SDP 或传输内容。信令的临时配对、连接来源及限流计数仅存在于进程内存。
6. 供方登记成功但尚未上传任何游戏内容就失联时，在最初的 20 分钟窗口内最多自动重登两次，首次等待 12 至 17 秒，第二次 24 至 29 秒。供方一旦开始传包，不会给另一位玩家重新发送。关闭互助、开启省流或切到后台，立即取消等待。

## 分包下载排查

在线服务每 60 秒向现有 systemd journal 输出一行 `package.minute` JSON。空闲窗口没有日志，服务正常退出时补记末段。日志时间为毫秒时间戳，`build` 取公开游戏包摘要前 16 位。查看近一小时的记录可在服务器执行以下只读命令。

```sh
journalctl -u shrjy-online.service --since '1 hour ago' --no-pager -o cat | grep '"event":"package.minute"'
```

若已安装 jq，可按游戏包合并活跃窗口，计算已报告的下载成功率、平均总耗时和已校验的互助字节数。

```sh
journalctl -u shrjy-online.service --since '1 hour ago' --no-pager -o cat |
  jq -R 'fromjson? | select(.event=="package.minute")' |
  jq -s 'group_by(.build)[] | (map(.reports)|add) as $n | select($n>0) |
    {build:.[0].build,reports:$n,okRatio:((map(.browser.ok // 0)|add)/$n),
     meanMs:((map(.browser.ms // 0)|add)/$n),peerBytes:(map(.browser.peerBytes // 0)|add)}'
```

| 环节 | 计数和判读 |
| --- | --- |
| 服务器信令 `signal` | `get` 为请求数，`none` 为无可用供方，`seed` 为供方登记，`paired` 为配对路数。查 `offer`、`answer` 和转发的 `host`、`srflx` 候选数量。若 `rejectedSignal`、`noRoute` 高，检查候选校验和第一方 STUN 可达性。另有 `otherBuild`、`rejectedUpgrade`、`rejectedFrame` 和按阶段统计的 `expired_*`。 |
| 供方响应 `signal` | `pongMs / pong` 为最近窗口内对服务器心跳的平均响应毫秒数。没有采样时不计算。它只反映到服务器的链路。观察 `stale` 失联和 `slowPair` 高延迟供方入选次数。实际传输分工仍由下载端按已验证片的完成速度调度。 |
| 浏览器握手 `browser` | `eligible` 为允许互助下载的启动次数，`host`、`srflx` 为下载端收集的候选数。实际打开的数据通道记 `handshake`，总用时记 `handshakeMs`。直连失败查 `directFail`、`noCandidate`、`rtcFail`、`signalLost`、`signalTimeout`、`lost`、`timeout`。收到应答仍可能建连失败。 |
| 分片 | `requested`、`retried`、`received` 分别为请求、跨路重试和已校验片数。看 `corrupt`、`invalid`、`cancelled` 及 `gaps` 缺片数。`repairRetry` 为强制重取片数，`repairOk` 和 `repairFail` 按整次补片任务计。 |
| 回源和启动 | `cacheOk/Fail`、`patchOk/Fail`、`peerOk/Fail`、`fullOk/Fail` 分别跟踪缓存、补丁、互助、整包。互助成功含补片后通过校验。`fallback` 表示转整包，`retry` 为整包重试。最终校验结果看 `ok`、`fail`，一次失败后可通过重试成功。 |
| 耗时与流量 | `ms` 为加载到校验终态累计毫秒数。`peerMs` 含补片与终验，`repairMs`、`patchMs`、`fullMs` 分阶段统计，不能重复相加。`compressedBytes` 为收到的互助压缩数据，`peerBytes` 为校验通过的解压数据。HTTP 的 `repairBytes`、`patchBytes`、`fullBytes` 为浏览器解码字节，含重试，不等于带宽账单。 |

信令在原 WebSocket 内统计。浏览器校验结束后最多发一次同源 `POST /online/status?package=1`，不带 Cookie 或来源页路径，来源仅保留站点域名，失败不阻塞游戏。仅接受当前包的固定整数计数，单次 1536 字节以内，最多 6 个并发读取、每个来源每分钟 24 次、全站每分钟 1200 份有效报告。原始地址仅用于内存限流。日志不含账号、地址、令牌、候选文本、SDP 或游戏内容。`reports` 为收到的有效样本数，`dropped` 为聚合器拒绝的报告数。没有记录的计数按零解读。页面提前关闭、网络中断或限流会造成缺报。按包和时间窗对照信令与终态，避免将两端数字解释为逐人匹配。

## 构建与回归

`build-hosted.mjs` 在整包和补丁之外生成分片。构建清单的 `packageParts` 记录按序文件名、长度、摘要和 gzip 信息。上线验收需覆盖各个分片，服务器上的文件总量与首次实际下载流量应分别统计。

```powershell
node --test tests/peer-distribution.test.mjs tests/build.test.mjs tests/sources.test.mjs tests/online-room.test.mjs tests/stun-ice.test.mjs
node tests/run.mjs --build-only
python -B tests/site.py
node tests/peer-distribution-package.mjs <站点目录> <构建清单路径>
node tests/peer-distribution-browser.mjs
```

浏览器测试使用项目提供的 qaHost.exe，路径由 `SHRJY_QA_HOST` 指定。每个场景只访问本机回环地址，独立用户目录，不接公网短信或 STUN。可通过 `SHRJY_PACKAGE` 指向已构建的站点，清单保存在同路径追加 `.json` 的文件中。对照 HTTP 请求、各端收发片号、最终执行的脚本摘要和页面错误。各场景 result.json 的 receipt 还须确认浏览器摘要响应 204、Origin 同源且请求不带 Cookie。回环结果只说明浏览器和协议链路可用，不能替代不同运营商与 NAT 环境的公网测试。

## 正式站匿名补片检查

设置 `SHRJY_QA_HOST` 和临时目录 `CWW_JOB_RUNTIME` 后，运行 `node tests/peer-distribution-live.mjs <站点目录> https://tfgta.com`。旧入口可将末参改为 `https://shrjy.pangruitao.com`。追加 `--check` 只校验脚本能否生成和编译。

检查使用新建浏览器配置启动正式站，核对版本、游戏包及互助加载器。在本页以两个隔离的 WebRTC 端点传输首片，在第二片开始时主动断开供方。测试单独转交握手消息，省去对公开玩家的配对和 STUN 访问。其余分片必须全部由正式站 HTTPS 逐片补齐，检查 gzip、每片摘要和整包 SHA-256。浏览器配置退出后清除。结果写入 `peer-live-*/result.json`。此检查与多浏览器回环测试、正式站匿名信令握手配合使用。
