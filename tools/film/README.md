# 《守护软件园》游戏实录

## 骑龙加载画面

用独立目录和下面的离屏宿主，执行 `node cover.cjs ../守护软件园.html mounted ./previewHost.exe`。它读取构建出的单文件游戏，在独立副本里摆好骑手和巨龙。背景保留四只体型较小的首领。检查骑手、龙头和 WebGL 后生成 `mounted.png`，分辨率 2560 × 1440。预览与正式封面分别由这张原始渲染一次缩小编码。

```powershell
ffmpeg -i mounted.png -vf "scale=1920:1080:flags=lanczos,format=yuv420p" -c:v libwebp -compression_level 6 -quality 77 loading.webp
ffmpeg -i mounted.png -vf "scale=256:144:flags=lanczos,format=yuv420p" -c:v libwebp -compression_level 6 -quality 45 loading-min.webp
```

## 短版预告与原实录

1.4.2 预告按 1920 × 1080、30 帧每秒采集，共 29 段、3420 帧、114 秒。开头仅有渐隐片名，其余文字来自游戏内场景和界面。两个 720p 版本共用同一文件序列和同一条 48 kHz AAC 音轨，分别以约 1274 和 3380 kbps 两遍编码，直接用原采集帧制作 1080p 版。此版各段的帧序列、镜头脚本和混音校验清单保存在本次制作目录，未打入游戏。

以下流程对应早期长版。画面由游戏内场景渲染。横屏和竖屏使用独立视口和字幕布局，每版各 38 个片段、9,564 帧、30 fps，时长 5 分 18.8 秒。镜头 37 是移到第 7 和第 8 镜之间的地铁段，顺序以 `order.json` 为准。

## 准备

在 Windows x64 的独立工作目录复制本目录的源码，并准备同版本构建出的单文件游戏 HTML。每次大版本重录使用空工作目录，保留至少 10 GB 可用空间。需要 Node.js 20 或以上、Python 3.11 或以上、带 libx264 的 FFmpeg 和 ffprobe、.NET Framework 4.x 编译器、WebView2 Runtime。无需手动控制鼠标或打开桌面浏览器。

从 [NuGet](https://www.nuget.org/packages/Microsoft.Web.WebView2/1.0.2903.40) 取得 Microsoft.Web.WebView2 1.0.2903.40 的 nupkg 包，运行构建脚本。脚本检查包的 SHA-256 和两个微软动态库的签名，并在工作目录内编译 `previewHost.exe`。SDK、运行文件、录像素材、临时浏览器配置不随源码分发。

```powershell
.\build-host.ps1 -WebViewPackage ..\Microsoft.Web.WebView2.1.0.2903.40.nupkg
node film.cjs vertical p ..\index.html
node film.cjs horizontal w ..\index.html
node vertical.cjs info
```

这里的 `..\index.html` 应指向实际构建出的独立游戏文件。生成的两个 HTML 只用于离屏渲染，不可替换发布版。程序会为拍摄初始化关卡进度、角色、时间、装备和机位，随后按固定步长推进游戏并保存实际画面和音效事件。两次录制因随机粒子、浏览器绘制节拍及游戏版本差异，个别画面或事件可能不同。

## 录制与剪辑

```powershell
$shots = (0..37) -join ','
node vertical.cjs A $shots 24
node horizontal.cjs B $shots 24
node vertical.cjs check
node horizontal.cjs check
python -X utf8 cut.py pw all --join --threads 7
```

第二个参数可以改成以逗号分隔的镜号列表。A、B 是临时渲染配置代号。同一目录中录制任务使用不同代号且不同时写同一镜头。第三个参数是每帧拍摄前的等候时间，单位为毫秒。断点恢复时命令相同且源码版本与帧摘要相符的镜头会跳过。台球和街机等小游戏界面可能连续显示同一帧。普通运动画面若出现重复帧，请提高拍摄等候时间复查。需要有意重录时，先确认已备份旧片段，再在对应镜号和等候时间后附加 `force`。

每一镜的 `p9_NN.ok` 或 `w9_NN.ok` 保留帧摘要、录制来源、事件数和时长。对应 `-events.json` 提供音效事件。剪辑按 `chapters.json` 分组执行二次编码，检查片段的帧数和摘要，拼接并验证视频能完整解码、每帧时间戳连续。产出 `portrait.mp4` 和 `landscape.mp4` 两条静音画面，以及章节信息 `p-meta.txt` 和 `w-meta.txt`。按项目配乐脚本生成同长音轨后再封装。

可用 `node contact.cjs sample p9 6 144 256 18,19,20` 生成抽帧联系表。字幕分别位于 `reelLook9.js` 和 `wideLook.js`，导演机位位于 `reelAction9.js`、`stageSet.js` 和各专项拍摄脚本。改动镜头后使用新的构建名称生成独立拍摄副本，并重录受影响镜头。

## 加载背景

建立横屏拍摄副本后，可以在游戏引擎内单独摆拍一帧。使用天府大道南向北的实景坐标，摆放骑手、龙、怪兽和车辆，调整建筑模块的倾角和破碎位置，并用游戏里的粒子与体素表现火光。相机渲染不含 HUD、标题或加载条。

```powershell
node banner.cjs horizontal.html loading 2,4,9,14,18 1920 1080
```

机位编号为 0 至 18。编号 2 展开双翼并对准右侧云端塔，4 向左俯冲，9 喷火迎击巨兽，14 保留更多左侧空间，18 为新巨龙在天府大道上空喷火的加载图机位。输出为同一目录中的 `loading_2.png` 等图像。重新拍摄请更换前缀。宽高应保持 16∶9，机位参数在 `banner.js` 的 `places` 数组里。


## 使用已有样片更新

保留已验证样片的原始 MP4、分镜回执、音效事件、分镜原始帧和章节文件，在样片工作目录内调用以下命令。需要完整样片记录才能增量制作，只有游戏源码时按上方的全量录制步骤操作。

```powershell
python -B -X utf8 ..\tools\film\revise.py inspect ..\index.html
python -B -X utf8 ..\tools\film\revise.py produce ..\index.html --out release
```

`inspect` 只读取现有分镜、帧时间和摘要，`produce` 在新目录里补录 1、2、9、10、15、16、18、25、27、32、33、35、36。3、4、6 和 20 至 23 只重新绘制片中左上角的小标识。未改动的镜头直接复用原视频中的关键帧区间，不再编码。两个视口分别生成独立的视频轨和事件回执，音乐脚本取新目录里的事件。新旧游戏版本的菜单和 HUD 结构有差别，脚本适配带有新版背包和首领直接掉落机制的游戏版本。

第三人称行走和战斗镜头使用游戏本身的人物、装备和视角开关。骑龙段落在第 180 帧转入专门编排的天府大道场景。车辆、怪兽和倒塌楼体使用引擎中已有的物件。每次录制使用游戏内模拟，车流和粒子可能随渲染环境略有区别。

空中支援镜头使用游戏内的视角开关切换到外部视角，保留载具与首领同时入镜。编号 33 第 94、212 帧切到飞行过程的转向和返场两个时间点。
