# 暮雨甲斗场

困难 · 横版格斗　｜　Cocos2d-JS 3.6 · Canvas

在雨桥上与绯刃交锋。看清前摇，弹开冲撞或跳过低扫，攒足能量再突刺。先拿下两局的一方获胜。

[**下载完整题包**](Cicada.zip)　·　[运行与拆题说明](Cicada/README.md)　·　[试玩评分](Cicada/Playbook.md)

![暮雨甲斗场实机画面](Cicada/Evidence/desktop-burst.png)

## 先试玩一局

下载 Cicada.zip，完整解压，保持目录结构。用 Edge 打开 `Cicada/Reference/index.html` 即可离线运行。Enter 开局或进入下一局，A、D 移动，W 跳，J 轻斩，K 弹反，L 突刺。P 暂停或继续，R 复位。

## 分发与验收

- **出题**　阅读[原始需求](Cicada/Brief.md)，按[分发清单](Cicada/README.md)复制[起始工程](Cicada/Starter)和共享文件。参考答案和验收脚本由评测方保留。
- **评测**　对照[参考源码](Cicada/Reference)和[评分细则](Cicada/Playbook.md)逐项试玩。可查看[浏览器记录](Cicada/Evidence/browser.json)、[截图](Cicada/Evidence)与[开发记录](Cicada/Evidence/Notes.md)。
- **授权**　[来源和使用范围](Cicada/Origin.md)列出自制部分及客户使用范围。拆分时请保留[引擎与许可](Cicada/vendor)。

## 复现检查

在解压后的 `Cicada` 目录执行前两项，仅需 Node.js 内置模块。第三项用 Edge 离线回放，需本地可解析的 Playwright。实测 Windows x64、Edge 159.0.4402.78、Node.js 24.24.0 与 Playwright 1.62.1。触控采用浏览器模拟。

```sh
node Checks/files.cjs
node Checks/trial.cjs
node Checks/browser.cjs ../EdgeReplay
```

仓库中的 `Cicada/` 与压缩包内容一致。原包 SHA-256 为 `262afecebfbf32d09d6a6aa984040a38aa9cb0005661471d1b7a0f264eb6da7a`。
