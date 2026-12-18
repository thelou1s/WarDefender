# WarDefender Engine — 参数 / 资源编辑台

一个纯前端（无构建、无依赖）的编辑页面，用来改游戏里的一切：文案、数值、资源、音频、运行参数。
第一个标签是**语言**，已经可用；其余标签目前是只读预览 + 迁移路线图。

```
python3 tools/engine/serve.py          # http://127.0.0.1:8787/
PORT=9000 python3 tools/engine/serve.py
```

直接用 `file://` 打开 `tools/engine/index.html` 也能编辑，但没有本地服务时**不会写文件**
（只能写 localStorage 并即时在游戏里看到）。

## 数值页的「界面与相机」和「音量」

两处都写进 `src/04-opts.js` 的 `// @opts-defaults` 那一行，`应用` 之后重建 `index.html`：

| 键 | 形态 | 取值 |
| --- | --- | --- |
| `padRing` | 分段按钮 | `auto` / `always` |
| `follow` | 分段按钮 | `hide` / `show`（右下角「跟随战场」按钮） |
| `zoom` | 分段按钮 | `ZOOM_STEPS` 里的档位，默认中间档 |
| `camFollow` | 分段按钮 | `follow` / `fixed`（镜头本身是否漂移） |
| `volMusic` / `volAmb` / `volSfx` | 滑动条 0–100 | 背景音乐 / 背景音效 / 音效；**0 = 该路关闭**（音乐连 `happy1.mp3` 一起停） |

滑动条是即时的，三条路都能生效：

1. **实时**：拖动会立刻写 `localStorage['wardefender.opts']`（带 `__v` 构建号 + `__t` 时间戳），同一
   origin 下打开着的游戏页通过 `storage` 事件改变音量/圆圈/镜头，不用刷新。
2. **一定生效**：右上「▶ 测试游戏」打开的链接里带着全部当前设置
   （`?lang=…&padring=…&follow=…&camfollow=…&zoom=…&volmusic=…&volamb=…&volsfx=…`），
   参数优先级最高，跨 origin 也照做。
3. **固化**：`应用` 把数值写进 `src/04-opts.js` 并重建 `index.html`。

音量卡片底部那行会显示「当前 origin 是否能实时同步」和「是否有改动还没固化」。

## 资源页里那个开关

「可建造单元 · 最内圈的圆圈」是第一个真能用的设置项：悬停才显示 / 始终显示（默认）。它存进 `S.opts`，
随「应用到游戏」写进 `localStorage['wardefender.opts']`，并由 `serve.py` 把默认值烘进
`src/04-opts.js`（`// @opts-defaults` 那一行），所以重新构建的 `index.html` 会保留你的选择。
最外圈的射程环不受影响。

「数值」页顶部还有一张「界面与相机」卡（也是能用的）：**a. 跟随战场按钮**（不显示 / 显示）、
**b. 视野档位**（0.7 / 0.85 / 1 / 1.2 / 1.45，中间档 1 为默认）、**c. 镜头跟随**（跟随战场 / 固定不跟随，默认固定）。
注意 a 只管按钮显不显示，c 才决定镜头会不会动 —— 两者故意分开。全部跟着「应用到游戏」走同一条链路。

## 文件

| 文件 | 作用 |
| --- | --- |
| `catalog.py` | 语言目录的**作者源**：键、英文原文、中文译文、上下文、长度上限、分组。运行后生成 `tools/engine/i18n.js` 与 `src/03-strings.js` |
| `gen.js` | 用括号配对从 `src/60-towers.js`、`src/61-monsters.js`、`src/29-biome.js`、`src/80-audio.js` 抽出表，生成 `data.js` |
| `data.js` / `i18n.js` | 生成物，勿手改（`node tools/engine/gen.js`、`python3 tools/engine/catalog.py`） |
| `index.html` / `engine.css` / `app.js` | 页面本体 |
| `gen-models.js` | 用无头 Chrome 跑 `src/96-studio.js`，生成 `models.js`、`models/thumbs/` 与 `models/glb/` |
| `models.js` / `models/` | 模型页生成物，勿手改 |
| `serve.py` | 本地服务：`GET /game` 直接返回仓库根部的 `index.html`，`POST /apply` 把页面上的 bundle 写回 `src/03-strings.js` 并调用 `tools/build.py` 重建 `index.html` |

## 语言页怎么工作

