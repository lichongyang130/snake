# 可爱风贪吃蛇 UI 设计稿索引（90 张）

这是一组**静态视觉概念和状态示意图**，不是游戏截图。游戏已参考其中的可爱风实装首页、对局 HUD、暂停、结算、世界选择、皮肤与道具、任务、设置、个人资料、道具指南、练习通行证和私人邀请界面；地图插画是装饰，其他游戏弹窗仍可继续完善，实机以代码和实际运行效果为准。目录保留全部单张图片；图片文字为英文，玩家名、分数、奖励数字和邀请码均为示例。

## 下载和查看

- [原始 20 张 PNG 包](../snake-cute-ui-complete-20.zip)：01–20。更早的 `snake-cute-ui-10.zip` 也保留。
- [补充 70 张 JPG 包](../snake-cute-ui-additions-21-90.zip)：21–90，附本索引和校验文件。
- 将两个压缩包按上述顺序解压到同一位置，均会放入 `snake-cute-ui/`，合并后即可按编号浏览全部 90 张；后解压的索引为最新版。
- 根目录的 01–20 PNG 仍是原始文件；为控制体积，两个旧压缩包中的 PNG 已做**无损压缩**，像素、尺寸、色彩模式与分辨率信息不变，文件字节校验值可能不同。补充包中的 21–90 与目录里的 JPG 字节完全一致。
- `SHA256SUMS.txt` 只校验 21–90。合并解压后，在 `snake-cute-ui/` 目录运行 `sha256sum -c SHA256SUMS.txt`；macOS 可用 `shasum -a 256 -c SHA256SUMS.txt`。

## 来源、尺寸与使用边界

- 01–20：保留的原始生成式 PNG 概念图。部分早期文字或布局与当前游戏不完全一致，优先参考对应的后续修订稿。
- 21–30：新增生成式 JPG，并对文字、细节做了局部修正。
- 31–90：基于前述画面和游戏现有道具图标**手工合成**的页面、关键状态及移动端布局，不是新增生成式原画。
- 63–67、79–88 是 768 × 1376 竖图，其余为 1376 × 768 横图。它们是单层图，不含可编辑分层、切图或动画。
- 34 是重置确认的视觉提案，当前游戏使用浏览器确认框；63–71 的移动暂停按钮位于顶部，实机也采用顶部布局；58、59 共用 Boss 构图并叠加提示，不是动画帧。
- 游戏当前的签到、任务、挑战、通行证、成长和奖励是**设备本地原型**，并非服务端账户或可信排行榜。经典联机房间最多 12 条蛇（其中预留 4 个机器人位置，最多 8 名人类），不含单机冒险技能、基因或 Boss；联机打开暂停菜单时比赛仍继续。
- 19 的地址是生成式示例，32、84 的 `example.invalid` 也仅为占位。实际邀请链接由当前页面地址和 `?room=` 生成；重连状态在游戏中是短暂提示，而非独立页面。
- 世界最佳分数解锁门槛：Sunny Meadow 0、Candy Garden 1,500、Coral Island 3,000、Enchanted Forest 5,000、Rainbow Skies 8,000。是否实现、文案和数据仍应以当前代码为准。
- 这组图覆盖主要页面和关键状态，但并不替代完整的生产交互规范、无障碍适配、所有异常场景、可编辑源文件和实际界面开发。

## 图目

