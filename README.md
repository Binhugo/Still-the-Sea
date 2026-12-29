# 丹羽飞行

自由飞行版入口为 [精卫填海 · 丹羽](丹羽/精卫填海-丹羽.html)，也可双击本目录的 Edge 独立窗口快捷方式。独立 HTML 自带渲染库与许可。操作和存档见 [试玩说明](丹羽/试玩说明.txt)。

- 在 `丹羽` 下运行 `node build.cjs`，由 `src/`、`bird.js` 生成开发用 `index.html` 和可独立打开的 HTML。修改源文件后再构建。早期的一次性改写脚本仅留作版本记录。
- 安装有 Playwright 和本机 Chrome 时，可在同目录运行 `node qa.cjs` 验证飞行、环视、鼠标锁定、海图、投石和存档等功能。测试结果写到 `测试记录/回归`。运行 `node replay.cjs` 可生成环视演示，需浏览器支持 WebCodecs H.264。
- `丹羽自由飞行-分享包.zip` 包含游戏、说明和 Three.js 许可。在 `丹羽` 下运行 `python release.py` 可重新构建并校验该包，随后可用 `node offline.cjs` 测试解压后的离线副本。单独分享游戏不包含任何个人进度。要带上岛礁，可在海图内导出备份。
- 逐日、寒海为早期原型。自由飞行改版前的代码和网页另存于 `丹羽自由飞行-环视前备份.zip`。
- 三条计时航线保存在独立的 `挑战版` 目录，入口为 `丹羽飞行-挑战版.html`。其中 flight.html 为基础画面，challenge.js 管理航线，进入该目录执行 `node build.cjs` 生成可独立打开的 HTML。
- three.min.js 与 three.LICENSE 为渲染库和许可。