- 键表有 130 个键（HUD、提示、菜单与卡片、怪物提示、阶段横幅、按钮、标题卡、页面外壳、塔、怪物、地形）。
- 每键带 `where`（出现在哪）、`max`（长度上限）、`{n}` 占位符校验；超长/占位符丢失/未翻译都有徽标。
- 覆盖率按「已填译文 / 总键数」算；`en` 是源语言，其余语言缺失时运行时**回退到英文**。
- 新建语言可自任一语言复制草稿；`导入` 可把一份 `{key: value}` JSON 并入当前语言；`导出` 支持单语言 / 全部 / 直接可用的 `03-strings.js`。
- 草稿自动存 `localStorage["wd.engine.i18n.v1"]`。
- 右上 **▶ 测试游戏**（或 `⌘G`）：先把当前草稿写进 `localStorage["wardefender.i18n"]`，再在新标签页用当前语言打开游戏 —— 改一行文案就能立刻在游戏里看到，不用构建。

## 文案是怎么进游戏的

```
catalog.py ─┐
            ├─▶ src/03-strings.js ─▶ src/05-i18n.js ─▶ T('hud.wave', {n})
引擎页应用 ─┘        (window.WD_STRINGS)      (回退链 + {占位符} 插值)
```

`05-i18n.js` 选语言顺序：`?lang=` 或 `#lang=` → `localStorage["wardefender.lang"]` → 浏览器语言 → `en`。
`localStorage["wardefender.i18n"]` 里如果有一份 bundle（引擎页「应用到游戏」写的），它覆盖内置文案 ——
所以改文案不必重新构建游戏。

位图字库只覆盖 ASCII；`src/70-pixelfont.js` 里给非 ASCII 字符加了**系统字体回退**（分段绘制 + 同宽测量），
中文/日文/俄文才能直接显示。

## 下一步（标签路线图）

1. **数值**：把 `TOWER` / `MON` / `ROSTER` / 经济常量抽成 `PARAM` 覆盖层（localStorage → 运行时合并），页面变成可编辑表单 + 曲线预览。
2. **资源**：色板/地层/植被直接写 `PARAM` 覆盖层，加即时缩略图预览。
3. **音频**：31 个音效每行一个 ▶ 直接调游戏自己的 `src/80-audio.js` 发声（`index.html` 里以
   `<script src="../../src/80-audio.js">` 引入，页面只补一个 `window.OPTS` 影子对象给合成器读音量）；
   试听是「干声」——进来先把环境声压到 0，冷却/尾音/增益/并发上限仍然只读。
4. **运行**：画质档、像素比、FPS 曲线、存档导入导出与一键复现 URL。


## 模型页

「模型」标签列出游戏里每一个独立模型（4 类塔 × 3 级 = 12、27 种怪物、3 个战斗单位、
5 个建筑、5 张地形、38 个道具、6 个投射物，共 96 个）。每行左边是 256px 缩略图，中间是名称、简介
与三角数 / 包围盒，最右侧的「导出 GLB」直接下载该模型的可独立使用 glTF 2.0 文件。

地形模型只含地形本体（地面、水/熔岩、崖壁与地层，每个 biome 固定种子生成，**不含**城堡、灯塔、
洞窟、桥、塔位与任何散布道具）。地形行的「场景」按钮打开该地形的场景描述列表：每个模型 id 出现
多少次、每个实例在地形规范化空间里的坐标 / 旋转 / 缩放（x/z 居中、最低点 y = 0、1 单位 = 1 格），
并可下载为 `scene-<key>.json`。`buildBoard` 的 `SCENE_CAPTURE` 钩子记录这些放置，地形模型和场景
描述列表组合起来就是完整战场。这个列表留给下一阶段的场景编辑：改好地形后按列表把模型放回去。

页面读的是生成物：`models.js`（元数据）+ `models/thumbs/*.png` + `models/glb/*.glb`。它们由
`node tools/engine/gen-models.js` 生成 —— 脚本通过 `tools/cdp.js` 无头打开游戏，在页面里用
`src/96-studio.js` 的 `__wdStudio` 逐个搭建模型、渲染缩略图并调用 `src/95-export.js` 导出 GLB。
改了模型配方后重新跑一次即可：

```bash
python3 tools/build.py
node tools/engine/gen-models.js
```

引擎页里的名称与简介跟随当前语言（`zh-Hans` 中文，其余英文），数据取自游戏自己的
`src/03-strings.js`。

## 手机上

宽度 ≤ 860px 时：顶栏按钮自动换行、左侧标签变横向条、语言页拆成「语言 / 键表 / 检查器」三个视图（点一行会自动切到检查器），宽表格改为横向滚动；≤ 540px 高的横屏会压缩顶栏和标签条。判定用 CSS 媒体查询，没有任何触摸专属代码路径。
