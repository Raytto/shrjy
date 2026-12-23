# 天府 GTA · Windows x64

Online · 单人爽打 · 游戏资源更新

## 开始游玩

在 Windows 电脑浏览器打开 https://tfgta.com/ ，点「PC版下载(推荐)」。也可以从浏览器版模式选择页下载。其他平台请选「在线游玩」。将整个压缩包解压到新文件夹，保留两份 DLL 和 licenses，双击「天府GTA.exe」。无需 Steam 账号。建议使用已更新的 Windows 10 或 11 x64，支持 WebGL 2 的显卡和驱动，以及 .NET Framework 4.8、Microsoft Edge WebView2 常青版运行时。缺少 WebView2 时可到微软官网下载并安装，https://developer.microsoft.com/microsoft-edge/webview2/ 。

- Online 连接 tfgta.com，沿用网页版的登录流程、角色和街区。首次在 PC 上登录时可能需要重新验证。不要把验证码告诉别人。
- 短暂断线时，街区会尝试从本机的步行或驾驶位置继续。重生、传送、换座和异常位移按街区最新状态恢复。
- 在「街区在线」菜单点击左下角「联系制作者」，可直接打开手机的「建议与反馈」。右下角「退出到主界面」返回模式选择。
- 单人爽打可直接进城，自由探索、传送、拆楼，断网也可从本机进入。玩法与网页版相同。没有额外的「新游戏」「读取存档」菜单。旧版 PC 存档保留在原位置。
- WASD 移动，按住 Shift 慢走。E 互动，F 上下载具，P 打开手机，I 打开背包，M 打开地图，X 切换视角。具体动作看街区提示。Esc 使用游戏内菜单，F11 或 Alt + Enter 切换全屏，Alt + F4 关闭窗口。
- 画面卡顿可在游戏设置中降低渲染分辨率或场景细节。若设备无法创建 WebGL 2，请先检查显卡驱动和 WebView2 运行时。

## 更新与本机数据

启动和联机前会核对正式站的发布标识。有新内容时点「立即更新」，也可直接选 Online，下载并校验完成后再登录。取消或失败可重试，也可以先玩本地的单人爽打。版本未确认时暂时不能进入联机街区。游戏过程中沿用网页的更新提示。此功能只更新游戏页面、主包和载入图。更换 Windows 窗口程序需解压新版发行包。

如果提示需要重新安装，点「打开官网下载 PC 版」，从 https://tfgta.com/ 下载最新压缩包，退出游戏后完整解压到新目录再启动。更新失败时也可重试或从官网重新下载。若浏览器提示刚刚下载过，请先查看下载列表，15 秒后可重试。

联机与离线页面的本机偏好分别保存。WebView2 使用独立资料目录，不直接读取其他浏览器的登录状态。运行缓存与游戏包位于 %LOCALAPPDATA%\ChengduParkPC。退出游戏后可单独移走 Packages 文件夹，使程序回到随包版本。下次联机可能需要再次更新。不要分享包含登录信息的 Profile 文件夹。

## 数据和许可

路网、站点、建筑及水系 © OpenStreetMap contributors，https://www.openstreetmap.org/copyright 。衍生数据库使用 ODbL 1.0，https://opendatacommons.org/licenses/odbl/1-0/ 。数据提取方法见 https://github.com/Raytto/shrjy/tree/main/tools/chengdu 。

补充建筑轮廓、用途与高度数据经裁剪、重投影、简化、避让和估算，适用于游戏场景。下列补充数据采用 CC BY 4.0，https://creativecommons.org/licenses/by/4.0/ 。

- Qian Shi、Jiajun Zhu、Zhengyu Liu、Haonan Guo、Mengxi Liu、Zihong Liu、Xiaoping Liu（2023），East Asian buildings，https://doi.org/10.5281/zenodo.8174931 。经 Overture Maps Foundation 取得，https://docs.overturemaps.org/attribution/ 。
- Yecheng Zhang、Huimin Zhao、Ying Long，CMAB，https://doi.org/10.6084/m9.figshare.27992417.v2 。
- Wanben Wu，CNBH-10 m，https://doi.org/10.5281/zenodo.7923866 。
- Yue Zheng 等，CBMF，https://doi.org/10.5281/zenodo.18595960 。高度来自 3D-gloBFP，https://doi.org/10.5281/zenodo.11397014 。

音效、游戏、Three.js 与 WebView2 接口库的许可和声明见随包的 licenses 文件夹。
