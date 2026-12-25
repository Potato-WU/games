# 西行·迷踪 · V8.4.0（XiXing MiZong）

> **在线直玩（统一合集入口）**：https://potato-wu.github.io/games/xixing-mizong/  
> **源码架构说明**：[`src/README.md`](./src/README.md) · **原独立仓库 & 33 项 Skills**：[Potato-WU/xixing-mizong-v830](https://github.com/Potato-WU/xixing-mizong-v830)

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

## 源码与目录结构

```text
xixing-mizong/
├── index.html          # V8.4.0 离线单页可玩构建（合并去重原仓库 4 份重复副本，瘦身 62 MB）
├── src/                # 完整可读源码模块与构建/QA 工具（详见 src/README.md）
│   ├── README.md       # 26 个源码文件的架构索引
│   ├── fx840/          # 15 个 V8.4.0 动作/水墨 VFX/32kHz 音效/镜头表现模块
│   ├── cloud830/       # 5 个水墨祥云入场门面模块
│   ├── ui/             # 自单页提取的可读 DOM 壳层（shell.html）、样式表（styles.css）与许可清单
│   ├── enhance840.cjs  # V8.4.0 注入组装器
│   ├── build-v840.cjs  # 构建入口与语法校验
│   └── qa-v840.cjs     # Playwright 自动化实战回归脚本
└── docs/
    ├── ASSETS.md       # 素材与授权说明
    ├── ASSET-CREDITS.json
    └── skills-matrix.md # 配套 33 项 Blender → Three.js 游戏建模 Skills 矩阵
```

## 本地试玩

在本仓库根目录执行 `npm start`，打开 `http://127.0.0.1:4173/xixing-mizong/`（也支持直接用 Chrome / Edge 打开 `index.html` 离线体验）。

---

[← 返回作品集首页](../README.md) · [源码架构索引](./src/README.md) · [素材与许可总览](../docs/CREDITS.md)
