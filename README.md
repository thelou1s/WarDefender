# Light Defender · 守卫光之城

游戏名随语言切换（`card.title`，也就是窗口标题、加载屏和标题卡上显示的名字）：
`zh-Hans` 是 **守卫光之城**，`en` 是 **Light Defender**，`ja` 用 `Light Defender`。桌面端同理——
macOS 的 Finder 名称按系统语言走 `InfoPlist`，窗口标题跟游戏内语言走。

A self-playing 3D isometric tower defense in a single HTML file.

A handful of firelit towers hold the great beacon of a ruined keep against endless columns of monsters, across five lands from a dark mountain pass to a snowfield, a bog, a lava scar and a desert at dusk. An AI commander plays from the moment the page loads, and you can take over at any time.

**[Play it in your browser](https://kevintngo.github.io/cinderwatch/)** · [Watch 20 seconds of gameplay](https://kevintngo.github.io/cinderwatch/media/gameplay-20s.mp4)

![A bone giant falls apart between the towers](media/screenshot.jpg)

## What is in it

- **Four towers, three levels each**, raised piece by piece inside scaffolding: archer tower, bombard, storm spire and guard post.
- **Twenty-seven kinds of monster** (twenty-one on the road plus six bosses), each with its own model and trick. Skeletons, giant rats, slimes that split, shield-bearing knights and bats are joined by:
  - ghouls that run faster as they are hurt, dire wolves, and cave spiders and scarabs that slip past the guards
  - sappers whose powder keg blows up friend and foe, and wraiths that arrows and swords pass through while they fade
  - war drummers that speed up everything near them, and necromancers that raise more skeletons
  - bog toads, mummies that burst into scarabs, and brood mothers that burst into spiders
  - trolls that heal, stone golems that shrug off arrows, and gargoyles and glowing wisps in the air
- **A boss on every fifth wave, one per land**: the Bone Giant, the Frost Jotun that freezes towers, the Brood Queen, the Magma Colossus and the Buried King, with the Ogre waiting on a second visit to Ashen Pass. Each land also favors its own monsters, and tints some of them to match.
- **Battlefields that rebuild themselves.** After each boss the slab crumbles away and a new one, with a different road, assembles out of the dark.
- **Five lands.** Each new battlefield is in the next one: Ashen Pass, Frostfall (snow, a frozen stream and falling snow), Mirefen (bog pools, willows, glowing mushrooms and fireflies), Emberscar (a lava river, charred trees and ash) and Duskmesa (dunes, palms and an oasis). A page opened without a seed starts in a random one.
- **Light as the main character.** A flickering beacon, a brazier on every tower, flaming arrows, cannon flashes and chain lightning, with moving shadows.
- **A miniature look.** The scene is drawn at about half resolution, then given an ordered dither, a depth-aware tilt-shift blur, a vignette and film grain.
- **Almost no asset files.** Every model and sound is generated in code; the music is one small loop in `media/`.
- **Small comforts.** The first time each monster appears, a line says what it does. Tower menus show what the next level brings. The wave plate shows the gold for calling a wave early. Your best wave and your mute setting are remembered.

![Frostfall, Mirefen, Emberscar and Duskmesa](media/biomes.jpg)

![The battlefield breaking apart](media/crumble.jpg)

## Controls

The game needs no input. Your first command puts you in charge, and the AI commander stays out until you hand the battle back.

| Input | Action |
| --- | --- |
| Hover a pad or tower | Highlight it and show its range |
| Click or tap an empty pad | Open the build menu |
| Click or tap a tower | Upgrade or sell |
| `1` to `4` | Pick a tower kind |
| `U` | Upgrade the hovered or selected tower |
| `X` | Sell the selected tower (press twice, or click Sell twice, to confirm) |
| `Space` | Call the next wave early |
| `C`, or click the commander plate | Hand command back to the AI, or take it |
| `M` | Mute (remembered for next time) |
| `P` | Pause; you can still look around and build |
| `Tab` | Game speed: 1x, 2x, 3x |
| Mouse wheel or trackpad pinch | Zoom toward the pointer |
| `+` and `-`, or the buttons in the corner | Zoom in and out |
| Drag the ground, arrow keys or `W` `A` `S` `D` | Move the view |
| Double-click the ground | Zoom in there; again to zoom back out |
| `F`, `0`, or the Follow the fight button | Hand the view back to the camera |
| `Esc` | Close the menu |
| Gamepad | Stick or D-pad selects a pad, A opens and confirms, B closes, X upgrades, Y calls the next wave |

Browsers keep audio off until a gesture, so the first click, tap or key press turns the sound on.

### On a phone or tablet

The game plays in portrait and in landscape, and follows the screen when it turns.

| Touch | Action |
| --- | --- |
| Tap an empty pad | Open the build menu |
| Tap a tower in the menu | Show what it does and its range; tap it again to build |
| Tap a built tower | Upgrade, or sell (sell asks for a second tap) |
| Tap the wave plate | Call the next wave early |
| Tap the commander plate | Hand command back to the AI, or take it |
| Drag | Move the view |
| Pinch, or the + and - buttons | Zoom, out to the whole battlefield |
| Double-tap the ground | Zoom in there; again to zoom back out |
| Follow the fight | Hand the view back to the camera |
| The buttons along the bottom | Pause, game speed, sound, zoom and, where the browser allows it, full screen |

The layout keeps clear of notches and home indicators, buttons are sized for fingers, the screen is asked to stay awake while the game is open, and sound stops when the page is in the background. Added to the home screen, it opens full screen.

The browser's own double-tap and pinch zoom are turned off on the page, so the view can never get stuck zoomed in; zooming is done by the game, and every way in has a way back out.

Touch was tested with Chrome's phone emulation, not on real phones. Gamepad input has not been tested on real hardware.

## SPAWN 复刻需求文档

> 目的：让 SPAWN 游戏复刻《守卫光之城 / Light Defender》的完整体验。本文档按当前代码整理，是范围、表现和验收的共同依据；所有数值以 `src/` 为准，字段级细节可在文末「源文件索引」里查到。复刻方可以使用自己的引擎、渲染管线和代码结构，但**玩家能看到、听到、操作到的结果**要与本文一致。

### 1. 一句话定位

一座燃烧的灯塔立在废墟关隘上，怪物从山坡洞穴成队涌出，沿唯一的道路扑向城门。四类防御塔守着道路两侧的塔位，一拨接一拨地顶住怪潮；每到第五波，一名首领登场；首领倒下后整块战场崩塌，下一片土地从地下升起。

它是**可观赏、可随时接管的自动 3D 塔防**：打开页面时 AI 指挥官已经在布防、升级、迎战，玩家任何一次有效操作就会接管指挥权，把 AI 换下场。

核心体验不可丢：

- **灯塔即生命**：画面中心叙事的灯塔照亮战场，生命值下降时火焰变小、变暗、打闪；生命归零时灯塔熄灭，进入失败。
- **自动指挥官**：不操作也能一局一局打下去，开局先由 AI 接管，玩家随时可以接手，也可以随时交还。
- **怪潮与五种地形轮转**：每五波一地，地崩、再升起，循环无限；不是固定一张地图。
- **火光是主角**：塔的火盆、火箭、炮口闪光、闪电、熔岩与爆炸是画面的主光源和视觉焦点；其余世界是夜色中的冷色微缩景观。

### 2. 氛围与视听

#### 2.1 世界与镜头

- 微缩沙盘 / 等距 3D 视角，正交相机。整块战场 36 × 36 世界单位，周围是深色虚空；地块侧面有分层的地层剖面，像从桌上端起来的一角世界。
- 道路从洞穴口出发，蜿蜒穿过地形，在桥（有溪流/熔岩河时）上方跨过，最后通向地图另一侧的城门和城堡。塔位是路边的石质圆台，8–11 个；两侧点缀岩石、树木、栅栏、遗迹、骷髅与篝火。
- 固定叙事结构：洞穴（怪物出生点）、城堡与城门（终点，漏怪扣命）、灯塔、桥、塔位。它们都是场景中的立体物件，不是 UI 图标。
- 地表、海岸/水、熔岩是动态材质：水有明暗流动与雾化，熔岩有发光，瀑布有落水粒子；天气层有 GPU 实例化粒子（雪、灰烬、飞虫、沙等，见 2.4）。
- 默认镜头钉在棋盘中央（不自动追随战斗）；可缩放档位 `0.7 / 0.85 / 1 / 1.2 / 1.45`，拖拽、WASD/方向键平移，滚轮/双指捏合缩放，双击/双指双击以指针为中心缩放，F / 0 回到跟随视角。默认隐藏「跟随战场」按钮（功能仍在），由引擎选项可开。

#### 2.2 灯光与特效

- 冷色月光 + 半球环境光 + 填充光，每个地形一套独立的配色、雾、天空与色调；地形切换时在约 1 秒级别内平滑过渡。
- 动态点光源预算 12 个：灯塔、塔顶火盆、燃烧的火箭/炮弹、爆炸、闪电、熔岩与鬼火都会向周围投射色光；阴影跟随主光。
- 灯塔：火焰大小与生命值成比例；被漏怪时瞬间打闪并喷出火屑，生命越低越暗、越不稳定；失败时熄灭，胜利过渡时重新点燃。它是玩家判断局势的第一视觉线索。
- 塔上火焰、火盆、弓手、炮管后坐力、闪电充能、晶体旋转与悬浮碎片、爆炸烟尘与闪光，都是程序化动画；升级会重建模型并伴随脚手架和落件动画。
- 视觉特效语言：加色粒子（火花、火焰、余烬）、软烟雾、地面尘、范围爆炸、链状闪电折线、金币飞行轨迹、镜头震动。
- 后处理：游戏以约半分辨率渲染，再做 8×8 有序 Bayer 抖动、深度感知的移轴式模糊、暗角、胶片颗粒和颜色分级；升采样有边缘感知抗锯齿（可用 `?noaa` 关闭）。画质会按帧时间自适应降低。

#### 2.3 五片土地

每一关（每 5 波）按固定顺序轮换；没有指定 seed 时起始地形随机。`?biome=ashen|frost|fen|ember|dunes`、`?seed=...` 可复现。

| 顺序 | key | 中文名 | 英文名 | 视觉 / 天气 | 怪物倾向与首次可登场（`early`） | 首领 |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | `ashen` | 灰烬隘口 | Ashen Pass | 冷紫蓝夜色、岩壁、旧关隘、微尘/火星，瀑布与水池 | 食尸鬼 ×1.6、幽灵 ×1.6、死灵法师 ×1.5；幽灵第 3 波、死灵法师第 5 波起 | 骸骨巨人、食人魔（按轮次交替） |
| 1 | `frost` | 霜降之地 | Frostfall | 雪原、冰溪、松林、降雪、冷蓝月光 | 恐狼 ×2.4、石魔 ×1.8、幽灵 ×1.3、鬼火 ×0.5、史莱姆 ×0.6；恐狼第 2 波、石魔第 6 波起 | 霜巨人 |
| 2 | `fen` | 泥沼 | Mirefen | 沼泽水塘、垂柳、芦苇、发光蘑菇、萤火、绿雾 | 沼泽蟾蜍 ×3.5、鬼火 ×2.4、洞穴蜘蛛 ×2、巢母 ×2、史莱姆 ×1.6、炸药兵 ×0.5；蟾蜍第 2 波、鬼火第 3 波、巢母第 6 波起 | 蛛后 |
| 3 | `ember` | 余烬裂谷 | Emberscar | 熔岩河、焦树、灰烬与火星、赤橙火光 | 炸药兵 ×2.4、石像鬼 ×2、石魔 ×1.8、鬼火 ×1.4、史莱姆 ×0.5；炸药兵第 2 波、石像鬼第 4 波、石魔第 6 波起 | 熔岩巨像 |
| 4 | `dunes` | 暮色台地 | Duskmesa | 黄昏沙地、砂岩、仙人掌、棕榈、绿洲、沙尘 | 木乃伊 ×3、圣甲虫 ×2.4、炸药兵 ×1.3、食尸鬼 ×1.3、洞穴蜘蛛 ×0.6、史莱姆 ×0.4；圣甲虫第 2 波、木乃伊第 4 波起 | 埋骨之王 |

地块形状、道路曲率、河流走向、塔位、植被与石头由 seed 经过生成器生成（Catmull-Rom 路径采样，`PATH_STEP = 0.3`；道路半宽 1.25）；每块地重新生成。`BIOMES` 的调色板、灯光、雾、天气、怪物权重和首领列表都是独立数据。

#### 2.4 声音

- **1 首循环配乐**：`media/happy1.mp3`，14.9 秒循环；`<audio>` 元素播放，随暂停/切后台暂停、恢复时继续；首帧用户手势后才解锁声音。配乐下面还有程序化和弦铺底，被音乐压低时淡出。
- **31 个 WebAudio 现场合成音效**（无音频文件）：弓弦、箭矢命中、炮击、爆炸、蓄能、闪电、近战、怪物叫声/吼叫/脚步/死亡、金币、号角、灯塔点燃、崩塌、重升、UI 点击/错误等。音效按声源到镜头的距离衰减，连续同种音效受冷却与并发限制。
- **三条音量母线**（默认 音乐 1、环境 0.15、音效 1）：`volMusic` 控制配乐（0 = 停止曲目与铺底），`volAmb` 控制风声/火声/低鸣环境床（0 = 静音），`volSfx` 控制一次性音效（0 = 静音）；引擎页的滑块实时生效，可被 URL/localStorage 覆盖。
- 静音键 `M` 与底部声音按钮，状态记入本地；任何一次 UI 点击、建造、按键都会先发出一次点击音再执行动作。
- 五块地的环境床与天气声跟着地形切换（风、火、虫鸣等）。

### 3. 核心玩法

#### 3.1 一局的状态机

`play → clear → crumble → rise → play`，失败走 `play → defeat → crumble → rise`。

- **play**：正常战斗；波次间隙 6.5 秒后自动开下一波；第 5 波为首领波，不显示提前召唤；清完首领波进入 clear。
- **clear**：约 2.6 秒，横幅「守住了关隘 / The pass holds」+「Boss 已伏诛 / Boss defeated」类 HUD 文案，然后 crumble。
- **crumble**：所有怪物、步兵、投射物与塔被清除/击碎；地块、城堡、桥、塔位等所有 piece 带延迟下落、旋转、扬尘、镜头震动；重力式坠落，最多 5.2 秒；然后 `level++` 并进入 rise。
- **rise**：生成下一块新棋盘（种子递增、地形按顺序轮换），地块从地下升起、结构件从空中落下安装、扬尘；全部落定后 0.25 秒点燃灯塔（闪光、火屑、轻微震动），约 0.7 秒后进入下一场 play。
- **defeat**：生命降到 0 时 HUD 显示「火焰已熄」，横幅「灯塔熄灭了」，灯塔火焰熄灭、镜头/烟雾表现；约 4.4 秒后 `level = 0`、`press *= 0.85`（最低 0.8）、`run++`，再走 crumble/rise 重新开始（仍从第 1 波打）。
- 每局/每关可无限循环；没有最终通关画面，最佳波数记录在 HUD 与本地存档。

#### 3.2 自动指挥官与接管

- 启动后默认 `manual = false`：**AI 指挥官**完全接管，玩家可以只看不打。
- 玩家的第一次有效指挥操作（点塔位、建塔、升级、召唤下一波、按对应键、手柄确认等）会接管指挥；接管后 AI 停止决策，直到玩家按 `C` / 点击右上指挥官面板交还。
- AI 每 0.5 秒思考一次（开局或塔少时更快），只建造与升级，从不出售：
  - 目标塔型比例：箭塔 36%、火炮 22%、风暴尖塔 20%、卫兵哨所 22%；按现有塔数、路上泄露过的怪物类别（空中/重甲/群怪）和距离动态调整需求。
  - 选址看塔位覆盖的道路长度、离城门远近来防漏怪，以及与其他塔的协同（哨所配远程、远程配哨所），同类型扎堆会扣分。
  - 升级看最近输出占比、塔数（4 座以上更愿意升级）、升级价格比；金币不够时最多等待约 9 秒，否则改选更便宜的可用选项。
- HUD 右上角指挥官面板显示「AI 指挥」或「你在指挥」及对应提示，点它切换；AI 正在决策时建筑仍可见，玩家接管无缝。

#### 3.3 经济、生命与难度

- 初始/重开后金币 **300 + 80 × level**，生命 **20**；击杀怪物获得赏金（见怪物表）；漏过一只怪物扣除该怪的 `lives` 值（通常 1，巨魔/石魔/巢母 2，首领 5）；波次清空奖励 **24 + 9 × k + 10 × level**（k 为关内第 1–5 波）。
- 建塔扣除 `cost[0]`；升级到 2 级/3 级扣 `cost[1]/cost[2]`；卖塔返还累计投入的 **60%**（`Math.round(spent * .6)`），仅在 play 阶段可用且会二次确认（点击两次/按两次 X）。
- 提前召唤：在普通波次间隙且 `nextIn > 0.4` 时，召唤下一波，奖励 `round(nextIn × 3)` 金币，并把倒计时压到 0.05 秒；首领波不能提前召唤。
- 动态压力 `press`（初始 1，夹在 0.6–2.2）：波次结束无漏怪 ×1.17；本波漏怪 ≥6 只 ×0.8，3–5 只 ×0.9；生命 ≤6 再多 ×0.9；失败后 ×0.85（最低 0.8）。它同时影响预算、血量倍率与怪物权重解锁。
- 新棋盘开战前会在洞穴口先刷 `4 + min(3, level)` 只开场怪（通常是骷髅，`level > 0` 时最后一只为骷髅骑士），作为开场演出/热身。
- 结算以「当前开始过的最高波数」为最佳波：`waveNumber = level * 5 + k`；`wardefender.best` 存在 localStorage，更新最佳时显示。

#### 3.4 波次生成（精确规则）

- 每关 5 波，`k = 1..5`，`level` 从 0 起；第 5 波必出首领。
- 预算（怪物的「成本」消耗）：
  - 普通：`budget = (34 + 25 × (k-1)) × (1 + 0.25 × level) × press`
  - 首领波：再乘 `0.7`；首领本身不计入普通预算，在 `t = 2.2s` 单独入场。
- 血量倍率：`hpMul = (1 + 0.13 × (k-1)) × (1 + 0.27 × level) × (0.85 + 0.15 × press)`；首领额外 `(1 + 0.4 × level) × press^0.4`。
- 波次怪物按权重从可用菜单抽取；每种怪的解锁波 `un = min(ROSTER[id][4], biome.early[id] || 99)`，权重 = 基础权重/地形倍率（`biome.mobs[id]`）；刚解锁那一波（`w > 1`）权重 ×2.2；地形可把某些怪权重设 0 禁止出现。
- 同时存在的怪最多 84 只，分裂生成的子代最多 90 只；每只怪有随机车道偏移与 0.93–1.07 的速度浮动。
- 首领仍存活时，每隔 3.2–4.6 秒额外渗入一波便宜小怪（最多 9 波，每次 1–5 只，`hpMul = 1.5 × (1 + 0.22 × level)`）；首领波不会因「当前队列空」而结束，必须击杀首领并清场，或等清场计时 40 秒兜底。
- 普通波次队列全部出场后 `endWave()`：调整压力、发波次奖励，倒计时 6.5 秒进下一波；首领波清场后倒计时为 -1 并进 clear。

ROSTER（`[budgetCost, minCount, maxCount, gapSec, unlockWave, weight]`，波次权重采样后按剩余预算切组生成）：

```text
skel    [4, 3, 6, .5, 1, 5]       rat     [1.7, 5, 9, .2, 2, 3]     bat     [4.2, 3, 5, .35, 2, 1.3]
ghoul   [5.5, 2, 4, .4, 2, 2]     slime   [9.5, 1, 3, .9, 3, 2]    spider  [3, 3, 6, .25, 3, 2]
scarab  [1.9, 5, 8, .18, 2, 0]    knight  [12.5, 1, 3, .5, 4, 2]   wolf    [5.5, 2, 4, .35, 4, 1.6]
bomber  [6, 1, 2, .8, 4, 1.2]     wraith  [9, 1, 3, .7, 5, 1.4]    toad    [8, 1, 3, .7, 5, .7]
wisp    [2.6, 4, 7, .22, 5, .8]   drummer [13, 1, 1, 1, 6, .9]     gargoyle[11, 1, 3, .6, 6, .9]
necro   [18, 1, 1, 1.2, 7, .9]    mummy   [15, 1, 2, .9, 7, .9]    brute   [32, 1, 1, 2, 8, .7]
golem   [40, 1, 1, 2, 8, .7]      brood   [30, 1, 1, 2, 9, .6]
```

- 预算选择时若怪物的成本大于「剩余预算 + 5」、或重型怪（成本 ≥30）数量超过 `1 + floor(level/2)`、或飞行怪空气预算（初始总预算的 42%）用尽，会回退为骷髅兵。每组之间额外等待 1.1–2.3 秒（首领波 ×1.5）。

#### 3.5 怪物行为基准

| id | 中文名 | HP | 速度 | 赏金 | 漏怪扣命 | 行为与特性 |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `skel` | 骷髅兵 | 34 | 1.35 | 6 | 1 | 基础近战兵；约 26% 持火把（视觉光源） |
| `rat` | 巨鼠 | 13 | 2.65 | 3 | 1 | 成群、脆弱、极快 |
| `slime` | 史莱姆 | 95 | .82 | 9 | 1 | 跳跃移动；死亡分裂 2 只小史莱姆 |
| `slimelet` | 小史莱姆 | 30 | 1.2 | 3 | 1 | 分裂产物，体型 0.58 |
| `knight` | 骷髅骑士 | 118 | 1.0 | 15 | 1 | 箭头伤害 ×0.35（重甲） |
| `bat` | 蝙蝠 | 20 | 2.3 | 6 | 1 | 飞行，高度 2.9–3.8，只有能打空的塔可命中 |
| `ghoul` | 食尸鬼 | 40 | 1.85 | 7 | 1 | 受伤越重跑得越快（frenzy .55） |
| `spider` | 洞穴蜘蛛 | 20 | 2.25 | 3 | 1 | `slip`：不触发/不进入哨所步兵的拦路近战 |
| `scarab` | 圣甲虫 | 9 | 2.5 | 1 | 1 | `slip`、极小极快、成群 |
| `wolf` | 恐狼 | 38 | 2.7 | 7 | 1 | 高速高近战伤害 |
| `bomber` | 炸药兵 | 38 | 1.55 | 8 | 2 | 死亡/接近时范围爆炸：半径 1.7，46 伤害，对步兵 30 |
| `wraith` | 幽灵 | 58 | 1.3 | 11 | 1 | 周期性虚化（1.7 秒实体 / 3.0 秒虚体）：虚化时箭矢与刀剑有概率落空、其他伤害减半 |
| `toad` | 沼泽蟾蜍 | 78 | 1.0 | 9 | 1 | 长距离跳跃移动（1.2–2.5 秒节奏） |
| `wisp` | 鬼火 | 10 | 3.0 | 2 | 1 | 极快飞行、自带光芒与对应地形色光 |
| `drummer` | 战鼓手 | 92 | 1.15 | 14 | 1 | 3.4 半径光环，使附近怪物加速 30% |
| `gargoyle` | 石像鬼 | 90 | 1.6 | 13 | 1 | 飞行；箭头伤害 ×0.5 |
| `necro` | 死灵法师 | 105 | .85 | 18 | 1 | 每 7.5 秒召唤 2 只骷髅（最多 3 只，血量 60%） |
| `mummy` | 木乃伊 | 135 | .9 | 14 | 1 | 死亡分裂 3 只圣甲虫 |
| `brute` | 巨魔 | 360 | .82 | 30 | 2 | 每秒回血 3.5%（不持续输出会回满）；重甲类别 |
| `golem` | 石魔 | 470 | .62 | 34 | 2 | 箭头 ×0.35、减速抗性 50%；重甲 |
| `brood` | 巢母 | 230 | .92 | 24 | 2 | 死亡分裂 5 只洞穴蜘蛛 |
| `giant` | 骸骨巨人 | 1250 | .88 | 200 | 5 | 首领；缓慢巨大、高近战 |
| `ogre` | 食人魔 | 1400 | .8 | 200 | 5 | 首领；近战会把步兵砸开 |
| `jotun` | 霜巨人 | 1150 | .8 | 200 | 5 | 首领；每 10 秒跺地，半径 5.2 内塔冻结 1.8 秒 |
| `queen` | 蛛后 | 1150 | .85 | 200 | 5 | 首领；每 8 秒孵化 2 只蜘蛛 |
| `colossus` | 熔岩巨像 | 1250 | .7 | 200 | 5 | 首领；箭头 ×0.85、减速抗性 30%，30% 血以下攻速/移速 ×1.25 |
| `king` | 埋骨之王 | 1250 | .86 | 200 | 5 | 首领；每 9 秒召唤 1 只木乃伊（70% 血） |

补充规则：

- **护甲**：`armor` 只作用于箭矢（`kind === 'arrow'`）：实际伤害 = 伤害 × armor；命中时伴随金属火花。范围爆炸、闪电、刀刃不受护甲削减。
- **减速**：对首领减速强度 ×0.4、时长 ×0.6；有 `slowRes` 的再乘 `1 - slowRes`；同类减速取更强/更久覆盖。
- **飞行**：弓箭和风暴尖塔可选中；火炮与步兵不能；路径按地面路径投影但在空中越过障碍。
- **首领**：死亡有 1.9 秒的慢动作/死亡动画、全屏击杀反馈和首领死亡音效；首领波清场后进入过关流程。首领也按地形着色（例如霜巨人偏蓝、熔岩巨像偏橙）。

### 4. 防御塔（4 类 × 3 级）

| 塔 | id | 造价（1→2→3 级） | 射程（级） | 伤害（级） | 间隔 / 补充（级） | 特性 |
| --- | --- | --- | --- | --- | --- | --- |
| 箭塔 | `archer` | 70 / 90 / 140 | 6.2 / 6.8 / 7.4 | 9 / 11 / 14 | 0.85 / 0.78 / 0.7 秒 | 1 / 2 / 3 名弓手同时射火箭；箭矢有抛物线、拖尾与光照；可打空与地面 |
| 火炮 | `bombard` | 120 / 130 / 190 | 7.4 / 8.0 / 8.6（最小 2.3） | 36 / 60 / 98 | 2.9 / 2.7 / 2.5 秒 | 落地范围爆炸，半径 1.55 / 1.8 / 2.1，伤害随距离衰减到边缘 45%；只能打地面；有炮口闪光、后坐、烟雾与弹丸 |
| 风暴尖塔 | `spire` | 110 / 120 / 180 | 5.5 / 6.0 / 6.5 | 17 / 25 / 35 | 2.3 / 2.1 / 1.9 秒 | 链式闪电跳 3 / 4 / 6 个目标（每次跳跃伤害 ×0.86，跳距 3.0）；减速 36% / 42% / 48%，持续 1.3 / 1.5 / 1.7 秒；可打空/地；晶体蓄能发光 |
| 卫兵哨所 | `guard` | 80 / 90 / 150 | 3.4 / 3.7 / 4.0 | 7 / 10 / 15（步兵近战） | 补员 7 / 6 / 5 秒 | 驻扎 2 / 3 / 3 名步兵，HP 62 / 90 / 135；在哨所附近拦截地面怪物并近战，敌人会被挡停与步兵对决；不能打空 |

- 目标选择：所有塔优先攻击沿路走得最远的怪物（`progress` 最大；飞行目标在评分上有 +2 的优先级加成）；火炮排除小于最小射程 2.3 的目标；不可攻击空中时跳过飞行单位。
- 建塔/升级只允许在 `play` 阶段；金不足、已有塔、已满级会给出拒绝反馈（红色提示、错误音、震动）。
- 塔建成/升级时都有脚手架与分件升起动画；每一级模型不同，满级显示星星/MAX。卖出返还总投入（建造成本 + 两次升级）60%，需确认。
- 建塔时会在道路旁留下空位环；塔位悬停显示外圈射程环；默认情况下所有可交互塔位内圈始终显示（选项 `padRing: always|auto` 可改）。
- 火炮与卫兵哨所不能攻击飞行；霜巨人的跺地会让范围内塔短暂冻结（屏幕上有蓝色电弧与冰晶反馈）。

### 5. UI、输入与存档

#### 5.1 HUD

- **左上**：火焰图标 + 生命、金币 + 动态数字、骷髅 + 击杀数；金币落入时数字跳动/飞币动画；受伤时生命变红。
- **顶部中央波次牌**：波次号 + 状态副文案 + 进度条。状态：下一波倒计时（可点/空格提前召唤并显示 `+金币`）、场上 + 队列剩余数量、首领波名称、过渡/失败状态文案。超过 5 波时显示本地最佳波数。
- **右上指挥官牌**：头盔图标 +「AI 指挥 / 你在指挥」+ 操作提示（点塔接管 / 点此交还 AI）；鼠标悬停高亮。
- **底部**：左：暂停按钮、速度按钮（1× → 2× → 3×）、声音按钮（首次点击解锁，静音状态显示 X）；右：`-` / `+` 缩放、全屏（浏览器允许时）、当选项显示时的「跟随战场」。
- **建造菜单**：点空塔位弹出 4 张塔卡（图标、价格、1–4 编号）；桌面悬停或按 1–4 显示详情与射程，点击/按数字建造；触屏点第一下显示详情，第二次点同一塔卡建造。
- **塔卡**：当前名称、等级星、当前范围/伤害/间隔/击杀数（哨所显示步兵数与生命）；下一级属性预览或 MAX；升级按钮（费用、可负担高亮）；卖出按钮（金额，二次确认）。金币不足会显示「金币不足」类文案。
- **提示与横幅**：开始标题卡显示本地化游戏名 + 当前地形名 +「指挥官会接手，直到你亲自上阵」；波次开始/首领波/清关/失败/新地形横幅；每种怪物第一次出场时底部弹出最多 4 条排队提示（名称 + 行为说明），见过的怪不再重复提示。底部还有一行上下文操作提示（桌面/触屏各一套）。

#### 5.2 输入

必须同时支持桌面、触屏和手柄：

- **桌面**：鼠标左键点塔位/塔/按钮；悬停；`1–4` 选塔；`U` 升级悬停/选中塔；`X` 或 `Delete/Backspace` 卖塔（二次确认）；`Space` 提前召唤（没有可召唤状态时给拒绝反馈）；`C` 切换 AI/玩家指挥；`M` 静音；`P` 暂停；`Tab` 切 1×/2×/3×；滚轮/触控板捏合缩放；`+`/`-` 缩放；拖拽地面、方向键或 WASD 平移；在地面双击以该点缩放，再次双击回退；`F`/`0` 或「跟随战场」按钮回到默认镜头；`Esc` 关闭菜单。游戏页没有文本输入框，快捷键直接作用于战场；引擎页是独立页面，其输入框不触发游戏快捷键。
- **触屏**：点空塔位开菜单、点塔卡先看详情再点一次建造（或按桌面式点建造）；点已建塔升级/卖出；点波次牌提前召唤；点指挥官牌切换；拖拽平移；双指捏合或 `+/-` 缩放；双击地面以该点缩放；底部按钮；适配刘海/安全区、放大点击区域、禁止页面自身缩放，保持屏幕常亮（Screen Wake Lock 可用时），旋转屏幕时重排布局。
- **手柄**：左摇杆/方向键选择塔位，A 打开/确认，B 关闭，X 升级，Y 提前召唤，开始键暂停；不需要触摸也能完成基本操作。
- 浏览器音频需用户手势解锁：第一次点击/触摸/按键会启动音频上下文。

#### 5.3 暂停、速度与存档

- 暂停（`P` 或按钮）：战斗模拟停止，但镜头移动、悬停、建造菜单仍可用；配乐与环境声跟随暂停；恢复后从原状态继续。
- 速度：1×/2×/3× 只改变模拟时间倍率，不改变画面特效的显示逻辑；切速度时有 UI 音效。
- 本地持久化（键名可自定，行为一致即可）：最佳波数、已见怪物集合、静音、运行时选项（音量/镜头/缩放/环显示）、界面语言；清 localStorage 后应回到默认状态。
- 页面隐藏/切后台时音频暂停，回到前台继续；WebGL 上下文丢失时停止循环、静音并显示带「重试」的说明页，恢复上下文后重建/重载。

### 6. 语言与命名

- 支持至少 `en`、`zh-Hans`、`ja` 三套文案；默认跟随浏览器语言或 `?lang=`、`#lang=`；缺失键回退英文。
- 游戏名本地化：`en` = **Light Defender**，`zh-Hans` = **守卫光之城**，`ja` 显示 Light Defender（可按发行需要扩展）；窗口标题、加载屏、标题卡、首页/引擎页品牌名都要跟随当前语言。
- 全部界面文案集中在字符串表（`src/03-strings.js`，源表在 `tools/engine/catalog.py`），支持 `{n}`/`{name}` 占位符、字数上限检查、中文与日文系统字体回退渲染；英文标题使用像素位图字体，CJK 使用系统无衬线字体（带行高补偿）。
- 必须本地化的文本：塔名/塔说明、怪物名/首次提示、地形名、HUD 波次/倒计时/场上数量/提前召唤、菜单/塔卡/按钮/提示、加载与错误页、过渡横幅。怪物名与塔名前缀用于 Boss 名牌（如「霜巨人」）。

### 7. 可交付资产与数据契约

复刻时可以直接使用当前仓库生成好的模型、缩略图、场景放置表，而不必重新建模：

- 总目录 **96 个独立模型**（`tools/engine/models/glb/*.glb`，glTF 2.0，单文件；缩略图在 `tools/engine/models/thumbs/`，索引 `tools/engine/models.js`）：
  - 塔 12（4 类 × 3 级）
  - 怪物 27（含小史莱姆与 6 个首领）
  - 战斗单位 3（持剑步兵、持火把步兵、弓手）
  - 固定建筑 5（城堡/主堡、灯塔、洞窟、桥、塔位）
  - 地形 5（灰烬隘口、霜降之地、泥沼、余烬裂谷、暮色台地）
  - 道具 38（含岩石、树、栅栏、旗帜、骷髅、井、绞架等）
  - 投射物/碎片 6（箭、炮弹、金币、黏液、碎石、木板）
- 模型风格：程序化低多边形 + 顶点色（glTF `COLOR_0`），没有贴图/UV；顶点色决定材质基础色，部分发光材质带自发光；所有模型在导出时归一化为 y ≥ 0、xz 居中的独立资源（导出根坐标即模型包围盒中心）。
- **地形 GLB 只包含地形本体**（地面、水/熔岩、崖壁、地层），不含城堡、灯塔、洞窟、桥、塔位与散布道具。完整战场由「地形 GLB + 场景描述列表」组合。
- 每个地形条目带 `scene` 字段：`{biome, seed, index, count, models, byModel, placements}`，其中每个 placement 是 `{id, x, y, z, rx, ry, rz, s}`：模型 id、平移、三维欧拉旋转（弧度）、统一缩放；坐标已变换到地形模型规范化空间（x/z 居中、最低点 y = 0、1 单位 = 1 格）。五张地形当前实例数：灰烬隘口 393（25 种）、霜降之地 283（27 种）、泥沼 498（28 种）、余烬裂谷 230（24 种）、暮色台地 266（26 种）。建议 SPAWN 直接读取这套 `models.js` 的 `scene` 数据在地形上实例化模型，即可重建当前完整沙盘。
- 模型目录重新生成：`node tools/engine/gen-models.js`（无头 Chrome 打开游戏，通过 `src/96-studio.js` 搭建模型、渲染缩略图并调用 `src/95-export.js` 导出 GLB；改模型配方后运行）。
- 文字/文案目录：`tools/engine/catalog.py` → `tools/engine/i18n.js` 与 `src/03-strings.js`；引擎页 `http://127.0.0.1:8787/` 可编辑语言、音量/镜头选项并回写源码。

### 8. 性能与健壮性目标

- 桌面与移动端 60 fps 为目标（低端机允许降分辨率）；实际分辨率按 `maxIH = 620`、`maxPix = 690000` 和自适应 `quality` 限制；帧时间持续偏高时自动降分辨率并降级阴影（`R.lite`），恢复后逐级回升。
- 默认 1440×900 视口下整块棋盘完整入画；窄屏、竖屏与横屏都要保持可读、按钮可点，支持 4K 输出；不依赖外部网络即可运行（`index.html` 可本地双击打开，音乐/模型为本地文件）。
- WebGL 2；启动时按性能偏好依次尝试创建渲染器，失败进入说明页（含重试按钮）；上下文丢失停止渲染循环与音频并提示；上下文恢复重载页面。
- 长跑稳定性：长扫描数十分钟不崩溃、不泄漏几何/纹理（模型/纹理数稳定），不在隐藏页持续高 CPU（上下文丢失时停止循环）。

### 9. 验收清单（SPAWN）

- [ ] 打开即见微缩 3D 战场、燃烧的灯塔与自动运行的 AI 指挥官；不操作能连续打过前几波并进入 Boss 战。
- [ ] 任意有效指挥操作接管控制权，右上角状态切换；`C`/面板可交还给 AI，AI 重新开始建造/升级。
- [ ] 4 类塔都能建造、升到 3 级、卖出（确认、返还 60%）；费用、射程、伤害、攻速、特殊效果与第 4 节一致。
- [ ] 27 种怪物全部存在且关键行为生效（分裂、护甲、飞行、slip、幽灵虚化、召唤、光环、回血、自杀爆炸、首领技能），首次遇见弹出对应提示。
- [ ] 每 5 波首领战；清除后 clear→crumble→rise→下一关新地形；失败后重置到第 1 关且难度下降；最佳波数持久化。
- [ ] 五片地形的配色、天气、怪物配置和首领各不相同；地块可生成不同道路与塔位（seed 可复现）。
- [ ] 后处理（降采样 + 抖动 + 移轴模糊 + 暗角 + 颗粒 + 调色）、灯塔亮度随生命变化、粒子/火光/爆炸/闪电都具备。
- [ ] 配乐循环、31 种合成音效、三条音量母线、静音记忆、暂停与切后台停音、首次手势解锁音频。
- [ ] 桌面鼠标/键盘、触屏竖横屏、手柄三套输入都可完成一局；布局避让安全区，页面双指缩放不干扰游戏相机。
- [ ] 中英日三语可切换，标题在中文为「守卫光之城」、英文为「Light Defender」；切换语言后 HUD、菜单、提示、地形、怪物与首领名即时更新。
- [ ] 96 个模型 GLB 与 5 个纯地形 + 场景放置表可被 SPAWN 正常加载，按场景表实例化后视觉布局与游戏内一致。
- [ ] 画质自适应、上下文丢失/恢复提示、无外部网络运行、无明显卡顿与内存增长。

### 10. 源文件索引（实现真相）

| 文件 | 内容 |
| --- | --- |
| `src/60-towers.js` | 四类塔的造价/射程/伤害/攻速、模型蓝图、目标选择、投射物、爆炸、步兵 AI |
| `src/61-monsters.js` | 27 种怪物定义、生成、移动、首领技能、伤害与击杀/漏怪规则 |
| `src/62-game.js` | 状态机、波次公式、经济/生命/压力、AI 指挥官、建塔/升级/卖出、崩溃与升起过渡 |
| `src/29-biome.js` + `src/30-layout.js` + `src/31-terrain.js` | 五种地形的配色、灯光、天气、怪物权重；道路/塔位生成；地块构建 |
| `src/32-props.js` + `src/33-flora.js` | 道具/植被/结构模型；`SCENE_CAPTURE` 场景记录 |
| `src/20-post.js` + `src/40-fx.js` + `src/41-weather.js` | 渲染器、后处理、光照、粒子、天气 |
| `src/72-ui.js` + `src/90-main.js` + `src/shell.html` | HUD、输入（桌面/触屏/手柄）、存档、主循环、启动参数、页面壳 |
| `src/80-audio.js` | WebAudio 合成音效、环境床、配乐控制、音量 |
| `src/05-i18n.js` + `src/03-strings.js` + `tools/engine/catalog.py` | 本地化与文案源表 |
| `src/95-export.js` + `src/96-studio.js` + `tools/engine/gen-models.js` | 模型目录、GLB 导出、地形场景描述生成 |
| `src/04-opts.js` | 运行选项默认值（音量、镜头、缩放、环显示） |
| `tools/engine/` | 参数/语言/模型/音频/运行页；`serve.py` 本地服务；`models.js` 与模型资产 |


### 11. 用户操作测试流程（用户用例）

这一节是人工验收流程，也可直接拆成 SPAWN 的端到端自动化脚本。除特别说明外：桌面端 1440×900、`zh-Hans`、新开无痕窗口，先清空站点数据（`localStorage.clear()`）再刷新。

#### 11.1 测试准备与固定数据

- 固定棋盘：`index.html?seed=4&biome=ashen&lang=zh-Hans`（同一 seed 生成同一道路、塔位与地图）；换 `biome=frost|fen|ember|dunes` 验证五片地形。
- 初始值：金币 **300**、生命 **20**；HUD 左上依次显示生命、金币、击杀数；右上显示「AI 指挥」。
- 建塔：箭塔 70、火炮 120、风暴尖塔 110、卫兵哨所 80；升级依次为 90/140、130/190、120/180、90/150。
- 快速设置（可选）：`?ff=30` 快进 30 秒；`?level=1` 从第 2 关开始；`Tab` 切 1×/2×/3× 加速；`Space` 提前召唤。自动化测试可在控制台用 `__wd.G` 读取/设置状态，人工验收按正常操作即可。
- 需要快速看到失败时，可在测试控制台把 `__wd.G.lives = 1` 再放过一只怪；该操作只属于测试准备。

#### 11.2 端到端主流程（冒烟路径）

1. 冷启动：出现标题卡（中文「守卫光之城」+ 当前地形名 + 指挥官说明），约 7 秒后淡出；HUD 显示 300 金币、20 生命；AI 在一两秒内自动建塔，波次牌开始倒计时并自动开第一波。
2. 接管：点击一座空塔位 → 弹出四张塔卡；点箭塔 → 金币 -70，脚手架/落件动画结束后塔立起；右上变为「你在指挥」，AI 不再自己花钱。
3. 升级与卖出：点已建箭塔 → 卡片显示当前射程 6.2、伤害 9、间隔 0.85 秒与下一级 6.8 / 11 / 0.78；点「升级」（-90）→ 2 级；再升一次（-140）→ MAX；点「卖出」两次 → 塔消失，金币返还 `round(总投入 × 0.6)`。
4. 交还 AI：按 `C` 或点右上指挥牌 → 回到「AI 指挥」，AI 继续补塔/升级。
5. 波次操作：倒计时期间按 `Space` 或点波次牌 → 立即开波并显示提前召唤金币奖励；`P` 暂停 → 怪物/计时/配乐一起停；再按 `P` 恢复；`Tab` 依次 1×/2×/3×。
6. 清关循环：第 5 波首领（烬灰隘口为骸骨巨人）出场；击杀并清场后出现「守住了关隘 / Boss 已伏诛」→ 地块崩塌 → 新地形升起并点燃灯塔 → 波次回到下一关第 1 波，地形按 `ashen→frost→fen→ember→dunes` 轮换。
7. 失败循环：放任漏怪直到生命为 0 → 灯塔熄灭、横幅「灯塔熄灭了」→ 约 4.4 秒后战场重建，回到第 1 关第 1 波，生命恢复 20；最佳波数保留。
8. 刷新验证：重新载入后金币/生命重新开始，最佳波数、静音、已见怪物和音量/镜头选项仍按本地存档生效。

#### 11.3 用户用例清单

**A. 启动与自动指挥官**

| ID | 操作 | 预期结果 |
| --- | --- | --- |
| U-01 | 清空 localStorage 后首次打开固定 seed 页面 | 标题卡与 HUD 正常出现；无报错；AI 自动建塔并开波 |
| U-02 | 始终不操作，观察 2 波以上 | AI 只建塔/升级、不卖塔；波次正常推进；右上始终为「AI 指挥」 |
| U-03 | 观察 AI 建造 | 塔型在箭塔/火炮/风暴尖塔/卫兵哨所间有变化；金币不足时会等下一笔金币或选更便宜的塔 |

**B. 接管与交还**

| ID | 操作 | 预期结果 |
| --- | --- | --- |
| U-04 | 点击任意空塔位 | 弹出建造菜单，右上变为「你在指挥」；AI 停止决策 |
| U-05 | 接管后按 1–4 建塔、点塔升级/卖出 | 全部按玩家操作执行；AI 不抢操作 |
| U-06 | 按 `C` 或点右上指挥牌 | 回到「AI 指挥」，已打开的菜单/选中状态关闭；AI 在约 1 秒内恢复行动 |
| U-07 | 接管后等待 10 秒不操作 | AI 不自动花钱；玩家仍保持指挥权 |

**C. 建造、升级与卖出**

| ID | 操作 | 预期结果 |
| --- | --- | --- |
| U-08 | 在四个空塔位分别建造四类塔 | 金币分别扣 70/120/110/80；塔模型、脚手架、火盆/弓手/炮管/晶体/守卫均出现 |
| U-09 | 金币不足时尝试建塔或升级 | 不扣除金币、不产生塔；出现拒绝反馈（提示/错误音/震动） |
| U-10 | 对每类塔连续升级直至 MAX | 每次扣对应升级费；属性按第 4 节更新；满级显示 MAX/星星，不再扣费 |
| U-11 | 卖出塔点一次，再点一次；另测点一次后点别处 | 只点一次不卖、按钮进入确认态；第二次确认后塔消失并返还总投入 60%；点别处或菜单关闭取消确认 |
| U-12 | `play` 以外的 clear/crumble/rise 阶段尝试建塔/升级/卖出 | 操作被拒绝，金币与塔不变 |
| U-13 | 桌面端用 `1–4` 选塔、`U` 升级、`X`/`Delete` 卖出 | 与鼠标点击等价；悬停/选中塔时显示外圈射程环；菜单可 `Esc` 关闭 |

**D. 波次、怪物与战斗**

| ID | 操作 | 预期结果 |
| --- | --- | --- |
| U-14 | 普通波倒计时期间按 `Space` 或点波次牌 | 立即开波；金币增加 `round(剩余秒数 × 3)`；按钮/提示不再显示可召唤；首领波与已开波期间按下无效 |
| U-15 | 建箭塔 vs 建火炮/卫兵哨所，放飞行怪经过 | 箭塔/尖塔可命中空中目标；火炮与卫兵哨所不攻击空中目标 |
| U-16 | 分别使用四类塔攻击怪群 | 箭塔多发火箭；火炮范围爆炸且只打地面；尖塔连锁闪电并减速；卫兵出门拦截并近战（蜘蛛/圣甲虫可穿过） |
| U-17 | 让带重甲的骑士/石魔/熔岩巨像被箭塔命中 | 箭矢伤害被护甲削减并出现金属火花；火焰/闪电/爆炸不受同等护甲削减 |
| U-18 | 观察首次出现的每种怪物 | 底部出现该怪名称 + 行为说明的提示（最多 4 条排队），刷新或换关后同种怪不再重复提示 |
| U-19 | 让任意一只怪走到城门 | 生命按该怪 `lives` 扣减（普通 1、巨魔/石魔/巢母 2、首领 5）；掉落金币/击杀数正常累计；灯塔变暗/打闪 |
| U-20 | 第 5 波开打 | 首领带名字名牌与血条登场，技能生效（霜巨人冻塔、蛛后孵化、巨像残血加速、埋骨之王召唤等）；首领波不显示提前召唤 |
| U-21 | 击杀首领并清空小怪 | 进入 clear 横幅约 2.6 秒 → crumble → rise → 新地形；下一关从第 1 波开始 |
| U-22 | 漏怪直到生命归零 | 进入失败横幅与熄灯演出；约 4.4 秒后重建为第 1 关第 1 波，生命 20、金币 300；`press` 压力下调 |
| U-23 | 连续玩过至少 1 个首领并记录波数；刷新页面 | 左上/波次牌显示历史最佳波数；超过当前波数时不消失；localStorage `wardefender.best` 更新 |

**E. 镜头、缩放与输入设备**

| ID | 操作 | 预期结果 |
| --- | --- | --- |
| U-24 | 鼠标拖拽地面、方向键、WASD | 镜头平移且限制在地图范围内；默认不自动跟随战斗，拖拽后不出现画面撕裂 |
| U-25 | 滚轮、`+`/`-` 逐级缩放；触控板/双指捏合缩放 | 逐级切换按 `0.7/0.85/1/1.2/1.45` 五档，到边界停止且按钮置灰；捏合在范围内连续缩放；HUD 不受影响 |
| U-26 | 双击地面某点，再次双击；按 `F`/`0` | 第一次以该点为中心缩放，第二次在默认/该点间回退；`F`/`0` 回到默认镜头；有跟随按钮时点它同理 |
| U-27 | 手机竖屏：点空塔位，点塔卡一次，再点同一张塔卡 | 第一下看塔卡详情/射程，第二下才建造；建造与按钮点击热区足够大；页面双指缩放不触发浏览器页面缩放 |
| U-28 | 手机横竖屏切换、拖拽、双指缩放、点底栏所有按钮 | 布局重排且无控件被遮挡/裁掉；刘海安全区有留白；底栏暂停/速度/声音/缩放/全屏可用 |
| U-29 | 按全屏按钮或旋转/改变窗口尺寸 | 画面重新适配分辨率，棋盘、HUD、底栏保持清晰可点；返回后布局正常 |
| U-30 | 接上手柄：方向键/左摇杆、A、B、X、Y、Start | 可选择塔位、打开/确认、关闭、升级、提前召唤、暂停；无手柄时输入不受影响 |

**F. 暂停、速度与音频**

| ID | 操作 | 预期结果 |
| --- | --- | --- |
| U-31 | 战斗中按 `P` 或点暂停 | 怪物、弹道、波次计时、动画模拟停下，显示「已暂停」；镜头拖拽、菜单仍可操作；配乐与环境声暂停 |
| U-32 | 暂停后再次按 `P` 或点继续 | 从暂停时刻继续，配乐从暂停位置继续，不从头重播 |
| U-33 | 连续按 `Tab` 或点速度按钮 | 1× → 2× → 3× → 1× 循环；速度只影响模拟倍率；暂停时切速度，恢复后按新速度运行 |
| U-34 | 按 `M` 或点声音按钮；刷新页面 | 静音状态立即切换并显示 X/扬声器图标；刷新后保持；首次任意点击/按键解锁音频，点击/建塔/升级有对应音效 |
| U-35 | 播放中把页面切到后台再切回 | 后台期间配乐/环境声暂停，回前台继续；游戏时间不发生大跳变 |
| U-36 | 引擎页数值→音量拖动三路滑杆（背景音乐/背景音效/音效）并应用到游戏 | 对应音量实时变化；拖到 0 显示「关闭」且该路静音；刷新后保持；三条母线互不串扰 |

**G. 语言、标题与首次提示**

| ID | 操作 | 预期结果 |
| --- | --- | --- |
| U-37 | 分别用 `?lang=zh-Hans`、`?lang=en`、`?lang=ja` 打开 | 中文标题卡/窗口标题为「守卫光之城」，英文为「Light Defender」，日文使用英文回退；HUD、塔卡、提示、怪物名、地形名与横幅整页同步切换 |
| U-38 | 切换语言后再找同一种怪物首见提示、建塔菜单、Boss 名牌 | 全部使用当前语言；无残留旧语言或截断乱码；CJK 行高不压字/不压血条 |
| U-39 | 建塔后看塔卡，再升一级 | 当前属性/下一级属性/升级费用随等级正确刷新；哨所显示步兵数与生命；满级提示 MAX |
| U-40 | 服务器/本地无网络（`file://` 直开）启动 | 页面正常加载并完成上述主流程；仅依赖仓库内本地文件，无外部网络请求 |

**H. 异常与长跑**

| ID | 操作 | 预期结果 |
| --- | --- | --- |
| U-41 | 在页面加载后反复改窗口大小，放大到 4K、缩到窄竖屏 | 棋盘与 UI 均保持可用；UI 不重叠、不出现横向滚动条；游戏仍保持操作响应 |
| U-42 | 在测试控制台用 `WEBGL_lose_context` 模拟上下文丢失，再点重试 | 渲染循环停止、显示带原因和重试按钮的说明页；重试后页面恢复可玩 |
| U-43 | 连续观看 3× 速度 2 关以上 | 波次推进、地形切换、内存/几何/纹理数量稳定；无卡死、无残留弹窗、无卡在 clear/rise 阶段 |
| U-44 | 清空 localStorage 或不带参数重新打开 | 回到默认中文/英文浏览器语言、默认选项、AI 指挥、初始金币与生命；最佳波数与已见记录清零 |

#### 11.4 通过标准与记录

- **P0 必须全过**：11.2 的冒烟路径 1–8 步 + U-01/U-04/U-06/U-08/U-10/U-11/U-14/U-19/U-20/U-21/U-22/U-27/U-31/U-34/U-37。
- **P1 不得阻断发布**：其余用例；如发现缺陷，记录编号、设备/浏览器、seed、当前波次、复现步骤与截图。
- 每轮验收至少留存：冷启动、普通波战斗、建造菜单/塔卡、Boss 战、clear/crumble/rise 与失败画面、手机竖屏一张。
- 开发侧回归可加跑：`python3 tools/build.py /tmp/check.html && diff -q index.html /tmp/check.html`、`node tools/record.js scan 4 120`（无头浏览器需在结束时清理）。

## Run it

Open `index.html`. It works from `file://` with no server, no build step and no network.

## Build it

```bash
python3 tools/build.py
```

This joins `src/*.js` into `index.html` and inlines three.js from `vendor/`.

## Music

`media/happy1.mp3` (310 KB, LAME VBR ≈165 kb/s stereo 44.1 kHz, 14.9 s — encoded from the original
16-bit stereo wav with `ffmpeg -c:a libmp3lame -q:a 3`, 8.5× smaller so it starts far sooner) loops behind
everything. It is played by
an `<audio>` element, not decoded into the WebAudio graph, because a media element still loads from
`file://` — the "double-click index.html" path keeps working. The track starts the moment the sound
switch is on (first click unlocks audio *and* starts it, `M` toggles it) and stops whenever the world
does: the pause button (and `P`) freeze the track along with the simulation, muting silences it, and a
backgrounded tab pauses it. Unpausing picks the track up where it left off rather than restarting it.
The three bus levels (music / ambience / effects) ship at 100% / 60% / 60% and are editable on the
engine page (数值 → 音量); 0 means that bus is off. If the `media/` folder is missing next to `index.html` the game is simply silent —
everything else still runs. On GitHub Pages the folder ships with the site.

## Version

`0.1.20`. **Every change bumps the patch by `+0.0.1`** (see `AGENTS.md`). It lives in one place,
`src/00-util.js` (`const VERSION = '0.1.20'`); `tools/build.py`
stamps it into the loading screen (`V0.1.0` under the beacon line) and `window.__wd.VERSION`
exposes it to the test harness. Nothing is printed in the HUD.

## Layout

| Path | Contents |
| --- | --- |
| `index.html` | The built game |
| `src/00-util.js` | Math, random numbers, noise |
| `src/10-gfx.js` | Procedural textures, the lit material, the geometry builder |
| `src/20-post.js` | Renderer and post-processing |
| `src/29-biome.js` | The five lands: palettes, light, weather and water settings |
| `src/30-layout.js`, `31-terrain.js`, `32-props.js`, `33-flora.js` | Road, stream and pad layout, terrain, scenery, plants and props of each land |
| `src/40-fx.js`, `41-weather.js` | Lights, particles, lightning, decals, snow, ash, dust and fireflies |
| `src/50-rig.js`, `51-bestiary.js` | Characters built from instanced parts, debris, the models of the later monsters |
| `src/60-towers.js`, `61-monsters.js`, `62-game.js` | Towers, monsters and the crowd, waves and the AI commander |
| `src/70-pixelfont.js`, `72-ui.js` | Pixel font (with a system-font fallback for non-Latin text), HUD, menus, input |
| `src/03-strings.js`, `05-i18n.js` | Shipped UI strings and the tiny `T()` lookup layer |
| `src/80-audio.js` | Synthesized sound |
| `src/90-main.js` | Camera and main loop |
| `tools/` | Build script and test tools |
| `site/` | The project's landing page, served by GitHub Pages |

## Where it runs

The build is published by GitHub Pages: <https://theutopia.net/WarDefender/> plays the
current `index.html`, and <https://theutopia.net/WarDefender/site/> is the project page.
Both come from the same single-file build, so opening `index.html` from disk is the same
game.

## Language

All interface text goes through `T('key', { n: 3 })` and lives in `src/03-strings.js`
(`window.WD_STRINGS`). `src/05-i18n.js` picks the language — `?lang=`, then
localStorage `wardefender.lang`, then the browser — and falls back to English for any
missing key. The pixel font only covers ASCII, so unknown glyphs are drawn with a
system font; that is what makes Chinese and Japanese readable without a second atlas.

`python3 tools/engine/catalog.py` regenerates the bundled strings from the catalogue, and
the engine page below edits them. To change one line quickly, put a bundle in
localStorage `wardefender.i18n` (the engine page does this) — no rebuild needed.

## Ship it (Steam)

The web build is the game; `desktop/` wraps it with Electron so Steam has a native executable per
platform. `steam/` holds the SteamPipe scaffolding.

```bash
cd desktop && npm install          # once
npm run dist:win                   # NSIS installer + zip + win-unpacked  (Steam uploads win-unpacked)
npm run dist:mac                   # dmg + zip for arm64 and x64
./steam/upload.sh                  # stage steam/content/{windows,macos} for steamcmd
```

Artifacts land in `dist/` (gitignored): `LightDefender-<ver>-win-x64-setup.exe`,
`LightDefender-<ver>-win-x64.zip`, `LightDefender-<ver>-mac-{arm64,x64}.dmg`, matching `.zip`s, plus the
unpacked trees. `steam/README.md` has the full release order, the `APPID`/`DEPOTID` placeholders and
what is (and is not) wired for Steamworks yet.

## Engine page

Options changed there are pushed to `localStorage['wardefender.opts']` on every drag, stamped with
the build id (`__v`). A game tab on the same origin applies them live through a `storage` listener —
no reload — and `应用到游戏` is what bakes them into `src/04-opts.js`. A stored copy written by a
different build is ignored, so a rebuilt default never loses to a stale tab.

The 音频 tab auditions all 31 synthesised sounds from a ▶ next to each row. It loads the game's own
`src/80-audio.js` into the page (the only global that file reads is `OPTS`, so the page hands it a
live shim of its slider values), which means what you hear is the real voice, tail and reverb rather
than a lookalike; the ambience beds are muted for the audition so a quiet one-shot stays audible.


`tools/engine/` is a parameter and asset editor for the game. Its first tab is the
language table: coverage per language, `{n}` placeholder checks, length budgets, an
in-game preview, JSON import/export, a **play the game** button (`⌘G`) that opens the game
with the draft active, and a one-click "apply to game" that writes `src/03-strings.js` and
rebuilds `index.html`.

```bash
python3 tools/engine/serve.py      # then open http://127.0.0.1:8787/
```

Its 模型 tab lists every independent model in the game (towers × 3 levels, monsters, units,
structures, the five pure terrain boards, props, projectiles) with a rendered thumbnail, a localized name and description,
and a one-click **导出 GLB** button per row. Terrain boards carry only the terrain itself; the
地形 row's **场景** button shows the placement list of the models that stand on it (and exports it as
JSON). The page reads generated assets under `tools/engine/models/`; regenerate them with
`node tools/engine/gen-models.js`.

