# 西行·迷踪 V8.4.0 · 源码架构与模块索引

本目录归档 **《西行·迷踪》V8.4.0** 的模块化战斗动作、水墨 VFX、镜头表现、32 kHz 物理合成音效、祥云入场门面、UI 界面壳层与自动化 QA 脚本。

## 模块总览

### 1. 战斗动作、水墨特效与 32 kHz 音效（`fx840/`）

| 文件 | 职责说明 |
| --- | --- |
| [`fx840/motion840.js`](./fx840/motion840.js) | 孙悟空三段棍法 / 白骨精三段骨爪连招、疾跑、技能起手与骨骼 IK 编排 |
| [`fx840/combat-vfx.js`](./fx840/combat-vfx.js) | 骨骼实追 4× 圆弧细分单 Pass 书法水墨轨迹、八大独立 3D 玄法拓扑与定向命中反馈 |
| [`fx840/sfx840.js`](./fx840/sfx840.js) | 33 条 32 kHz 多层物理合成 WebAudio 战斗与技能音效（含 `DynamicsCompressorNode` 软限幅） |
| [`fx840/camera-feel.js`](./fx840/camera-feel.js) | 创伤震屏、动态 FOV、44–75 ms 打击/夺铃顿帧与视口速度线控制 |
| [`fx840/core.js`](./fx840/core.js) | `ridgeArts` 渲染管线核心调度、渲染状态与着色器共用工具 |
| [`fx840/wind.js`](./fx840/wind.js) | 深度写入 Fresnel 灵影残影、起跑燕尾气刃与疾跑风流 |
| [`fx840/ward.js`](./fx840/ward.js) | 古铜浮雕云雷纹金钟罩、格挡裂纹与碎铜爆散反馈 |
| [`fx840/stage.js`](./fx840/stage.js) | 夺铃/截铃双螺旋高弧飞铃尾迹与双翼破势反转光弧 |
| [`fx840/pendant.js`](./fx840/pendant.js) | 护铃期双流焰与三浮符光效 |
| [`fx840/threshold.js`](./fx840/threshold.js) | 放铃 5 响与攻守反转阈值过渡视觉反馈 |
| [`fx840/panorama.js`](./fx840/panorama.js) | 桃溪白骨岭远景与胜负定格镜头调度 |
| [`fx840/finale.js`](./fx840/finale.js) | 胜负结算定格画面与结算动画 |
| [`fx840/stride.js`](./fx840/stride.js) | 仿真侧冲刺/连招/反击遥测钩子（不改动核心规则） |
| [`fx840/motes.js`](./fx840/motes.js) | 水墨国风场景浮尘与前景氛围粒子 |
| [`fx840/screen.css`](./fx840/screen.css) | 结算版式与 WCAG 安全级动态战斗边晕样式 |

### 2. 水墨云雾入场门面（`cloud830/`）

| 文件 | 职责说明 |
| --- | --- |
| [`cloud830/cloud.js`](./cloud830/cloud.js) | 3D 东方祥云卷草入场云层拓扑 |
| [`cloud830/actors.js`](./cloud830/actors.js) | 入场双角色剪影与姿态展示 |
| [`cloud830/gate.js`](./cloud830/gate.js) | 开场云门拨开交互与过渡逻辑 |
| [`cloud830/gate.css`](./cloud830/gate.css) | 云门入场覆盖层样式 |
| [`cloud830/merge.cjs`](./cloud830/merge.cjs) | 构建期云门合并注入脚本 |

### 3. UI 壳层、样式与开源许可（`ui/`，自 V8.4.0 单页提取便于直接查阅）

| 文件 | 职责说明 |
| --- | --- |
| [`ui/shell.html`](./ui/shell.html) | 完整 HUD、大厅模式选择、触控弧键与结算弹窗 DOM 结构 |
| [`ui/styles.css`](./ui/styles.css) | 11 段完整界面/触控/结算 CSS（已剥离 430 KB Base64 字体便于阅读） |
| [`ui/licenses.txt`](./ui/licenses.txt) | 完整内嵌第三方开源许可声明（Three.js MIT 等） |

### 4. 构建与自动化验收脚本

- [`enhance840.cjs`](./enhance840.cjs)：V8.4.0 源码组装与无侵入注入器
- [`build-v840.cjs`](./build-v840.cjs)：单文件构建入口与 `vm.Script` 严格语法校验
- [`qa-v840.cjs`](./qa-v840.cjs)：Chrome / Playwright 15 帧实战峰值与音效缓冲自动回归脚本

---

## 核心升级亮点（V8.4.0）

1. **双角色三段式连招与技能专属动作（`fx840/motion840.js`）**：孙悟空三段交替棍法、低身拖棍疾跑、屈膝御云、剑指点定、高位望妖与横棍护体；白骨精三段骨爪连击、披帛惯性翻飞、伏身掠影、扬手甩链与双袖起雾。
2. **骨骼实追单 Pass 书法水墨武器轨迹（`fx840/combat-vfx.js`）**：零分配 4× 球面圆弧细分丝带追踪 `staff-top` / `staff-base` 与双手腕骨，统一 `NormalBlending` 书法飞白着色器。
3. **八大独立 3D 玄法拓扑**：三阶祥云筋斗云、火眼扫波、书法「定」字印、古铜浮雕 Fresnel 金钟罩、3D 悬链白骨追魂索、体积迷魂雾与「幻」字分身。
4. **五层定向命中反馈与 75 ms 夺铃反转高潮（`fx840/wind.js` / `pendant.js` / `stage.js`）**：深度写入 Fresnel 灵影残影、双螺旋飞铃尾迹与双翼破势反转弧光。
5. **商业级镜头表现与 32 kHz 物理合成音效（`fx840/camera-feel.js` / `sfx840.js`）**：实时衰减创伤震屏、动态 FOV、44–75 ms 顿帧与 33 条 5 种声学发生器多层合成音效。

## 实机验收基准

- **规则/地形/道具/AI 回归**：5/5 通过（含 48 局 77,010 帧 AI 对抗、14 组截铃与加时边界）。
- **音效审计**：33 条 32 kHz 合成缓冲 100% 通过（0 NaN/Inf，峰值在软限幅内）。
- **实测性能**：桌面端峰值 **185 FPS (5.40 ms, 179 draw calls)**；移动端竖屏峰值 **161.9 FPS (6.18 ms, 125 draw calls)**，`gl.getError() === 0`。