### 01–20 · 原始概念图

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 01 | `01-home.png` | 首页和开始游戏入口；扩展版见 26 |
| 02 | `02-gameplay.png` | 单机冒险对局与两个技能槽 |
| 03 | `03-world-select.png` | 世界选择早期稿；名称和门槛以 77 为准 |
| 04 | `04-skins.png` | 皮肤商店早期稿；完整皮肤与标签见 27 |
| 05 | `05-item-guide.png` | 冒险道具指南早期稿；完整 20 种见 38 |
| 06 | `06-daily-missions.png` | 每日任务早期稿；真实任务示例见 28、49 |
| 07 | `07-daily-challenge.png` | 每日挑战入口与 Treasure Trail 示例 |
| 08 | `08-profile.png` | 设备本地资料、等级与收藏概要 |
| 09 | `09-boss-battle.png` | 单机 Boss 对战 |
| 10 | `10-results.png` | 基础结算；扩展版见 30 |
| 11 | `11-settings.png` | 设置早期稿；独立音量等设置见 40 |
| 12 | `12-starter-supplies.png` | 开始单机前的补给选择 |
| 13 | `13-weekly-challenges.png` | 每周任务入口 |
| 14 | `14-practice-pass.png` | 设备本地练习通行证 |
| 15 | `15-gene-evolution.png` | 基因进化三选一；其余基因见 39 |
| 16 | `16-rookie-guide.png` | 新手教程早期稿；完整讲解见 78 |
| 17 | `17-paused-game.png` | 单机暂停菜单 |
| 18 | `18-online-match.png` | 联机对战早期稿；人数与模式以 29 为准 |
| 19 | `19-private-invite.png` | 私人房邀请早期稿；图中地址不是真实链接 |
| 20 | `20-reconnecting.png` | 重连早期稿；实际是短暂提示，见 61、62 |

### 21–30 · 新增与修正概念图

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 21 | `21-sunny-meadow-challenge.jpg` | Sunny Meadow 单机场景与 Super Sprouts 进度示例 |
| 22 | `22-candy-garden-boss.jpg` | Candy Garden 单机场景与 Boss 冲刺提示 |
| 23 | `23-coral-island-treasure.jpg` | Coral Island 场景、减速区宝箱与技能槽 |
| 24 | `24-enchanted-forest.jpg` | Enchanted Forest 场景与磁铁效果 |
| 25 | `25-rainbow-skies.jpg` | Rainbow Skies 场景 |
| 26 | `26-complete-home.jpg` | 完整首页：单机、联机、私人房、任务及其他入口 |
| 27 | `27-skin-shop-complete.jpg` | 10 种皮肤、购买及单机试用示例 |
| 28 | `28-daily-checkin-corrected.jpg` | 七次领取周期及真实每日任务示例 |
| 29 | `29-private-online-classic.jpg` | 经典私人房联机对局；无单机技能、基因或 Boss |
| 30 | `30-solo-results-complete.jpg` | 完整单机结算、统计、本地奖励及分享 |

### 31–44 · 桌面页面与状态

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 31 | `31-online-pause.jpg` | 联机暂停：菜单打开时服务器对局继续 |
| 32 | `32-invite-link-copied.jpg` | 私人房链接复制成功反馈 |
| 33 | `33-room-unavailable.jpg` | 私人房不存在或已满的提示 |
| 34 | `34-reset-save-confirmation.jpg` | 重置本地进度确认的视觉提案 |
| 35 | `35-profile-achievements-history.jpg` | 本地资料：成就和最近对局记录 |
| 36 | `36-profile-empty.jpg` | 新玩家资料空状态 |
| 37 | `37-profile-collection.jpg` | 已发现道具与 Boss 收藏统计 |
| 38 | `38-item-guide-all-20.jpg` | 完整 20 种冒险道具指南 |
| 39 | `39-gene-efficiency-growth.jpg` | 效率、成长基因的另一个选择示例 |
| 40 | `40-settings-independent-audio.jpg` | 音乐、音效的独立开关与音量 |
| 41 | `41-supplies-full-gift-waiting.jpg` | 两个补给槽已满，签到礼物在收件箱等待 |
| 42 | `42-supply-refund.jpg` | 开局前退还一个补给的状态 |
| 43 | `43-skin-insufficient-coins.jpg` | 皮肤购买时金币不足 |
| 44 | `44-skin-purchased-equipped.jpg` | 皮肤购买成功并装备 |

