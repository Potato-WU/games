# 星跃远征：天仪突围 · v11（Starhop Expedition）

> **在线直玩（50 关 v11 远征）**：https://potato-wu.github.io/games/starhop-expedition/  
> **经典版 v5.2.22 玄阙同征（多人联机）**：https://le3334515-tech.github.io/starhop-expedition/classic/?v=5.2.22  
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

## 核心动作系统与资产管线

- **三武器深度连携**：
  - **星陨短刃**：轻-轻-重三段连招、重斩破架势、绕后背击与精准反击/闪身追击强化。
  - **余烬法杖**：点按叠灼印、三连或半秒蓄力引爆范围伤害，带小幅辅助瞄准。
  - **星环飞轮**：去回程双段判定，二次按攻可主动召回并回精强化下一击。
- **严谨的判定与取消窗口**：前摇 / 有效攻击 / 收招分相，轻击收招可闪避取消、支持提前缓存输入；起手 **0.16 s** 正面精准格挡可弹反远程弹幕并打断出招。
- **原创像素资产与脚本校验**：v8–v11 批量生成 **240 帧首领/主题敌人姿态 + 164 帧余烬行者主角姿态 + 144 帧战斗特效**，全部经 Python 脚本校验透明边界、锚点对齐、非空像素与 SHA256 去重。

## 操作方式

- **桌面端**：`A / D` 移动 · `Space` 跳跃/二段跳 · `J` 攻击 · `Shift` 闪避 · `F` 格挡/精准弹反 · `1 / 2 / 3` 切武器 · `Q` 觉醒 · `E` 互动 · `Esc` 暂停
- **手机端**：速度摇杆 + 多指动作键，大厅「按键设置」或暂停菜单支持自由拖动布局、调节尺寸与透明度并本地保存。

## 本地运行与自动化测试

> 本作使用原生 ES Modules，请通过 HTTP 本地服务打开（不要直接双击 `file://`）。

```bash
# 在本仓库根目录一键启动全部 4 款游戏
npm start
# 打开 http://127.0.0.1:4173/starhop-expedition/

# 或在 starhop-expedition 目录单独启动与运行 Playwright 回归测试
cd starhop-expedition
npm start
npm install
npm test
node scripts/playtest-trial.mjs
```

## 目录瘦身说明与素材鸣谢

- 本合集目录收录干净的 **v11 核心可玩版、模块化源码、设计文档与 Playwright 测试套件**（约 19.1 MB），剔除了原开发工作区中的历史旧版大 ZIP（~498 MB）、A3 印刷海报与参赛临时脚本；经典多人版 v5.2.22 可通过上方链接直达体验。
- 完整像素素材作者、来源与许可（含 pimen **CC BY 4.0** 署名、LuizMelo / ansimuz / Pixel Frog CC0、Anokolisa / Szadi art. 条款）见 [`ART-CREDITS.md`](./ART-CREDITS.md) 与 [`docs/CREDITS.md`](../docs/CREDITS.md)。

---

[← 返回作品集首页](../README.md) · [素材与许可总览](../docs/CREDITS.md)
