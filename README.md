# 海未平 · Still the Sea

一只衔石的鸟，一片折纸的海。你可以沿着天际线一直飞下去，也可以回来，在自己投下的第一块石头上歇脚。

![寒昼里的精卫](画面/海未平.jpg)

### 试玩

下载 [离线分享包](海未平-Still-the-Sea.zip) 并解压，用 Edge 或 Chrome 独立窗口打开 **海未平.html**。也可直接下载根目录的 HTML。无需服务器、安装或联网。预览框可能限制指针锁定。

移动鼠标转向，按住左键环视，松开回正。W / S 调速，右键暂停。按空格投下第一颗石，靠近后按 F 落地或起飞。栖息三秒会让下三投各多携一石。按 Q 环飞，再按住空格，沿岸补石。G 寻礁，M 查看航迹、选择目标或备份进度。

转向和观察灵敏度可单独设置。N 开关环境声，B 切换天色，V 切换第一与第三视角，K 保存画面。详细说明见 [试玩说明](丹羽/试玩说明.txt)。

### 版本

- [v1.1.0](https://github.com/Binhugo/Still-the-Sea/tree/versions/v1.1.0)　《海未平》　岛岸扩建、环飞、栖息和再次起飞。
- [v1.0.0](https://github.com/Binhugo/Still-the-Sea/tree/versions/v1.0.0)　改名前的自由飞行试玩版。早期 HTML 入口保持兼容，旧存档可以继续使用。

### 本地构建

- 在 `丹羽` 下运行 `node build.cjs`，由 `src/`、`bird.js` 生成开发用 `index.html` 和可独立打开的 HTML。修改源文件后再构建。早期的一次性改写脚本仅留作版本记录。
- 安装有 Playwright 和本机 Chrome 时，可在同目录运行 `node qa.cjs` 验证飞行、环视、鼠标锁定、海图、投石和存档等功能。测试结果写到 `测试记录/回归`。运行 `node replay.cjs` 可生成环视演示，需浏览器支持 WebCodecs H.264。
- `海未平-Still-the-Sea.zip` 包含游戏、说明和 Three.js 许可。在 `丹羽` 下运行 `python release.py` 可重新构建并校验该包，随后可用 `node offline.cjs` 测试解压后的离线副本。单独分享游戏不包含任何个人进度。要带上岛礁，可在海图内导出备份。
- 逐日、寒海为早期原型。自由飞行改版前的代码和网页另存于 `丹羽自由飞行-环视前备份.zip`。
- 三条计时航线保存在独立的 `挑战版` 目录，入口为 `丹羽飞行-挑战版.html`。其中 flight.html 为基础画面，challenge.js 管理航线，进入该目录执行 `node build.cjs` 生成可独立打开的 HTML。
- three.min.js 与 three.LICENSE 为渲染库和许可。

