# 四大核心 Web 游戏作品集与源码仓库 · Playable Games Gallery

> **统一在线展厅（GitHub Pages）**：https://potato-wu.github.io/games/  
> **作者**：吴杰涛（Wu Jietao · [@Potato-WU](https://github.com/Potato-WU)） · [交互式个人网页简历](https://potato-wu.github.io/interactive-resume/)

本仓库统一整理并开源了核心可直接在浏览器试玩的 Web 游戏作品及其完整模块化源码，并按荣誉与体验优先级排列：**《星跃远征：天仪突围》v11（第一届 T-Rex 杯 MVP）**、**《拯救梵高》单人版/双人版（抖音「头号玩家」最佳创意与灵感奖提名，双版上线抖音）**、**《西行·迷踪》V8.4.0（185 FPS WebGL2 3D 追逃）**，并集成在线直玩入口 **《智驾突围 · CyberDrive》（285/285 单测全绿）**。

---

## 作品总览、源码入口与一键直玩

| # | 作品 | 技术栈与亮点定位 | 在线试玩 | 源码目录 | 作品文档 |
| :-: | --- | --- | --- | --- | --- |
| **01** | **《星跃远征：天仪突围》v11** | **T-Rex 杯 MVP** · Canvas 2D 50 关 10 Boss 肉鸽 · 0.16s 精准格挡 | [▶ 立即试玩](https://potato-wu.github.io/games/starhop-expedition/) | [`starhop-expedition/src/`](./starhop-expedition/src/README.md) | [README](./starhop-expedition/README.md) |
| **02** | **《拯救梵高》单人版** | **抖音「头号玩家」最佳创意与灵感奖提名** · `tt48013ebcd6769bc121` | [▶ 立即试玩](https://potato-wu.github.io/games/vangogh-solo/) | [`vangogh-solo/src/`](./vangogh-solo/src/README.md) | [README](./vangogh-solo/README.md) |
| **03** | **《拯救梵高》双人版** | Three.js 单机左右分屏协作 · `ttf8708ecd66072bbb21` | [▶ 立即试玩](https://potato-wu.github.io/games/vangogh-duo/) | [`vangogh-duo/src/`](./vangogh-duo/src/README.md) | [README](./vangogh-duo/README.md) |
| **04** | **《西行·迷踪》V8.4.0** | Three.js / WebGL2 3D 追逃 · 桌面 **185 FPS** (`gl.getError === 0`) | [▶ 立即试玩](https://potato-wu.github.io/games/xixing-mizong/) | [`xixing-mizong/src/`](./xixing-mizong/src/README.md) | [README](./xixing-mizong/README.md) |
| **05** | **《智驾突围 · CyberDrive》** | HTML5 Canvas + ES2022 赛博智驾割草 · **285/285 单测全绿** | [▶ 立即试玩](https://potato-wu.github.io/Game_kaifa/) | [Game_kaifa](https://github.com/Potato-WU/Game_kaifa) | — |

---

## 实机视觉图鉴

| 01 《星跃远征：天仪突围》v11 (MVP) | 02 《拯救梵高》单人版 (头号玩家提名) |
| :---: | :---: |
| [![星跃远征](./showcase/starhop-expedition/cover.jpg)](https://potato-wu.github.io/games/starhop-expedition/) | [![拯救梵高单人版](./showcase/vangogh-solo/cover.jpg)](https://potato-wu.github.io/games/vangogh-solo/) |
| **03 《拯救梵高》双人版** | **04 《西行·迷踪》V8.4.0 (185 FPS)** |
| [![拯救梵高双人版](./showcase/vangogh-duo/cover.jpg)](https://potato-wu.github.io/games/vangogh-duo/) | [![西行·迷踪](./showcase/xixing-mizong/cover.jpg)](https://potato-wu.github.io/games/xixing-mizong/) |

### 抖音互动空间官方线上码（《拯救梵高》双版）

| 《拯救梵高》单人版（`tt48013ebcd6769bc121`） | 《拯救梵高》双人版（`ttf8708ecd66072bbb21`） |
| :---: | :---: |
| <img src="./showcase/vangogh-solo/qr-douyin.png" alt="拯救梵高单人版抖音线上码" width="150" /> | <img src="./showcase/vangogh-duo/qr-douyin.png" alt="拯救梵高双人版抖音线上码" width="150" /> |

---

## 源码工程架构总览

```text
games/
├── index.html                    # 统一作品展厅门户页（支持筛选、缩略图切换、灯箱与抖音码弹窗）
├── README.md                     # 本总览文档
├── package.json                  # npm start / npm run build:vangogh / npm run verify
├── scripts/
│   ├── serve.mjs                 # 零依赖本地静态 HTTP 服务
│   └── verify-all.mjs            # 全仓库一键源码构建校验、语法检查、无头通关与链接审计
├── docs/
│   ├── CREDITS.md                # 统一素材来源、协作署名与开源许可清单
│   └── RELEASES.md               # 主分支瘦身规范与大附件（MP4/PDF/ZIP）Releases 归档说明
├── showcase/                     # 精选封面、实机截图与抖音码（~2.4 MB）
├── xixing-mizong/                # 01《西行·迷踪》V8.4.0
│   ├── index.html                # 去重后的离线单页构建（瘦身 62+ MB）
│   ├── src/                      # fx840/ (15 模块) + cloud830/ (5 模块) + ui/ (壳层/样式/许可) + build/qa
│   └── docs/                     # ASSETS.md + ASSET-CREDITS.json + 33 项建模 Skills 矩阵
├── vangogh-solo/                 # 02《拯救梵高》单人版
│   ├── index.html                # 离线单页（可由 scripts/build.mjs 字节级 SHA-256 复现）
│   ├── scripts/build.mjs         # 零依赖确定性构建与校验脚本
│   ├── src/                      # index.template.html + styles/ (8) + game/ (11 模块) + vendor/ + assets/ + douyin-bridge.js
│   └── media/                    # 6 张本地 WebP 画作纹理 + OFL.txt
├── vangogh-duo/                  # 03《拯救梵高》双人版
│   ├── index.html                # 同屏离线单页（可由 scripts/build.mjs 字节级 SHA-256 复现）
│   ├── scripts/build.mjs         # 零依赖确定性构建与校验脚本
│   ├── src/                      # index.template.html + styles/ (10) + game/ (11 模块) + vendor/ + assets/ + douyin-bridge.js
│   └── media/                    # 6 张本地 WebP 画作纹理 + OFL.txt
└── starhop-expedition/           # 04《星跃远征：天仪突围》v11
    ├── index.html                # 原生 ES Module 入口
    ├── src/                      # 24 个清晰分层的 JS 模块 + styles/ (base.css & souls-ui.css)
    ├── assets/                   # 纯净像素精灵图条与主题材质（已清除 12 个废弃构建包）
    ├── tests/                    # 10 套 Playwright / 核心系统回归测试
    └── scripts/                  # 本地服务、切帧校验与三武器/50 关无头通关脚本
```

---

## 本地一键启动、重构与验收

> 需已安装 Node.js（v18+），核心启动与验收均无需额外安装依赖。

```bash
git clone https://github.com/Potato-WU/games.git
cd games

# 1. 启动统一本地展厅与全部 4 款游戏（http://127.0.0.1:4173/）
npm start

# 2. 一键运行全仓库源码验证（Van Gogh 双版字节级重建校验 + 西行语法检查 + 星跃无头三武器通关 + 链接审计）
npm run verify

# 3. 修改 vangogh-solo/src 或 vangogh-duo/src 后重新打包离线单页 index.html
npm run build:vangogh
```

---

## 开源许可与素材鸣谢

- 仓库门户、文档、构建与校验脚本及原创代码采用 [MIT License](./LICENSE)。
- 第三方引擎（Three.js MIT）、字体（SIL OFL 1.1）、音效与像素素材（含 pimen **CC BY 4.0** 署名及各 CC0/作者条款）均完整保留原始许可与署名，详见 [`docs/CREDITS.md`](./docs/CREDITS.md)。
- 演示视频、A3 印刷海报与离线参赛压缩包的归档规范见 [`docs/RELEASES.md`](./docs/RELEASES.md)。
