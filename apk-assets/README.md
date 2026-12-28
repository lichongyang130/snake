# APK 图片资产清单（Snake Bloom）

母版由 `images/apk/*-raw.png` 生成，派生脚本：`audit/make_apk_assets.py`（可重跑）。

## 图标
| 文件 | 尺寸 | 用途 |
|---|---|---|
| `icons/icon-master-1024.png` | 1024×1024 | 图标母版（与生成原图一致） |
| `store/play-icon-512.png` | 512×512 | Google Play 商店图标 |
| `icons/legacy/icon-192.png` | 192×192 | xxxhdpi 启动器图标 |
| `icons/legacy/icon-144.png` | 144×144 | xxhdpi |
| `icons/legacy/icon-96.png` | 96×96 | xhdpi |
| `icons/legacy/icon-72.png` | 72×72 | hdpi |
| `icons/legacy/icon-48.png` | 48×48 | mdpi |
| `icons/legacy/round-icon-192.png` | 192×192（圆形 alpha） | 圆形启动器图标 |
| `icons/adaptive/foreground-432.png` | 432×432 | 自适应图标前景层 |
| `icons/adaptive/background-432.png` | 432×432 | 自适应图标背景层（纯色采样自母版深绿） |
| `icons/adaptive/monochrome-432.png` | 432×432 | Android 13+ 单色主题图标层 |
| `icons/apple-touch-180.png` | 180×180 | iOS/网页 apple-touch-icon |
| `icons/favicon-32.png` / `favicon-16.png` | 32/16 | 网页 favicon |

## 启动屏
| 文件 | 尺寸 | 用途 |
|---|---|---|
| `splash/splash-square-2732.png` | 2732×2732 | Capacitor 方形启动屏母版（工具自动生成各密度/方向） |
| `splash/splash-portrait-1536x2732.png` | 1536×2732 | 竖屏启动屏 |
| `splash/splash-landscape-2732x1536.png` | 2732×1536 | 横屏启动屏（源自 `public/43-loading-highres.png`） |

## 商店
| 文件 | 尺寸 | 用途 |
|---|---|---|
| `store/feature-graphic-1024x500.png` | 1024×500 | Google Play 横幅图 |

## 还缺（非图片母版，上架前补）
- 手机截图 1920×1080 ×4–5（对局/选关/Benefits/Daily/皮肤柜）——在模拟器或真机上从新版捕获，`audit/` 旧截图不达标。
- 打包工具本身：Capacitor（`@capacitor/core`、`@capacitor/android`、`@capacitor/assets`）+ Android SDK/Studio 签名 keystore；本仓库尚无这些配置。
- 打包前瘦身：`public/` 约 184MB，建议去掉孤儿图（`daily-art2.png`、`garden23/38/41.png`、`home-original.png`）并把全屏 PNG 转 WebP。
