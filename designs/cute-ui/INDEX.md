# 可爱风贪吃蛇 UI 设计稿与还原清单

这是一组**静态视觉概念和状态示意图**，不是游戏截图。游戏已有可操作的首页、对局、暂停、结算、世界选择、皮肤与道具、任务、设置、个人资料、道具指南、练习通行证和私人邀请界面，但已有功能不等于逐张完成视觉还原。图片中的玩家名、分数、奖励数字和邀请码均为示例，实际界面应使用真实游戏状态。

## 数量与当前进度

按当前目录中的独立设计图文件统计，共 **93 张**：编号 **01–90 共 90 张**，另有后续确认的 3 张新版选稿。不重复计算压缩包里的同一图片，也不计算程序中拆分出的角色、按钮等素材。

| 后续选定的新版 | 对应内容 | 当前进度 |
| --- | --- | --- |
| [homepage-render.jpg](homepage-render.jpg) | 首页 | 已根据选稿实装真实界面 |
| [rookie-guide-render.jpg](rookie-guide-render.jpg) | 新手引导 | 已根据选稿实装，可开始、跳过和重看 |
| [adventure-gameplay-render.jpg](adventure-gameplay-render.jpg) | Sunny Meadow 单机对局 | 已根据选稿实装真实对局、状态和控制 |

编号的 90 张包含旧版、修订稿、同一页面的不同状态和移动端适配图；**尚没有 90 张逐张完成视觉验收的记录**，但其中不少页面或功能已经实现，因此不能把它们算作 90 个尚未开发的独立页面。后续应按组对照、核验并完善；已选定的新版与早期概念冲突时，优先采用新版。单层概念图不是可编辑分层稿，重建后应验收视觉及真实交互，而不是把整张图当成页面。

## 配套素材分组（编号图共 90 张）

每个编号在本表只统计一次；详情和单张链接见下方“图目”。状态、设备尺寸和多种旧稿属于同一界面的不同场景，不应视作独立业务功能。

| 组别 | 数量 | 编号 | 主要内容与现状 |
| --- | ---: | --- | --- |
| 首页与新手引导 | 5 | 01、16、26、63、78 | 首页、完整入口、竖屏与教程；已有后续选定的新稿 |
| 单机对局与操作 | 9 | 02、64–71 | 对局及横竖屏左右手方向键、摇杆；已有后续选定的新稿和可操作控件 |
| 世界选择 | 3 | 03、77、85 | 已依据 77 桌面修订稿及 85 竖屏稿实装并测试；03 为早期构图参考 |
| 皮肤商店 | 6 | 04、27、43、44、74、81 | 已依据 27 桌面稿、43/44/74 状态图及 81 竖屏稿实装并测试；04 为早期构图参考 |
| 道具指南与开局补给 | 6 | 05、12、38、41、42、87 | 已依据 38、41、42 及 87 实装并测试；05、12 为早期构图参考 |
| 签到与任务 | 7 | 06、13、28、49、50、79、90 | 已对照 28、49、50、79、90 重建并测试；06、13 为早期参考 |
| 每日挑战 | 12 | 07、47、52–57、73、75、76、89 | 已对照规则页、奖励及结果提示并测试；通用结算页视觉仍归结算组 |
| 个人资料 | 5 | 08、35–37、86 | 已对照桌面、成就、记录、收藏、空状态与竖屏实现并测试 |
| Boss 对战 | 4 | 09、58–60 | 已对照真实血量、冲刺、恢复和击败奖励实现并测试 |
| 对局结算 | 6 | 10、30、45、46、48、82 | 已对照单机、试用、联机、新纪录与竖屏结算实现并测试 |
| 设置与重置 | 4 | 11、34、40、80 | 设置、独立音量、重置确认、竖屏；34 目前是视觉提案 |
| 练习通行证 | 3 | 14、51、88 | 通行证及不同领取状态、竖屏 |
| 基因进化 | 2 | 15、39 | 进化三选一与更多基因示例 |
| 暂停 | 3 | 17、31、83 | 单机暂停、联机暂停、竖屏 |
| 联机与私人房 | 10 | 18–20、29、32、33、61、62、72、84 | 经典联机、邀请、复制、房间不可用、连接与重连 |
| 五世界对局场景 | 5 | 21–25 | 草地、糖果、珊瑚、森林、天空的对局和相关效果 |