See [tools/engine/README.md](tools/engine/README.md) for the data flow and the roadmap for
the numbers, assets, audio and runtime tabs.

## Options the engine page can flip

`src/04-opts.js` is the tiny runtime switchboard; the engine page (`tools/engine`, 资源 tab)
writes it and `tools/engine/serve.py` bakes the chosen defaults into the file, so a rebuilt
`index.html` keeps them. Precedence: URL → `localStorage['wardefender.opts']` → `OPTS_DEFAULTS`.

| option | values | effect |
| --- | --- | --- |
| `volmusic` / `volamb` / `volsfx` | 0 – 1 | bus levels: `volmusic` is the `media/happy1.mp3` track (1 = the shipped level, 0 stops it), `volamb` the wind/fire/drone beds (0.6), `volsfx` the one-shots (0.6). Any of them at 0 is silence for that bus. The engine page (数值 → 音量) edits the same three numbers. |
| `padRing` | `always` (default) · `auto` | the inner ring marks a spot as yours and clickable: with `always` every build spot keeps it — empty ones at r=1.5, occupied ones ringed at r=1.95 around the tower. The outer range ring is unaffected. |
| `follow` | `hide` (default) · `show` | whether the **button** exists, nothing more. With `hide` the camera still comes back on `0` / `F` / a double-tap; `show` puts the button in the bar. |
| `camFollow` | `fixed` (default) · `follow` | whether the **camera** drifts toward the fight. `fixed` pins it to the middle of the board — only your own pan/zoom moves it. |
| `zoom` | any value from `ZOOM_STEPS` (`0.7 · 0.85 · 1 · 1.2 · 1.45`), default `1` | the zoom rung the view starts on, and the ladder `+` / `-`, the wheel, the bar buttons and the keys step through. `1` is the framing the game always had. |

