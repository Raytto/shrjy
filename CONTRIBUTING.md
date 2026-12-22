# 参与开发

从 [代码结构](DEVELOPMENT.md) 找到相关模块。用 Node.js 22.13 或更新版本执行 `node build.mjs`，在支持 WebGL 2 的浏览器打开 `dist/守护软件园.html`。修改源文件后再构建，避免直接编辑输出目录。

提交时请写清玩家到哪里、如何操作、结果是什么。改地图时检查街面、通行、碰撞和附近的入口。改界面时兼顾中英文、键鼠、手柄和触屏。需要新数据或素材时，附上使用许可和署名。道路、地形及建筑资料分别见[地图数据](tools/chengdu/README.md)和[建筑轮廓](tools/chengdu/footprints.md)。