世界选择这一组已完成本轮实现：桌面使用浮岛地图，手机使用可滚动卡片；世界名称、五档解锁分数、选中状态和存档均来自游戏，包含键盘及模拟触屏回归。03 是早期概念，77 修正名称和门槛，85 是移动端配套图。

皮肤商店这一组已完成本轮实现：桌面使用 27 的房间和收藏架构图，手机采用 81 的可滚动卡片；43 的金币不足、44 的购买并装备、74 的已拥有未装备均接入真实状态。10 款皮肤的 ID、价格、余额、试玩、装备和本地存档沿用游戏数据，写入失败会回滚。收藏卡及大图为概念插画，与游戏贴图可能不同；可展开的 IN-GAME LOOK 使用真实对局皮肤素材。04 为早期构图参考，补给入口仍可操作。

道具指南与开局补给这一组已完成本轮实现：桌面按 38 重建可选择的 20 道具书页，竖屏按 87 使用可滚动列表并展开真实效果；指南仅恢复它自己暂停的单机对局。补给界面对照 41 的满槽及礼物等待和 42 的退款状态，沿用真实金币、45/40/40 价格、两个槽位、已购补给优先及礼物补空槽规则和本地事务回滚。九种视口、键盘与模拟触屏已回归；模拟触屏不等于真机验收。

签到与任务这一组已完成本轮实现：桌面参照 28/49 的糖果花园、七次签到及领取状态，周任务对照 50，竖屏对照 79，保存失败对照 90；背景和奶油框为独立装饰，签到奖励、每日/周任务、UTC 重置、设备时钟、领取及失败重试均来自真实本地逻辑。七次奖励、Pink Cat 补偿、礼物、键盘、九种视口及模拟触屏已回归；模拟触屏不等于真机验收。

每日挑战这一组已完成本轮规则页和状态实现：对照 52–55、73、75、76、89 重建可操作挑战面板，47、56、57 的完成、重试和过期文案接入真实结算；07 是早期构图参考。五种 UTC 规则、真实对局结果、一次性领取、重玩、时钟回退和换日保存失败重试已回归。通用结算页的整体视觉仍在后续“对局结算”组处理；设备本地模拟不代表可信赛事。

个人资料这一组已完成本轮实现：桌面参考 08、35–37 的夜间花园与资料面板，竖屏参考 86，空记录和未发现收藏使用真实空状态。等级、经验、六项成就、20 种道具、Boss 遭遇、最近对局、皮肤和统计均来自设备本地存档；插画为装饰，不冒充已装备皮肤。九种视口、键盘、模拟触屏和真实对局写入及重载已回归。

Boss 对战这一组已完成本轮实现：参考 09、58、59 重建可随真实蛇身移动的紫色 Boss 和实时血量、预警、冲刺、恢复提示；60 的击败分数来自真实配置并保留进化奖励。碰撞、短暂无敌、八次命中、击败后奖励及九种视口已测试，手机为模拟触屏；联机没有单机 Boss。

对局结算这一组已完成本轮视觉实现：参考 30、45、46、48 和 82，以独立装饰背景和真实数据重建结算；试玩不解锁皮肤、联机名次仅限房间、不可用的单机字段显示 N/A。真实单机死亡、奖励分解、记录与世界解锁、试玩重开、挑战文案、按钮及九种视口已测试；联机权威结算由既有服务端专项验证。短屏保留详情滚动提示及始终可见的操作按钮。

上述各组素材都经拆分和重建，并非整张静态图或逐像素相同。其余组继续以修订稿和配套设备图为单位，检查真实数据、操作及响应式布局；尚未对照验收的编号不应标记为逐张完成。

## 下载和查看

