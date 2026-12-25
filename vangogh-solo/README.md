# 拯救梵高 · 单人版（Saving Van Gogh — Solo）

> **浏览器在线直玩**：https://potato-wu.github.io/games/vangogh-solo/  
> **抖音互动空间正式上线 ID**：`tt48013ebcd6769bc121`

![拯救梵高 3D 画廊主画面](../showcase/vangogh-solo/cover.jpg)

## 作品简介

灵感源自文森特·梵高笔下麦浪、星涡与灯影里「看得见的风」：  
画廊里，一个十岁的孩子捡到文森特写给弟弟提奥的未寄之信。横握手机，走入四幅传世名画的 **Three.js 3D 流动世界**，乘风拾取速写、信页、草图与画片，拼回四幅画并亲手触控修画，替他找回那一夜的回音。

| ACT 01 · 《麦田与丝柏》 | ACT 02 · 《罗讷河上的星夜》 |
| :---: | :---: |
| ![麦田与丝柏](../showcase/vangogh-solo/wheat.jpg) | ![罗讷河上的星夜](../showcase/vangogh-solo/river.jpg) |
| **ACT 03 · 《阿尔勒的卧室》** | **ACT 04 · 《星月夜》** |
| ![阿尔勒的卧室](../showcase/vangogh-solo/bedroom.jpg) | ![星月夜](../showcase/vangogh-solo/starry.jpg) |

## 四幕入画与隐藏终章

| 幕次 | 名画场景 | 跑酷收集与动作 | 拼画后亲手互动 |
| --- | --- | --- | --- |
| **ACT 01** | 《麦田与丝柏》 | 拾取发光速写，借白色旋风起飞 | 用蓝铅笔亲手画风 |
| **ACT 02** | 《罗讷河上的星夜》 | 收下信页，对准青色浪头跃起 | 亲手折出纸船放河 |
| **ACT 03** | 《阿尔勒的卧室》 | 收下草图，沿纸桥踩青色弹跳垫 | 把草帽放到藤椅上 |
| **ACT 04** | 《星月夜》 | 拾取画片，按住上升/松开下降穿越金色星涡 | 翻到画背寻找隐秘回音 |
| **终章 & 隐藏** | 《那一夜》 / 《明天》 | 集齐四条故事线索通关主线；四画全修且满 **12 星** 解锁隐藏终章《明天》 | 送画、对话与尾声 |

## 操作与试玩指南

1. **序幕与画廊**：横屏打开点击「捡起脚边的信」（可点「译文」阅读中文），选择「去画廊，帮帮他」进入主线。
2. **画中跑酷**：角色自动前进，左右拖动转向（可在画廊开启**重力感应**），轻触跳跃，长按滑翔；迷路时可点击「静听」寻向。
3. **拼画与修画**：每幕抵达终点后拖动或点选相邻画片完成拼画，再执行对应触控互动动作解锁故事线索。

## 抖音扫码真机体验

<img src="../showcase/vangogh-solo/qr-douyin.png" alt="拯救梵高单人版抖音线上码" width="160" />

## 技术特性与目录结构

- **零外部网络请求**：单页离线轻交互架构（抖音提审 ZIP 7.33 MB / 展开 8.7 MB），脚本、字体与音频全部内嵌，仅通过相对路径加载 6 张本地 WebP 画作纹理。
- **许可说明**：Three.js（MIT）、内嵌字体遵循 SIL OFL 1.1（见 [`OFL.txt`](./OFL.txt)），总览见 [`docs/CREDITS.md`](../docs/CREDITS.md)。

```text
vangogh-solo/
├── index.html          # 原生 Three.js 离线单页主程序（4.69 MB）
├── OFL.txt             # SIL Open Font License 1.1
├── media/              # 6 张本地 WebP 纹理（museum / letter / wheat / river / bedroom / sky）
└── README.md
```

---

[← 返回作品集首页](../README.md) · [切换到双人同屏版 →](../vangogh-duo/README.md)
