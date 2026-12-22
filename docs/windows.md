# 守护软件园 · Windows 单人版

## 从 D4 出发

在 64 位 Windows 上将整个压缩包解压到同一文件夹，双击「守护软件园.exe」。保留旁边的 resources、locales 和动态库。游戏自带 Electron 运行环境，无需网络、开发工具或 Steam 账号。建议先在支持 WebGL 2 的显卡上以 1280 × 720 窗口运行。

打开「新游戏」，选择空白档位。默认自由漫游，也可选择定时挑战。进入街区后用 WASD 移动，按住 Shift 慢走。E 互动，F 上下车，P 打开手机，I 打开背包，M 看地图，X 切换视角。跟随街头提示购物、工作或搭车。用 J 进入挑战，F2 可切换火力全开。比赛和小游戏优先使用本局的退出确认。

- F5 快速保存。Esc 打开菜单，选择「保存」「PC 设置」「返回标题」或「退出」。
- Alt + Enter 或 F11 切换全屏。全屏跟随显示器，窗口自动缩小到桌面可用范围。
- 手柄可用方向键和 A / B 浏览菜单。键盘设置支持在列出的动作间交换按键。
- 画面不流畅时可先降低场景细节和渲染分辨率，再尝试轻量模式。轻量模式需返回标题后重新进入。画质受到显存、内存和显卡可用的抗锯齿档位限制。
- 单人存档与网页、联机角色分开。默认每 30 秒自动保存，退出前也会尝试存档。可在「设置 → 声音与存档」修改自动保存间隔。

## 继续游戏与恢复

「继续游戏」打开最近保存的档位。在「读取存档」选择其他档位，可载入上一次备份。主档损坏时会优先尝试有效备份。存档目录为 %APPDATA%\ChengduPark\saves，退出游戏后复制整个目录即可备份。更新客户端只需解压到新文件夹。

街区存档记录人物落点、形象、余额、成长、背包、车库、成就、时间和街区的主要建造与破坏变化。驾驶或飞行时保存会在附近重新落脚，已购买的车从手机车库调度。活跃的比赛、战斗、小游戏和临时订单请先结束再保存。物理碎片、临时车辆、行人、相册、特效与进行中的活动不做逐帧恢复。地图变更后，无法匹配的地点会跳过，避免新建筑继承旧损伤。

## 数据和许可

路网、站点、建筑及水系 © OpenStreetMap contributors，https://www.openstreetmap.org/copyright 。衍生数据库使用 ODbL 1.0，https://opendatacommons.org/licenses/odbl/1-0/ 。数据提取方法见 https://github.com/Raytto/shrjy/tree/main/tools/chengdu 。

补充建筑轮廓、用途与高度数据经裁剪、重投影、简化、避让和估算，适用于游戏场景。下列补充数据采用 CC BY 4.0，https://creativecommons.org/licenses/by/4.0/ 。

- Qian Shi、Jiajun Zhu、Zhengyu Liu、Haonan Guo、Mengxi Liu、Zihong Liu、Xiaoping Liu（2023），East Asian buildings，https://doi.org/10.5281/zenodo.8174931 。经 Overture Maps Foundation 取得，https://docs.overturemaps.org/attribution/ 。
- Yecheng Zhang、Huimin Zhao、Ying Long，CMAB，https://doi.org/10.6084/m9.figshare.27992417.v2 。
- Wanben Wu，CNBH-10 m，https://doi.org/10.5281/zenodo.7923866 。
- Yue Zheng 等，CBMF，https://doi.org/10.5281/zenodo.18595960 。高度来自 3D-gloBFP，https://doi.org/10.5281/zenodo.11397014 。

音效和软件许可见随包的音效来源说明、LICENSE-game.txt、LICENSE-three.txt、Electron 的 LICENSE 和 LICENSES.chromium.html。