- [原始 20 张 PNG 包](../snake-cute-ui-complete-20.zip)：01–20。更早的 `snake-cute-ui-10.zip` 也保留。
- [补充 70 张 JPG 包](../snake-cute-ui-additions-21-90.zip)：21–90，附打包时的索引和校验文件。
- 将两个压缩包按上述顺序解压到同一位置，均会放入 `snake-cute-ui/`，合并后即可按编号浏览全部 90 张；进度以本目录的更新索引为准，3 张后续选稿不在这两个包内。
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
| 01 | [01-home.png](01-home.png) | 首页和开始游戏入口；扩展版见 26 |
| 02 | [02-gameplay.png](02-gameplay.png) | 单机冒险对局与两个技能槽 |
| 03 | [03-world-select.png](03-world-select.png) | 世界选择早期稿；名称和门槛以 77 为准 |
| 04 | [04-skins.png](04-skins.png) | 皮肤商店早期稿；完整皮肤与标签见 27 |
| 05 | [05-item-guide.png](05-item-guide.png) | 冒险道具指南早期稿；完整 20 种见 38 |
| 06 | [06-daily-missions.png](06-daily-missions.png) | 每日任务早期稿；真实任务示例见 28、49 |
| 07 | [07-daily-challenge.png](07-daily-challenge.png) | 每日挑战入口与 Treasure Trail 示例 |
| 08 | [08-profile.png](08-profile.png) | 设备本地资料、等级与收藏概要 |
| 09 | [09-boss-battle.png](09-boss-battle.png) | 单机 Boss 对战 |
| 10 | [10-results.png](10-results.png) | 基础结算；扩展版见 30 |
| 11 | [11-settings.png](11-settings.png) | 设置早期稿；独立音量等设置见 40 |
| 12 | [12-starter-supplies.png](12-starter-supplies.png) | 开始单机前的补给选择 |
| 13 | [13-weekly-challenges.png](13-weekly-challenges.png) | 每周任务入口 |
| 14 | [14-practice-pass.png](14-practice-pass.png) | 设备本地练习通行证 |
| 15 | [15-gene-evolution.png](15-gene-evolution.png) | 基因进化三选一；其余基因见 39 |
| 16 | [16-rookie-guide.png](16-rookie-guide.png) | 新手教程早期稿；完整讲解见 78 |
| 17 | [17-paused-game.png](17-paused-game.png) | 单机暂停菜单 |
| 18 | [18-online-match.png](18-online-match.png) | 联机对战早期稿；人数与模式以 29 为准 |
| 19 | [19-private-invite.png](19-private-invite.png) | 私人房邀请早期稿；图中地址不是真实链接 |
| 20 | [20-reconnecting.png](20-reconnecting.png) | 重连早期稿；实际是短暂提示，见 61、62 |

### 21–30 · 新增与修正概念图

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 21 | [21-sunny-meadow-challenge.jpg](21-sunny-meadow-challenge.jpg) | Sunny Meadow 单机场景与 Super Sprouts 进度示例 |
| 22 | [22-candy-garden-boss.jpg](22-candy-garden-boss.jpg) | Candy Garden 单机场景与 Boss 冲刺提示 |
| 23 | [23-coral-island-treasure.jpg](23-coral-island-treasure.jpg) | Coral Island 场景、减速区宝箱与技能槽 |
| 24 | [24-enchanted-forest.jpg](24-enchanted-forest.jpg) | Enchanted Forest 场景与磁铁效果 |
| 25 | [25-rainbow-skies.jpg](25-rainbow-skies.jpg) | Rainbow Skies 场景 |
| 26 | [26-complete-home.jpg](26-complete-home.jpg) | 完整首页：单机、联机、私人房、任务及其他入口 |
| 27 | [27-skin-shop-complete.jpg](27-skin-shop-complete.jpg) | 10 种皮肤、购买及单机试用示例 |
| 28 | [28-daily-checkin-corrected.jpg](28-daily-checkin-corrected.jpg) | 七次领取周期及真实每日任务示例 |
| 29 | [29-private-online-classic.jpg](29-private-online-classic.jpg) | 经典私人房联机对局；无单机技能、基因或 Boss |
| 30 | [30-solo-results-complete.jpg](30-solo-results-complete.jpg) | 完整单机结算、统计、本地奖励及分享 |

