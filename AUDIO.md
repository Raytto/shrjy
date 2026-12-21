# 《守护软件园》现场音效

游戏内的 11 段短音已经截取、分层、变速、调节包络并混合。单声道文件内嵌在 `src/audioBank.js`，解码之前使用原程序音效。木材、玻璃、金属和石材各有独立碰撞声。车辆还包含车门、车壳撞击和剐蹭，场景另有碎片、楼体、爆炸、科幻发射和牌声。发声位置与距离由场景给出。

## 录音与授权来源

本次取用标记为 CC0 的音效。以下链接便于核对来源和再次混音。

- Kenney 的 [Impact Sounds](https://kenney.nl/assets/impact-sounds) 与 [Sci-Fi Sounds](https://kenney.nl/assets/sci-fi-sounds) 提供敲击、金属、木料、玻璃、碎石和低频效果。采样索引见 [Open Game SFX Index](https://github.com/Mcamento8/open-game-sfx-index/blob/34bbe8b525b5ceff3804915ea745532af11f6055/SOURCES.md)。
- 车体、低频与玻璃层取自 [PauliusI 车辆撞击](https://sample.cloud/sounds/ast_01M8Z768P5ESX9HKH37JJVMQYM)、[冲击音](https://sample.cloud/sounds/ast_01M9B3V4H8F3FVN5CV7BK7WZEZ) 和 [玻璃碎裂](https://sample.cloud/sounds/ast_01M8Z69H55F92AEHW68VPR10R9)。
- 木料折裂与尾音采用 Freesound 的 [Glitchedtones 322413](https://freesound.org/people/Glitchedtones/sounds/322413/)、[OMogadime 766760](https://freesound.org/people/OMogadime/sounds/766760/) 以及 [JonasTisell 442262](https://freesound.org/people/JonasTisell/sounds/442262/)。

## 回归要点

对同一速度的树、车、灯杆和石墩分别听首响与残响。多物体同帧破坏需要限流，小碎片不盖住主撞击。关音量、暂停、打开牌局再退出须逐个验证。离线波形校验与浏览器实际试听分开记录。

## 混音与验证

沿用以上 11 段 CC0 采样。车辆撞树、路灯、混凝土隔离带时叠加短促的车壳闷响，撞车按接近速度混入车壳撕裂和玻璃声。金属保留高频脆响，石料首响后快速压低高频。爆炸和楼体垮塌在解码时柔化尾段，混入延后 107、207 毫秒的两次反射。场景采样总线滤除过低频率，避免过早触发主压缩。爆点、车体和落点使用相机朝向定位。距离造成的传播延迟上限 96 毫秒。

采样声部总量上限 18。已有 8 声时不再追加落地小碎块，已有 14 声时为主撞击、垮塌、爆炸和独立的牌桌及网球玩法留出位置。主撞击还会短暂压低碎块声。暂停、静音和离桌时，正在播放或延后排队的相应采样会淡出并结束。音频解码完成前保留对应材质的程序音效。末级压缩器之后保留 0.75 以内的线性区，支持 WaveShaper 的浏览器对更大的峰值平滑限幅到 0.96 以内。

运行 `node tests/audio.mjs <previewHost.exe 路径> --listen`。省略 `--listen` 可只验数据。测试临时目录含 `measures.json`，可选的 `.s16le` 为 48 kHz 双声道有符号小端 PCM。实时 AudioContext 用分析器验证出声，逐事件波形由同一游戏混音图在 WebView2 的 OfflineAudioContext 下渲染。首响时间自游戏触发事件至任一声道绝对幅值超过 0.002，包含动态压缩器预读，不含显示器、声卡和扬声器延迟。
