# 暮雨甲斗场

一题，两份可离线打开的 Cocos2d-JS 3.6 工程。玩家在雨桥上迎战绯刃。看前摇，弹开弧光刺或冲撞，跃过低扫，攒足光能再突刺。对手每局换招序且缩短前摇，三局两胜。

![开场](Evidence/desktop-open.png)

- **发题**　将 [原始需求](Brief.md)、Starter、vendor、arena.js、art.js 和 [来源说明](Origin.md) 按原结构发给解题者。删去 Reference 和 Checks 后仍可打开 Starter/index.html，验证移动、跳跃和归位。共享层提供绘图、按键适配与界面布局，解题者补全战斗规则。
- **试玩**　解压后使用新版 Edge 直接打开 [参考版](Reference/index.html)。无需安装 Creator 或启动服务器。Enter 开始，A D 左右移动，W 跳，J 斩，K 弹反，L 突刺，P 暂停或继续，R 退回开场。点击下方按键可触控操作。双旗定胜负，局间按 Enter，战斗中 Enter 会重置。离开窗口自动暂停。无声版本。
- **验题**　执行 `node Checks/trial.cjs`，只用 Node.js 内置模块。成功打印 CICADA_PASS 30038。测试将纯规则与引擎画面分开，以便发现边界差一拍、重复扣血、跨回合残留和碰撞越界。详细样例与评分见 [Playbook](Playbook.md)。
- **浏览器验收**　在可找到 Playwright 1.62.1 和 Edge 的环境执行 `node Checks/browser.cjs`。可在独立测试副本使用 `npm install --no-save playwright@1.62.1` 准备。运行从全新无登录环境发出键盘或触控事件，浏览器上下文离线，日志与截图默认写入 LocalTests。测试不向游戏写入预设生命、进度或能量。测试库不随作品分发。
- **版本**　本机实测 Windows x64、Edge 159.0.4402.78、Node 24.24.0 与 Cocos2d-JS v3.6 的 Canvas 模式。参考游戏无需 Node。启动后可以运行 `node Checks/files.cjs` 对照发放清单。浏览器版本差异可能影响系统字体和边缘显示。

[制作记录](Evidence/Notes.md) · [键盘和触控回放结果](Evidence/browser.json) · [原始许可](vendor/LICENSE_cocos2d-html5.txt)