## When the GPU takes the context away

Browsers drop a WebGL context when the GPU process dies (out of memory, driver reset, tab
backgrounded too long). The game used to keep its loop running into the dead context — a
black screen that still burns CPU. Now:

- `webglcontextlost` stops the loop (`_alive = false`), silences the ambience and shows the
  same explanation page as a failed boot, with a 重试 button;
- `webglcontextrestored` reloads the page, which rebuilds everything cleanly.

## If the page says it needs WebGL 2

That screen is the game's own catch: `new THREE.WebGLRenderer()` threw, and three r170 has
no WebGL 1 fallback. It is not about the version of the browser — Chrome 158 can fail to
create a context when its GPU process cannot bring up the Metal path. To tell the two cases
apart, run this in the console of the failing tab:

```js
document.createElement('canvas').getContext('webgl2')
```

`null` means the browser cannot give any page a WebGL 2 context, so 3D pages everywhere will
fail. The page now lists the three things worth trying (quit the browser fully, restart the
machine, check `chrome://gpu`), plus a retry button. As a stopgap Chrome can be started on
the CPU rasteriser with `open -na "Google Chrome" --args --user-data-dir=/tmp/soft --use-angle=swiftshader`,
which is slow and warm but draws the game.

## Development tools

Both tools drive headless Chrome and need Node 22 or newer. Set `CHROME` if Chrome is not in the default macOS location, and `FFMPEG` if `ffmpeg` is not on your path.