### 31–44 · 桌面页面与状态

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 31 | [31-online-pause.jpg](31-online-pause.jpg) | 联机暂停：菜单打开时服务器对局继续 |
| 32 | [32-invite-link-copied.jpg](32-invite-link-copied.jpg) | 私人房链接复制成功反馈 |
| 33 | [33-room-unavailable.jpg](33-room-unavailable.jpg) | 私人房不存在或已满的提示 |
| 34 | [34-reset-save-confirmation.jpg](34-reset-save-confirmation.jpg) | 重置本地进度确认的视觉提案 |
| 35 | [35-profile-achievements-history.jpg](35-profile-achievements-history.jpg) | 本地资料：成就和最近对局记录 |
| 36 | [36-profile-empty.jpg](36-profile-empty.jpg) | 新玩家资料空状态 |
| 37 | [37-profile-collection.jpg](37-profile-collection.jpg) | 已发现道具与 Boss 收藏统计 |
| 38 | [38-item-guide-all-20.jpg](38-item-guide-all-20.jpg) | 完整 20 种冒险道具指南 |
| 39 | [39-gene-efficiency-growth.jpg](39-gene-efficiency-growth.jpg) | 效率、成长基因的另一个选择示例 |
| 40 | [40-settings-independent-audio.jpg](40-settings-independent-audio.jpg) | 音乐、音效的独立开关与音量 |
| 41 | [41-supplies-full-gift-waiting.jpg](41-supplies-full-gift-waiting.jpg) | 两个补给槽已满，签到礼物在收件箱等待 |
| 42 | [42-supply-refund.jpg](42-supply-refund.jpg) | 开局前退还一个补给的状态 |
| 43 | [43-skin-insufficient-coins.jpg](43-skin-insufficient-coins.jpg) | 皮肤购买时金币不足 |
| 44 | [44-skin-purchased-equipped.jpg](44-skin-purchased-equipped.jpg) | 皮肤购买成功并装备 |

### 45–62 · 结算、任务、挑战、Boss 与重连

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 45 | [45-skin-trial-result.jpg](45-skin-trial-result.jpg) | 单机皮肤试用结算 |
| 46 | [46-online-result.jpg](46-online-result.jpg) | 经典联机结算示例 |
| 47 | [47-challenge-complete.jpg](47-challenge-complete.jpg) | 每日挑战完成；奖励需回到挑战页领取 |
| 48 | [48-record-arena-unlock.jpg](48-record-arena-unlock.jpg) | 个人新纪录与新世界解锁示例 |
| 49 | [49-checkin-daily-claim-states.jpg](49-checkin-daily-claim-states.jpg) | 签到已领取、任务已领取／可领取／进行中 |
| 50 | [50-weekly-claimed-progress.jpg](50-weekly-claimed-progress.jpg) | 周任务进度和已领取状态 |
| 51 | [51-practice-pass-claim-states.jpg](51-practice-pass-claim-states.jpg) | 练习通行证的已领取／可领取／未解锁 |
| 52 | [52-challenge-super-sprouts.jpg](52-challenge-super-sprouts.jpg) | 每日挑战 Super Sprouts |
| 53 | [53-challenge-rainbow-rush.jpg](53-challenge-rainbow-rush.jpg) | 每日挑战 Rainbow Rush |
| 54 | [54-challenge-wild-rivals.jpg](54-challenge-wild-rivals.jpg) | 每日挑战 Wild Rivals |
| 55 | [55-challenge-shadow-rush.jpg](55-challenge-shadow-rush.jpg) | 每日挑战 Shadow Rush |
| 56 | [56-challenge-try-again.jpg](56-challenge-try-again.jpg) | 挑战未达标，可在 UTC 重置前再试 |
| 57 | [57-challenge-utc-expired.jpg](57-challenge-utc-expired.jpg) | 挑战跨过 UTC 重置而过期 |
| 58 | [58-boss-dash.jpg](58-boss-dash.jpg) | Boss 冲刺警告示意 |
| 59 | [59-boss-recovery.jpg](59-boss-recovery.jpg) | Boss 恢复阶段示意 |
| 60 | [60-boss-defeated.jpg](60-boss-defeated.jpg) | Boss 被击败的提示 |
| 61 | [61-reconnected-resumed.jpg](61-reconnected-resumed.jpg) | 断线后重连成功并恢复控制 |
| 62 | [62-reconnected-run-ended.jpg](62-reconnected-run-ended.jpg) | 重连后发现本局已在断线期间结束 |

