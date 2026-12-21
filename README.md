# SNAKE BLOOM · 原生 Android 工程

把设计稿（`snake bloom` 启动页）做成可直接编译的 **Kotlin + Jetpack Compose** 原生工程：冷启动闪屏 → 品牌闪屏 → 大厅主界面（1:1 还原）→ 玩法占位页。

![主界面](docs/preview-home.jpg)

## 快速开始

```bash
# Android Studio Ladybug+ / JDK 17
# File → Open → 选择本仓库根目录 → 等待 Gradle Sync → Run 'app'

./gradlew assembleDebug     # app/build/outputs/apk/debug/app-debug.apk
```

**不装 Android Studio 也想看效果**：浏览器打开 [`preview/index.html`](preview/index.html)（或用任意静态服务器，例如 `python3 -m http.server` 后访问 `/preview/index.html`）。预览页与 Compose 代码共用同一套布局参数与同一批素材，按钮、弹窗、金币都能点。

## 文档

- 📘 完整方案（技术选型 / 启动链路 / 图层与布局算法 / 素材流水线 / 出包与验收 / Roadmap）：[`docs/方案.md`](docs/方案.md)
- 🖼 素材清单：[`docs/assets-inventory.png`](docs/assets-inventory.png)
- 🎨 素材流水线脚本：[`art_src/process_assets.py`](art_src/process_assets.py)（白底 AI 图 → 透明 WebP，可重跑）

## 工程结构

```
app/src/main/java/com/snakebloom/game/
├── MainActivity.kt            # installSplashScreen + enableEdgeToEdge
├── data/PlayerRepository.kt   # 昵称 / 等级 / 金币 / 设置项存档
└── ui/
    ├── AppRoot.kt             # splash → home → play
    ├── splash/                # 品牌闪屏动画
    ├── home/                  # 大厅主界面（HomeScreen + HomeTopBar）
    ├── components/            # PressableImage（图片按钮：回弹 + 触感）
    └── theme/                 # 色板 / Fredoka 字体 / Material3 主题
app/src/main/res/
├── drawable-nodpi/            # 8 张拆层美术（WebP，共 688 KB）
├── drawable/                  # 矢量闪屏标记、启动图标前景
├── font/                      # Fredoka Regular / SemiBold（OFL 1.1）
└── values/                    # colors / strings / themes
```

## 已实现

- ✅ 三层启动链路（系统闪屏 → 品牌闪屏 → 大厅入场动画），冷启动无白屏
- ✅ 大厅 1:1 还原：HUD（头像/昵称/等级条/金币）、Logo、角色、叶子 PLAY、每日挑战、设置
- ✅ 按压回弹 + 触感反馈、待机呼吸/漂浮动效、Snackbar、设置弹窗、金币弹窗（含持久化）
- ✅ 全屏沉浸 + 安全区适配，按可用空间比例布局，多尺寸构图一致
- ⬜ 贪吃蛇玩法、音效、每日挑战、商店（见 `docs/方案.md` Roadmap）

## 说明

`docs/方案.md` 第 12 节记录了已知限制：本仓库的 Kotlin 代码尚未在编译环境里跑过（该沙箱无 JDK / Android SDK），首次请在本地 `./gradlew assembleDebug` 验证一遍。