`ANGLE=metal` (the default) uses the GPU; `ANGLE=swiftshader` falls back to software
rendering, which is handy when the GPU context is unhappy but pins several CPU cores while
a page is open. Either way both scripts kill their browser and delete its profile on exit,
including on errors and on `SIGINT`/`SIGTERM`, and leave a detached reaper behind so even a
`SIGKILL`ed run does not leave a page rendering in the background. If you ever see an idle
`--headless=new … --user-data-dir=…/wardefender-*` process, it is a leftover from an older
build of these tools: `pkill -9 -f 'user-data-dir=.*wardefender-'` clears it.

```bash
node tools/cdp.js "seed=4&ff=30" wait:2000 shot:battle eval:"__wd.G.lives"
```

`cdp.js` also takes `save:PATH:EXPR`, which evaluates `EXPR` (a base64 string) and writes the bytes to
`PATH` — that is how the `.glb` exports below are produced without a browser window.

`cdp.js` runs the game in real time and accepts `wait`, `shot`, `eval`, `click`, `move` and `key` steps. Screenshots go to `tools/shots/`. With `MOBILE=1` (and `DPR=3` for a phone's pixel density) it emulates a touch screen of the given size and also accepts `tap`, `drag`, `pinch`, `rotate` and `safe` steps:

```bash
MOBILE=1 DPR=3 node tools/cdp.js "seed=4" 390,844 wait:2000 tap:195,500 shot:phone rotate:844,390 shot:phone-wide
```

```bash
node tools/record.js scan 4 200
node tools/record.js capture 4 5130-5490,9870-10230 out.mp4
```

`record.js` steps the game at a fixed 1/60 s, so a seed always replays the same way. `scan` logs what happens when, `stills` saves frames, and `capture` writes a video of the given frame ranges with the game's own audio.

URL flags, for example `index.html#seed=4&fps=1`:

| Flag | Effect |
| --- | --- |
| `seed=N` | Fix the battlefield and the run (starts in Ashen Pass) |
| `biome=NAME` | Start in `ashen`, `frost`, `fen`, `ember` or `dunes` |
| `level=N`, `k=N` | Start at a later battlefield or wave |
| `ff=S` | Fast-forward S seconds before the first frame |
| `fps=1` | Show frame rate and draw calls |
| `nodof=1` | Turn off the tilt-shift blur |
| `noscale=1` | Turn off automatic resolution scaling |
| `aa=0..1` | Override upscale smoothing (default follows the pixel ratio: 0 on a 1x screen, 1 on a 3x screen) |
| `eco=1` | 省电/省显存模式：阴影贴图减半（moon 1024²、beacon 512²）、帧率封顶 60 |
| `zoom=1.2` | 起始视野档位（`0.7 / 0.85 / 1 / 1.2 / 1.45`，非档位值会吸附到最近档） |
| `follow=show` | 显示「跟随战场」按钮（默认隐藏；只管按钮，不改变镜头行为） |
| `camfollow=follow` | 恢复「镜头自动飘向战场」；默认是 `fixed`（钉在原地） |
| `padring=auto` | 关掉常亮内圈（默认是 `always`：每个塔位常亮，含已建塔） |
| `noaa=1` | Turn the upscale smoothing off entirely |
| `noopt=1` | Refresh every shadow map every frame and blur every pixel, for comparing speed |
| `lang=CODE` | Force a UI language (`en`, `zh-Hans`, `ja`, …) |
| `manual=1` | Do not start the loop (used by `record.js`) |

## Export the map to Blender

Everything on screen is built at runtime out of `Soup` vertex buffers — there are no model files
in the repo, and the bundled three.js has no `GLTFExporter`. `src/95-export.js` therefore hand-writes
a glTF 2.0 container (one binary chunk: positions, normals, vertex colours, indices) and exposes it
as a dev tool. Blender imports the result with **File → Import → glTF 2.0 (.glb)**; the palette
survives as a `COLOR_0` attribute that Blender's importer wires into each material's base colour.

```bash
# whole board as it stands (terrain, props, towers, monsters) → exports/
node tools/cdp.js "seed=4&ff=20" wait:9000 save:exports/lightdefender-board.glb:"__wd.exportGLBBase64()"

# only the towers: build one of each, then hand the exporter a keep() predicate
node tools/cdp.js "seed=4&ff=26" wait:9000 \
  eval:"['archer','bombard','spire','guard'].forEach((k,i)=>__wd.build(i*2,k,2))" wait:800 \
  eval:"(()=>{const keep=new Set(__wd.G.towers.map(t=>t.group));window.__keep=o=>{for(let n=o;n;n=n.parent)if(keep.has(n))return true;return false};return 1})()" \
  save:exports/lightdefender-towers.glb:"__wd.exportGLBBase64({keep:__keep})"
```

In the browser: `__wd.downloadGLB('board')` from the console, or open the page with `?export=1` and it
downloads itself once the board is up. `__wd.exportGLB({ keep })` returns the bytes plus stats
(`nodes`, `meshes`, `materials`, `tris`, `bytes`, `skipped`).

Two exports ship in `exports/`: `lightdefender-board.glb` (330 nodes, 96k triangles, 10.0 MB) and
`lightdefender-towers.glb` (29 nodes, 9.5k triangles, 1.1 MB, all four towers at level 2 with their
build scaffolding still up — that is the live state, not a model sheet).

What does not survive the trip, by design:

- **Shader-mixed surfaces** (water, lava pools) carry no vertex colours and a white base colour, so
  they export as a single flat tint approximating the pond.
- **Particles, weather and the post chain** are `ShaderMaterial` quads the exporter skips.
- **Node names are generated** (`part@7`, `mesh@3`) because the game builds meshes without names;
  rename in Blender once and the hierarchy stays.
- Nothing is UV-unwrapped: the game paints with vertex colours, so retexturing means projecting or
  baking first.

`src/95-export.js` is pure export code — the game never calls it, and it costs one script tag.

## License

[MIT](LICENSE). The build includes [three.js](https://threejs.org) r170, also MIT ([notice](vendor/LICENSE-three.txt)).
