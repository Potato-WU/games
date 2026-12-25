# 拯救梵高 · 双人版（Saving Van Gogh — Co-op）

> **浏览器在线直玩**：https://potato-wu.github.io/games/vangogh-duo/  
> **模块化源码目录**：[`src/`](./src/README.md)（支持 `npm run build` 字节级重建 `index.html`）  
> **抖音互动空间正式上线 ID**：`ttf8708ecd66072bbb21`

![拯救梵高双人版 同屏送风实机](../showcase/vangogh-duo/cover.jpg)

## 作品简介

如果画廊里的小邮差能走出画框，和你一起跑进麦田呢？  
《拯救梵高》双人同屏协作版：孩子与小邮差在展厅相遇、挥手、互换围巾，两人**共用一部横屏手机（无需建房或联网）**左右分屏并肩跑进《麦田与丝柏》，在麦浪间互按「送风」帮助落后的伙伴加速，穿过终点后定格专属双人合影与并肩数据；独自体验时也可随时切换「电脑同行」。

| 展厅相遇 · 挥手与换围巾 | 终点定格 · 双人合影 | 结算卡片 · 并肩时长与送风统计 |
| :---: | :---: | :---: |
| ![展厅挥手](../showcase/vangogh-duo/wave.jpg) | ![终点合影](../showcase/vangogh-duo/photo.jpg) | ![双人结算](../showcase/vangogh-duo/result.jpg) |

## 核心玩法与操作

1. **选择同伴**：横屏打开后，在画廊左上角点击「选择同伴」，自由切换 **「同屏双人」**（两位玩家共用一台设备）或 **「电脑同行」**（单人体验）。
2. **画廊互动与入画**：在展厅挥手、走动或换围巾，选中第一幅《麦田与丝柏》点击「一起入画」（其余三幅名画提供看画与读信路线）。
3. **左右分屏同屏共跑**：
   - **左半屏**：操控孩子（左右拖动转向、轻触跳跃、按住滑翔）
   - **右半屏**：操控小邮差（左右拖动转向、轻触跳跃、按住滑翔）
   - **互助「送风」**：沿麦浪收集金彩、借白色旋风起飞；当送风按钮就绪时，点击各自的「送风」为伙伴吹起一阵顺风加速。
4. **终点留影**：抵达终点展示先后顺序、各自得分、并肩时长、互助送风次数与专属合影，支持保存合影或一键重玩。

## 抖音扫码真机体验

<img src="../showcase/vangogh-duo/qr-douyin.png" alt="拯救梵高双人版抖音线上码" width="160" />

## 源码结构与可复现构建

所有源码已从单页产物中按功能清晰拆分为可读模块（与单人版共享的 Three.js r160 与音效库由 Git 自动去重）；根目录 `index.html` 可通过零依赖脚本 100% 字节级复现（SHA-256 一致）：

```text
vangogh-duo/
├── index.html                  # 生产离线单页（0 外部网络请求，可由 npm run build 重建）
├── package.json                # npm run build / npm run verify
├── scripts/
│   └── build.mjs               # 零依赖确定性构建与 SHA-256 校验脚本
├── src/                        # 完整可读模块化源码（详见 src/README.md）
│   ├── index.template.html     # HTML 骨架
│   ├── styles/                 # 8 个业务/双人分屏样式 + 2 个独立隔离字体 CSS
│   ├── vendor/three.r160.min.js
│   ├── assets/soundbank.js     # 独立隔离的内嵌 Ogg 音效库
│   ├── game/                   # 11 个按功能拆分的原生 JS 源码模块（含小邮差、双人分屏与送风）
│   └── douyin-bridge.js        # 抖音互动空间开放能力桥接
├── media/                      # 6 张本地 WebP 画作纹理
└── OFL.txt                     # SIL Open Font License 1.1
```

```bash
cd vangogh-duo
npm run verify   # 校验 src/ 重建产物与 index.html 字节级完全一致
npm run build    # 修改 src/ 后重新打包离线单页 index.html
```

---

[← 返回作品集首页](../README.md) · [源码架构说明](./src/README.md) · [切换到单人四幕版 →](../vangogh-solo/README.md)
