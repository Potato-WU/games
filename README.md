# 四大核心 Web 游戏作品集 · Playable Games Gallery

> **统一在线展厅（GitHub Pages）**：https://potato-wu.github.io/games/  
> **作者**：吴杰涛（Wu Jietao · [@Potato-WU](https://github.com/Potato-WU)） · [个人在线互动主页](https://potato-wu.github.io/wakeathon-2027/)

本仓库统一整理并归档了 **4 款可直接在浏览器试玩的 Web 游戏作品**——涵盖 **Three.js / WebGL2 3D 非对称追逃**、**名画入画轻交互（单人版 & 双人同屏版，抖音官方已上线）** 以及 **50 关硬核像素动作肉鸽**。主分支经过彻底瘦身与去重（总仓库约 56 MB，零 Git LFS 门槛），克隆即可本地一键启动，亦可直接通过 GitHub Pages 在线畅玩。

---

## 作品总览与一键直玩

| # | 作品 | 技术栈与定位 | 核心亮点 | 在线试玩 | 独立文档 |
| :-: | --- | --- | --- | --- | --- |
| **01** | **《西行·迷踪》V8.4.0** | Three.js / WebGL2 3D 非对称追逃 | 悟空 108,810 面 / 29 骨骼 · 4× 圆弧单 Pass 水墨挥砍 · 八大 3D 玄法 · 33 条 32kHz 物理音效 · 桌面 **185 FPS** (`gl.getError === 0`) | [▶ 立即试玩](https://potato-wu.github.io/games/xixing-mizong/) | [查看详情](./xixing-mizong/README.md) |
| **02** | **《拯救梵高》单人版** | Three.js 3D 四幕入画冒险（抖音 `tt48013ebcd6769bc121`） | 0 外部网络请求 · 走入四幅梵高名画 3D 流动世界 · 乘风滑翔/重力感应/拼画修画 · 12 星隐藏终章《明天》 | [▶ 立即试玩](https://potato-wu.github.io/games/vangogh-solo/) | [查看详情](./vangogh-solo/README.md) |
| **03** | **《拯救梵高》双人版** | Three.js 单机同屏双人协作（抖音 `ttf8708ecd66072bbb21`） | 0 外部网络请求 · 孩子×小邮差左右分屏并肩跑麦田 · 互按「送风」加速 · 终点合影 · 支持电脑同行 | [▶ 立即试玩](https://potato-wu.github.io/games/vangogh-duo/) | [查看详情](./vangogh-duo/README.md) |
| **04** | **《星跃远征：天仪突围》v11** | Web Canvas 2D 硬核横版动作肉鸽 | 5 地貌 × 10 双阶段首领 = **50 关**连续远征 · 三武器连携 + **0.16s 精准格挡** · 240 帧姿态 + 144 帧特效校验 · Playwright 回归 | [▶ 立即试玩](https://potato-wu.github.io/games/starhop-expedition/) | [查看详情](./starhop-expedition/README.md) |

---

## 实机视觉图鉴

| 01 《西行·迷踪》V8.4.0 | 02 《拯救梵高》单人版 |
| :---: | :---: |
| [![西行·迷踪](./showcase/xixing-mizong/cover.jpg)](https://potato-wu.github.io/games/xixing-mizong/) | [![拯救梵高单人版](./showcase/vangogh-solo/cover.jpg)](https://potato-wu.github.io/games/vangogh-solo/) |
| **03 《拯救梵高》双人版** | **04 《星跃远征：天仪突围》v11** |
| [![拯救梵高双人版](./showcase/vangogh-duo/cover.jpg)](https://potato-wu.github.io/games/vangogh-duo/) | [![星跃远征](./showcase/starhop-expedition/cover.jpg)](https://potato-wu.github.io/games/starhop-expedition/) |

### 抖音互动空间官方线上码（《拯救梵高》双版）

| 《拯救梵高》单人版（`tt48013ebcd6769bc121`） | 《拯救梵高》双人版（`ttf8708ecd66072bbb21`） |
| :---: | :---: |
| <img src="./showcase/vangogh-solo/qr-douyin.png" alt="拯救梵高单人版抖音线上码" width="150" /> | <img src="./showcase/vangogh-duo/qr-douyin.png" alt="拯救梵高双人版抖音线上码" width="150" /> |

---

## 仓库目录结构

```text
games/
├── index.html                  # 统一作品展厅门户页（支持截图切换、分类筛选、弹窗放大与抖音扫码）
├── README.md                   # 本总览文档
├── package.json                # 本地一键启动脚本（npm start，零第三方依赖）
├── scripts/
│   └── serve.mjs               # 轻量静态 HTTP 服务（兼容 ES Modules 与全部 Web 资产 MIME）
├── docs/
│   ├── CREDITS.md              # 统一素材来源、协作署名与开源许可清单
│   └── RELEASES.md             # 主分支瘦身规范与大附件（MP4/PDF/ZIP）Releases 归档说明
├── showcase/                   # 门户与各作品 README 共用的精选封面、实机截图与抖音码（~2.4 MB）
├── xixing-mizong/              # 01《西行·迷踪》V8.4.0（已去重单页构建 + src 模块源码 + docs）
├── vangogh-solo/               # 02《拯救梵高》单人版（独立离线单页 + 6 张本地 WebP + OFL.txt）
├── vangogh-duo/                # 03《拯救梵高》双人版（独立同屏单页 + 6 张本地 WebP + OFL.txt）
└── starhop-expedition/         # 04《星跃远征：天仪突围》v11（干净 HEAD 源码 + 50 关资产 + Playwright 测试）
```

### 整理与瘦身记录

- **《西行·迷踪》**：合并去重原仓库中 4 份完全相同的 20.88 MB `index.html` 副本，保留单一离线可玩构建与完整 `src/` 模块源码、文档与 33 项 Skills 矩阵（瘦身 **62+ MB**）；独立仓库 [Potato-WU/xixing-mizong-v830](https://github.com/Potato-WU/xixing-mizong-v830) 链接保持完整兼容。
- **《拯救梵高》单/双人版**：从作品集与参赛原始材料中独立拆分为两个标准项目目录，补齐完整玩法指南、四幕拆解、实机图集与抖音官方线上码；MP4 录屏、A3 印刷海报与参赛 ZIP 不入主分支。
- **《星跃远征》v11**：基于协作上游 [le3334515-tech/starhop-expedition](https://github.com/le3334515-tech/starhop-expedition) 的干净 `HEAD` 提取 v11 五十关完整可玩版与测试脚本（约 19.1 MB），剔除临时参赛补丁及近 800 MB 历史旧版 ZIP/海报归档，同时在文档中保留经典版 v5.2.22 玄阙多人版直达链接。

---

## 本地一键启动

> 需已安装 Node.js（v18+），无需 `npm install` 任何依赖。

```bash
git clone https://github.com/Potato-WU/games.git
cd games
npm start
```

启动后在浏览器访问：
- 统一展厅：`http://127.0.0.1:4173/`
- 《西行·迷踪》V8.4.0：`http://127.0.0.1:4173/xixing-mizong/`
- 《拯救梵高》单人版：`http://127.0.0.1:4173/vangogh-solo/`
- 《拯救梵高》双人版：`http://127.0.0.1:4173/vangogh-duo/`
- 《星跃远征：天仪突围》v11：`http://127.0.0.1:4173/starhop-expedition/`

如需运行《星跃远征》的 Playwright 端到端回归测试：

```bash
cd starhop-expedition
npm install
npm test
```

---

## 开源许可与素材鸣谢

- 仓库门户、文档、工具脚本及原创代码采用 [MIT License](./LICENSE)。
- 各游戏内嵌或使用的第三方引擎（Three.js MIT）、字体（SIL OFL 1.1）、音效与像素素材（含 pimen **CC BY 4.0** 署名及各 CC0/作者条款）均完整保留原始许可与署名，详见 [`docs/CREDITS.md`](./docs/CREDITS.md)。
- 演示视频、A3 印刷海报与离线参赛压缩包的归档规范见 [`docs/RELEASES.md`](./docs/RELEASES.md)。