### 45–62 · 结算、任务、挑战、Boss 与重连

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 45 | `45-skin-trial-result.jpg` | 单机皮肤试用结算 |
| 46 | `46-online-result.jpg` | 经典联机结算示例 |
| 47 | `47-challenge-complete.jpg` | 每日挑战完成；奖励需回到挑战页领取 |
| 48 | `48-record-arena-unlock.jpg` | 个人新纪录与新世界解锁示例 |
| 49 | `49-checkin-daily-claim-states.jpg` | 签到已领取、任务已领取／可领取／进行中 |
| 50 | `50-weekly-claimed-progress.jpg` | 周任务进度和已领取状态 |
| 51 | `51-practice-pass-claim-states.jpg` | 练习通行证的已领取／可领取／未解锁 |
| 52 | `52-challenge-super-sprouts.jpg` | 每日挑战 Super Sprouts |
| 53 | `53-challenge-rainbow-rush.jpg` | 每日挑战 Rainbow Rush |
| 54 | `54-challenge-wild-rivals.jpg` | 每日挑战 Wild Rivals |
| 55 | `55-challenge-shadow-rush.jpg` | 每日挑战 Shadow Rush |
| 56 | `56-challenge-try-again.jpg` | 挑战未达标，可在 UTC 重置前再试 |
| 57 | `57-challenge-utc-expired.jpg` | 挑战跨过 UTC 重置而过期 |
| 58 | `58-boss-dash.jpg` | Boss 冲刺警告示意 |
| 59 | `59-boss-recovery.jpg` | Boss 恢复阶段示意 |
| 60 | `60-boss-defeated.jpg` | Boss 被击败的提示 |
| 61 | `61-reconnected-resumed.jpg` | 断线后重连成功并恢复控制 |
| 62 | `62-reconnected-run-ended.jpg` | 重连后发现本局已在断线期间结束 |

### 63–78 · 移动操作、挑战及补充状态

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 63 | `63-mobile-portrait-home.jpg` | 手机竖屏首页 |
| 64 | `64-portrait-arrows-left.jpg` | 竖屏：方向键左手 |
| 65 | `65-portrait-arrows-right.jpg` | 竖屏：方向键右手 |
| 66 | `66-portrait-joystick-left.jpg` | 竖屏：摇杆左手 |
| 67 | `67-portrait-joystick-right.jpg` | 竖屏：摇杆右手 |
| 68 | `68-landscape-arrows-left.jpg` | 横屏：方向键左手 |
| 69 | `69-landscape-arrows-right.jpg` | 横屏：方向键右手 |
| 70 | `70-landscape-joystick-left.jpg` | 横屏：摇杆左手 |
| 71 | `71-landscape-joystick-right.jpg` | 横屏：摇杆右手 |
| 72 | `72-online-connecting.jpg` | 在线连接中的首页状态 |
| 73 | `73-challenge-treasure-trail.jpg` | 每日挑战 Treasure Trail |
| 74 | `74-skin-owned-not-equipped.jpg` | 皮肤已拥有但尚未装备 |
| 75 | `75-challenge-reward-claimable.jpg` | 每日挑战奖励可领取 |
| 76 | `76-challenge-reward-claimed.jpg` | 每日挑战奖励已领取 |
| 77 | `77-world-select-correct-names.jpg` | 修正后的五世界名称与最佳分数门槛 |
| 78 | `78-rookie-guide-complete.jpg` | 完整新手指南：操作、加速、道具、进化和 Boss |

### 79–90 · 移动页面与异常状态

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 79 | `79-mobile-portrait-missions.jpg` | 手机竖屏每日签到及任务 |
| 80 | `80-mobile-portrait-settings.jpg` | 手机竖屏设置 |
| 81 | `81-mobile-portrait-skin-shop.jpg` | 手机竖屏皮肤商店 |
| 82 | `82-mobile-portrait-result.jpg` | 手机竖屏单机结算 |
| 83 | `83-mobile-portrait-pause.jpg` | 手机竖屏单机暂停 |
| 84 | `84-mobile-portrait-invite.jpg` | 手机竖屏私人房邀请，背景为经典联机 |
| 85 | `85-mobile-portrait-worlds.jpg` | 手机竖屏世界选择 |
| 86 | `86-mobile-portrait-profile.jpg` | 手机竖屏本地资料空状态 |
| 87 | `87-mobile-portrait-item-guide.jpg` | 手机竖屏冒险道具指南 |
| 88 | `88-mobile-portrait-practice-pass.jpg` | 手机竖屏本地练习通行证 |
| 89 | `89-challenge-check-device-clock.jpg` | 设备时钟回拨导致每日挑战暂不可用 |
| 90 | `90-mission-reward-save-failed.jpg` | 任务奖励保存失败的提示；仍可重试领取 |
