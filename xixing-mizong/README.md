# 西行·迷踪 · V8.4.0（XiXing MiZong）

> **在线直玩（统一合集入口）**：https://potato-wu.github.io/games/xixing-mizong/  
> **原独立仓库 & 33 项 Skills**：[Potato-WU/xixing-mizong-v830](https://github.com/Potato-WU/xixing-mizong-v830) · [独立 Pages 入口](https://potato-wu.github.io/xixing-mizong-v830/)

![西行·迷踪 V8.4.0 主视觉](../showcase/xixing-mizong/cover.jpg)

## 作品简介

取材自《三打白骨精》的 **东方水墨国风 3D 非对称追逃交互游戏**（Three.js / WebGL2）。  
60 秒「金铃夺响」触发攻守瞬间互换，全作零外部联网依赖，浏览器秒开直玩，完整适配桌面键鼠与手机横屏多指触控。

| 实机演示：骨骼实追水墨三段棍法 | 实机演示：75ms 顿帧与夺铃攻守反转 |
| :---: | :---: |
| ![水墨三段棍法](../showcase/xixing-mizong/staff.jpg) | ![夺铃反转高潮](../showcase/xixing-mizong/swap.jpg) |

## 核心工程亮点（V8.4.0）

- **高精度 3D 角色与白骨岭场景**：9 角色精雕与 8 通道动态表情/唇形联动（悟空 **108,810 面 / 29 骨骼**）；桃溪白骨岭 **26.6 万顶点** 8 大国风地标。
- **骨骼实追单 Pass 水墨挥砍轨迹**：零分配 **4× 圆弧细分** 丝带实时追踪武器与腕骨，呈现「玄墨飞白 → 朱砂 → 鎏金 → 曜白棍锋」与四道错层骨爪裂痕。
- **八大独立 3D 玄法拓扑**：三阶祥云卷草筋斗云、火眼金睛破妄扫波、悬浮书法「定」字印、古铜浮雕 Fresnel 金钟罩、3D 悬链白骨追魂索、体积迷魂雾与「幻」字分身。
- **深度写入 Fresnel 灵影残影 & 镜头表现**：丝滑墨金/墨青灵影残影、创伤震屏、动态 FOV、44–75 ms 打击/夺铃顿帧（支持 `prefers-reduced-motion`）。
- **33 条 32 kHz 物理合成 WebAudio 音效**：5 种声学发生器多层合成，经 `DynamicsCompressorNode` 软限幅防爆音。
- **实测性能与零报错回归**：桌面端 **185 FPS**（179 draw calls）、移动端触屏 **161.9 FPS**（125 draw calls）；双铃规则、地形翻越、道具与 48 局 AI 对抗回归全通过，`gl.getError() === 0`。

## 操作方式

| 平台 | 操作说明 |
| --- | --- |
| **桌面键鼠** | `WASD` 移动（双击 `W` 疾跑）· 鼠标视角 · `左键 / E` 三段连招 · `Space` 身法（筋斗云/掠影）· `Z` 跳跃 · `X` 技能 · `R` 火眼/留影 · `V` 切换视角 |
| **手机触屏** | 左侧虚拟摇杆移动 · 右侧滑屏转向 · 弧形技能触控键 |

## 目录结构

```text
xixing-mizong/
├── index.html          # V8.4.0 离线单页可玩构建（已合并去重原仓库的 4 份重复副本，瘦身 62 MB）
├── src/                # V8.4.0 模块化战斗动作、水墨 VFX、32kHz 音效与 QA 脚本（原 src-v840）
│   ├── fx840/          # combat-vfx.js / motion840.js / sfx840.js / camera-feel.js 等
│   ├── cloud830/       # 祥云拓扑模块
│   ├── enhance840.cjs
│   ├── build-v840.cjs
│   └── qa-v840.cjs
└── docs/
    ├── ASSETS.md       # 素材与授权说明
    ├── ASSET-CREDITS.json
    └── skills-matrix.md # 配套 33 项 Blender → Three.js 游戏建模 Skills 矩阵
```

## 本地试玩

在本仓库根目录执行 `npm start`，打开 `http://127.0.0.1:4173/xixing-mizong/`（也支持直接用 Chrome / Edge 打开 `index.html` 离线体验）。

---

[← 返回作品集首页](../README.md) · [素材与许可总览](../docs/CREDITS.md)
