# 仓库瘦身策略与大体量附件归档说明

为保证 Git 克隆速度流畅、零 Git LFS 门槛且符合 GitHub Pages 静态托管最佳实践，本仓库主分支（`main`）严格执行以下入库标准：

## 保留在主分支的内容

1. **直接可玩的 Web 构建与源码**：4 款游戏的完整运行时文件、`index.html`、核心 JS/CSS、必要纹理与模块化源码。
2. **轻量化文档与测试**：总览与单品 `README.md`、架构说明、素材许可清单（`CREDITS.md` / `ART-CREDITS.md` / `OFL.txt`）与自动化回归测试脚本。
3. **精选展示素材 (`showcase/`)**：经压缩优化的封面图、实机关键帧截图与抖音官方线上码，总大小约 2.4 MB。

## 不进入主分支的大体量附件

以下文件已通过 `.gitignore` 排除，避免仓库历史膨胀：

| 类型 | 典型文件 | 原体积参考 | 推荐托管方式 |
| --- | --- | --- | --- |
| 演示录屏 | `演示视频.mp4` | 8–14 MB / 个 | GitHub Releases 附件或 B 站/抖音链接 |
| 印刷级海报 | `海报A3.pdf` / `poster/` | 4–172 MB | GitHub Releases 附件 |
| 赛事离线归档包 | `wind_solo.zip` / `wind_duo.zip` / 参赛包 ZIP | 7–100+ MB | GitHub Releases 附件 |
| 历史旧版全量压缩包 | `starhop-expedition/classic/*.zip` | ~498 MB | 保留在原上游仓库或 Releases |
| 重复构建副本 | `xixing-mizong` 重复的 `mobile/index.html` 与 `docs/index.html` | 62+ MB | 已合并去重为单一自适应入口 |

如需对外分发离线 ZIP、A3 印刷海报或演示视频，建议在 GitHub 仓库右侧 **Releases → Draft a new release** 上传对应版本附件，并在 README 中附上直链。
