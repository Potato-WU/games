# 星跃远征：天仪突围 · v11（Starhop Expedition）

> **在线直玩（50 关 v11 远征）**：https://potato-wu.github.io/games/starhop-expedition/  
> **源码分层架构**：[`src/README.md`](./src/README.md) · **经典版 v5.2.22 玄阙多人版**：[在线体验](https://le3334515-tech.github.io/starhop-expedition/classic/?v=5.2.22)  
> **协作上游仓库**：[le3334515-tech/starhop-expedition](https://github.com/le3334515-tech/starhop-expedition)

![星跃远征 封面](../showcase/starhop-expedition/cover.jpg)

## 作品简介

硬核哥特像素横版动作肉鸽（Web Canvas 2D，PC 键鼠 + 手机自定义多指触控双端直玩）。  
v11「十座王庭」涵盖 **5 大地貌 × 10 大关 × 5 小关 = 50 关连续远征** 与 **10 位双阶段独立王庭首领**，支持每关入口自动存档、章节/首领直达试玩、三武器连携、**0.16 s 精准格挡**与独立动作取消窗口。

| 实机演示：0.16s 精准格挡与逐帧刀光 | 实机演示：50 关终局首领 · 终蚀王庭 |
| :---: | :---: |
| ![精准格挡](../showcase/starhop-expedition/parry.jpg) | ![终局首领](../showcase/starhop-expedition/boss.jpg) |

## 五大地貌与十座王庭首领（50 关）

| 小关 | 地貌 | 大关与关底双阶段首领 |
| :---: | --- | --- |
| 1 — 10 | **沉钟修院** | 灰烬外城 / 钟狱典狱长 · 沉钟深殿 / 葬钟守望者 |
| 11 — 20 | **赤炉铸城** | 炼渣熔道 / 炉心猎兽 · 锁链铸堡 / 断链锻主 |
| 21 — 30 | **霜晶王庭** | 冰封阶庭 / 霜冠女爵 · 极寒圣库 / 裂冰巨像 |
| 31 — 40 | **瘟绿根窟** | 腐根回廊 / 孢衣主教 · 虫巢王座 / 棘壳巢后 |
| 41 — 50 | **星蚀圣域** | 星坠断桥 / 断星审判官 · 终蚀王庭 / 终蚀君王 |

## 源码与资源分离结构

已完成源码与二进制美术资源的彻底分离，并清除原 `assets/` 中 **12 个零引用历史废弃 Vite 构建产物（释放 1.99 MB）**：

```text
starhop-expedition/
├── index.html                  # 应用入口（原生 ES Modules，指向 src/game.js 与 src/styles/）
├── src/                        # 24 个原生 ES Module 核心源码 + 2 个样式表（详见 src/README.md）
│   ├── game.js / game-core.js  # 主循环、UI 大厅与核心物理仿真
│   ├── combat-*.js / monster-ai.js / encounter-rules.js / souls-*.js
│   ├── campaign-*.js / trial-map.js / forest-runtime.js / run-*.js
│   ├── hero-*.js / ashen-art.js / forest-art.js
│   └── styles/                 # base.css + souls-ui.css
├── assets/                     # 纯净像素精灵图条与背景材质（已剔除全部旧版死代码）
├── tests/                      # 10 个 Playwright / 单元测试套件（已同步更新至 src/）
├── scripts/                    # 本地服务、切帧校验与无头 50 关通关模拟脚本
├── docs/                       # v10/v11 战役与美术设计文档
└── ART-CREDITS.md              # 完整像素素材作者与许可清单（含 pimen CC BY 4.0）
```

## 操作方式

- **桌面端**：`A / D` 移动 · `Space` 跳跃/二段跳 · `J` 攻击 · `Shift` 闪避 · `F` 格挡/精准弹反 · `1 / 2 / 3` 切武器 · `Q` 觉醒 · `E` 互动 · `Esc` 暂停
- **手机端**：速度摇杆 + 多指动作键，大厅「按键设置」或暂停菜单支持自由拖动布局、调节尺寸与透明度并本地保存。

## 本地运行与自动化测试

> 本作使用原生 ES Modules，请通过 HTTP 本地服务打开（不要直接双击 `file://`）。

```bash
# 在本仓库根目录一键启动全部 4 款游戏
npm start
# 打开 http://127.0.0.1:4173/starhop-expedition/

# 无头自动化三武器试炼 & 50 关连续通关校验（零依赖）
cd starhop-expedition
node scripts/playtest-trial.mjs
node scripts/playtest-campaign.mjs

# 完整 Playwright 浏览器回归测试
npm install
npm test
```

---

[← 返回作品集首页](../README.md) · [源码架构说明](./src/README.md) · [素材与许可总览](../docs/CREDITS.md)
