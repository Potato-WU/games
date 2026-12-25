# 西行·迷踪对应游戏建模 Skills

这份清单针对《西行·迷踪》的角色、白骨岭场景、战斗表现、声音反馈和 GitHub 网页发布整理。建议按阶段调用，不要一次让所有技能同时修改同一个文件。

## 1. 角色与怪物

| 目标 | Skills | 交付物 |
|---|---|---|
| 悟空、白骨精、八戒、沙僧、唐僧造型 | `$blender-sculpting` | 高模、轮廓修正、面部比例 |
| 游戏低模和手机面数 | `$blender-retopology-uv` | 近/中/远三档网格、UV |
| 骨骼与跑步、攻击、受击 | `$blender-character-rigging`、`$blender-animation` | Rig、动作循环、GLB 动画 |
| 白骨精四相和表情 | `$blender-facial-shapekeys` | 眨眼、张嘴、显形表情 |
| 袍服、披帛、护甲 | `$blender-clothing` | 不穿模的衣物网格 |
| 发丝和蛛腿装饰 | `$blender-hair-grooming` | 游戏发片、低成本毛发 |

## 2. 白骨岭与桃溪山谷

| 目标 | Skills | 交付物 |
|---|---|---|
| 山谷、洞窟、寺庙、桥、井、铃台 | `$blender-environment-kits`、`$blender-scene-setup` | 可复用模块、场景层级 |
| 山体、道路、河谷和植被 | `$blender-geometry-nodes`、`$procedural-terrains` | 固定种子地形、植被实例、LOD |
| 水面、倒影、涟漪 | `$threejs-water` | Three.js 水面模块 |
| 建筑与石材道具 | `$blender-hardsurface-modeling` | 倒角、模块拼接、道具套件 |

## 3. 材质、灯光和特效

| 目标 | Skills | 交付物 |
|---|---|---|
| 石头、木头、金属铃、布料 | `$blender-pbr-materials` | Base Color、Roughness、Metallic |
| 贴图压缩和细节转移 | `$blender-texture-baking` | AO、法线、烘焙贴图 |
| 国风水墨和白骨冷色氛围 | `$blender-stylized-npr`、`$blender-lighting-lookdev` | 风格化灯光、描边方案 |
| 挥棍、命中、夺铃、显形 | `$threejs-aaa-vfx-builder`、`$game-feel` | 粒子、残影、镜头震动、命中停顿 |
| 金铃、冲刺、技能音效 | `$build-game-audio-feedback` | 事件音效、混音层、音量策略 |

## 4. 游戏接入与性能

| 目标 | Skills | 交付物 |
|---|---|---|
| 第三人称移动和镜头 | `$three-player-controller`、`$build-game-camera-controls` | 移动、跟随、镜头遮挡处理 |
| 战斗与敌人行为 | `$design-action-combat`、`$tune-enemy-ai`、`$game-ai` | 攻击窗口、受击反馈、追逃决策 |
| 手机触控和 HUD | `$build-mobile-threejs-games`、`$input-systems`、`$threejs-game-ui-designer` | 摇杆、技能按钮、响应式 HUD |
| 网页性能 | `$threejs-aaa-graphics-builder`、`$threejs-debug-profiler` | Draw Call、帧时间、材质和阴影预算 |
| GLB 导出与回读 | `$blender-export-pipelines` | 可加载 GLB、纹理路径、动画检查 |
| 最终模型验收 | `$blender-asset-qa`、`$threejs-qa-release`、`$web-game-playtest` | QA 报告、网页试玩、发布包 |

## 5. 推荐执行顺序

1. `$blender-asset-qa` 先检查现有模型并保留原件。
2. `$blender-sculpting`、`$blender-retopology-uv` 重做角色轮廓和低模。
3. `$blender-character-rigging`、`$blender-animation` 制作攻击、受击和追逃动作。
4. `$blender-environment-kits`、`$procedural-terrains` 整理白骨岭模块和地形。
5. `$blender-pbr-materials`、`$blender-texture-baking` 完成材质和贴图。
6. `$blender-lighting-lookdev`、`$blender-stylized-npr` 统一国风视觉。
7. `$threejs-aaa-vfx-builder`、`$game-feel` 加入命中停顿、镜头震动、残影和粒子。
8. `$build-game-audio-feedback` 接入金铃、挥棍、命中和入场声音。
9. `$blender-game-optimization`、`$threejs-debug-profiler` 做 LOD、贴图和帧率预算。
10. `$blender-export-pipelines`、`$blender-asset-qa`、`$threejs-qa-release` 导出、回读并发布。

## 6. 当前项目的验收门槛

- 角色 GLB 必须保留骨骼、动作和材质，不接受只剩静态网格的导出。
- 近景角色优先保证脸、手、武器和剪影，中远景使用 LOD。
- 场景模块不得出现悬空、穿地、法线反转和贴图丢失。
- 手机目标优先检查首屏加载、同屏角色数、透明粒子数量、阴影和 Draw Call。
- 每次升级都保留上一版包，记录构建版本和测试范围。

## 可直接复制的总指令

> 用 `$blender-asset-qa` 检查《西行·迷踪》现有角色和白骨岭场景，保留原件。然后用 `$blender-sculpting`、`$blender-retopology-uv`、`$blender-character-rigging`、`$blender-animation` 完成角色精修，用 `$blender-environment-kits`、`$procedural-terrains` 完成白骨岭场景模块，用 `$blender-pbr-materials`、`$blender-texture-baking`、`$blender-lighting-lookdev` 统一材质和灯光。接着用 `$threejs-aaa-vfx-builder`、`$game-feel`、`$build-game-audio-feedback` 强化挥棍、命中、夺铃和白骨精显形。最后用 `$blender-game-optimization`、`$blender-export-pipelines`、`$threejs-qa-release` 导出 GLB、回读、做网页性能检查并保留旧版本。