### 63–78 · 移动操作、挑战及补充状态

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 63 | [63-mobile-portrait-home.jpg](63-mobile-portrait-home.jpg) | 手机竖屏首页 |
| 64 | [64-portrait-arrows-left.jpg](64-portrait-arrows-left.jpg) | 竖屏：方向键左手 |
| 65 | [65-portrait-arrows-right.jpg](65-portrait-arrows-right.jpg) | 竖屏：方向键右手 |
| 66 | [66-portrait-joystick-left.jpg](66-portrait-joystick-left.jpg) | 竖屏：摇杆左手 |
| 67 | [67-portrait-joystick-right.jpg](67-portrait-joystick-right.jpg) | 竖屏：摇杆右手 |
| 68 | [68-landscape-arrows-left.jpg](68-landscape-arrows-left.jpg) | 横屏：方向键左手 |
| 69 | [69-landscape-arrows-right.jpg](69-landscape-arrows-right.jpg) | 横屏：方向键右手 |
| 70 | [70-landscape-joystick-left.jpg](70-landscape-joystick-left.jpg) | 横屏：摇杆左手 |
| 71 | [71-landscape-joystick-right.jpg](71-landscape-joystick-right.jpg) | 横屏：摇杆右手 |
| 72 | [72-online-connecting.jpg](72-online-connecting.jpg) | 在线连接中的首页状态 |
| 73 | [73-challenge-treasure-trail.jpg](73-challenge-treasure-trail.jpg) | 每日挑战 Treasure Trail |
| 74 | [74-skin-owned-not-equipped.jpg](74-skin-owned-not-equipped.jpg) | 皮肤已拥有但尚未装备 |
| 75 | [75-challenge-reward-claimable.jpg](75-challenge-reward-claimable.jpg) | 每日挑战奖励可领取 |
| 76 | [76-challenge-reward-claimed.jpg](76-challenge-reward-claimed.jpg) | 每日挑战奖励已领取 |
| 77 | [77-world-select-correct-names.jpg](77-world-select-correct-names.jpg) | 修正后的五世界名称与最佳分数门槛 |
| 78 | [78-rookie-guide-complete.jpg](78-rookie-guide-complete.jpg) | 完整新手指南：操作、加速、道具、进化和 Boss |

### 79–90 · 移动页面与异常状态

| 编号 | 文件 | 内容 |
| --- | --- | --- |
| 79 | [79-mobile-portrait-missions.jpg](79-mobile-portrait-missions.jpg) | 手机竖屏每日签到及任务 |
| 80 | [80-mobile-portrait-settings.jpg](80-mobile-portrait-settings.jpg) | 手机竖屏设置 |
| 81 | [81-mobile-portrait-skin-shop.jpg](81-mobile-portrait-skin-shop.jpg) | 手机竖屏皮肤商店 |
| 82 | [82-mobile-portrait-result.jpg](82-mobile-portrait-result.jpg) | 手机竖屏单机结算 |
| 83 | [83-mobile-portrait-pause.jpg](83-mobile-portrait-pause.jpg) | 手机竖屏单机暂停 |
| 84 | [84-mobile-portrait-invite.jpg](84-mobile-portrait-invite.jpg) | 手机竖屏私人房邀请，背景为经典联机 |
| 85 | [85-mobile-portrait-worlds.jpg](85-mobile-portrait-worlds.jpg) | 手机竖屏世界选择 |
| 86 | [86-mobile-portrait-profile.jpg](86-mobile-portrait-profile.jpg) | 手机竖屏本地资料空状态 |
| 87 | [87-mobile-portrait-item-guide.jpg](87-mobile-portrait-item-guide.jpg) | 手机竖屏冒险道具指南 |
| 88 | [88-mobile-portrait-practice-pass.jpg](88-mobile-portrait-practice-pass.jpg) | 手机竖屏本地练习通行证 |
| 89 | [89-challenge-check-device-clock.jpg](89-challenge-check-device-clock.jpg) | 设备时钟回拨导致每日挑战暂不可用 |
| 90 | [90-mission-reward-save-failed.jpg](90-mission-reward-save-failed.jpg) | 任务奖励保存失败的提示；仍可重试领取 |
