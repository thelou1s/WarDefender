#!/usr/bin/env python3
"""Build tools/engine/i18n.js — the string catalog the engine page edits.

Every key here must exist in the game as T('key') after the i18n wiring,
and tools/engine/check.js verifies both directions.
"""
import json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# (key, group, en, context, max_chars, zh-Hans)  — ja filled separately (partial on purpose)
K = [
    # ---------------- HUD: wave plate, counters ----------------
    ("hud.wave", "hud", "Wave {n}", "HUD 顶部波次牌；开局横幅", 14, "第 {n} 波"),
    ("hud.nextWave", "hud", "Next wave in {n}", "波间倒计时", 18, "下一波 {n}"),
    ("hud.callNow", "hud", "Call now · +{n}", "桌面端悬停波次牌", 18, "立即召唤 · +{n}"),
    ("hud.callNowTap", "hud", "Tap to call · +{n}", "触屏端悬停波次牌", 18, "点击召唤 · +{n}"),
    ("hud.onRoad", "hud", "{n} on the road", "波次进行中的计数", 16, "路上 {n} 只"),
    ("hud.youCommand", "hud", "You command", "右上指挥面板标题", 14, "你在指挥"),
    ("hud.aiCommander", "hud", "AI commander", "右上指挥面板标题", 14, "AI 指挥"),
    ("hud.clickPadTake", "hud", "Click a pad to take over", "指挥面板副标题", 26, "点一座塔接管"),
    ("hud.clickAI", "hud", "Click here for the AI", "指挥面板副标题", 24, "点此交还 AI"),
    ("hud.tapPadPlay", "hud", "Tap a pad to play", "触屏指挥面板副标题", 22, "点一座塔开始"),
    ("hud.tapAI", "hud", "Tap for the AI", "触屏指挥面板副标题", 20, "点此交给 AI"),
    ("hud.best", "hud", "Best run: wave {n}", "标题卡最佳成绩", 20, "最佳：第 {n} 波"),
    ("hud.armed", "hud", "{name}: click a pad", "键盘选中塔型后的跟随提示", 30, "{name}：点击塔位"),

    # ---------------- Hints under the board ----------------
    ("hint.join", "hint", " · ", "提示行分隔符", 4, " · "),
    ("hint.desktop.build", "hint", "Click a pad to build", "桌面提示 1/4", 22, "点塔位建造"),
    ("hint.desktop.pick", "hint", "1-4 pick a tower", "桌面提示 2/4", 22, "1-4 选塔"),
    ("hint.desktop.call", "hint", "Space calls the next wave", "桌面提示 3/4", 28, "空格召唤下一波"),
    ("hint.desktop.view", "hint", "Wheel zooms, drag moves the view", "桌面提示 4/4", 32, "滚轮缩放，拖动查看"),
    ("hint.touch.build", "hint", "Tap a pad to build", "触屏提示 1/3", 22, "点塔位建造"),
    ("hint.touch.look", "hint", "Drag to look around", "触屏提示 2/3", 22, "拖动环视"),
    ("hint.touch.zoom", "hint", "Pinch or double-tap to zoom", "触屏提示 3/3", 30, "双指或双击缩放"),

    # ---------------- Build / upgrade card ----------------
    ("menu.title", "menu", "Build here", "建塔菜单标题", 16, "在此建造"),
    ("menu.choose", "menu", "Choose a tower", "建塔菜单说明 1/3", 18, "选择一座塔"),
    ("menu.hoverHint", "menu", "Hover or press 1 to 4 to see what each does.", "建塔菜单说明 2/3（桌面）", 48, "悬停或按 1-4 查看各塔详情。"),
    ("menu.tapHint", "menu", "Tap one to see what it does, then tap it again to build.", "建塔菜单说明（触屏）", 56, "点一下查看详情，再点一次建造。"),
    ("menu.tapAgain", "menu", "Tap again to build", "触屏二次确认", 20, "再点一次建造"),
    ("menu.noGold", "menu", "Not enough gold yet", "金币不足", 22, "金币不足"),
    ("card.upgrade", "menu", "Upgrade {cost}", "升级按钮", 16, "升级 {cost}"),
    ("card.sell", "menu", "Sell +{n}", "卖出按钮", 14, "卖出 +{n}"),
    ("card.confirm", "menu", "Confirm +{n}", "卖出二次确认", 16, "确认 +{n}"),
    ("card.maxLevel", "menu", "Max level", "满级按钮", 14, "已满级"),
    ("card.rangeDamage", "menu", "Range {r} · Damage {d}", "塔属性行", 26, "射程 {r} · 伤害 {d}"),
    ("card.nextRangeDamage", "menu", "Next: range {r} · damage {d}", "下一级属性行", 30, "下一级：射程 {r} · 伤害 {d}"),
    ("card.footmen", "menu", "{n} footmen · {hp} health", "卫兵哨所属性行", 28, "{n} 名步兵 · {hp} 生命"),
    ("card.nextFootmen", "menu", "Next: {n} footmen · {hp} health", "卫兵哨所下一级", 32, "下一级：{n} 名步兵 · {hp} 生命"),
    ("card.kills", "menu", "{n} kills", "满级后的击杀数", 14, "{n} 击杀"),

    # ---------------- Monster callouts ----------------
    ("tip.newTag", "tip", "New: {name}", "首次遇怪提示标题", 24, "新怪物：{name}"),
    ("tip.bossTag", "tip", "Boss: {name}", "Boss 提示标题", 26, "Boss：{name}"),

    # ---------------- Flow / banners ----------------
    ("flow.bossDefeated", "flow", "Boss defeated", "清层后 HUD 副标题", 20, "Boss 已伏诛"),
    ("flow.fireDied", "flow", "The fire has died", "失败时 HUD 副标题", 20, "火焰已熄"),
    ("flow.newPass", "flow", "A new pass awaits", "过渡期 HUD 副标题", 20, "新的关隘"),
    ("flow.beaconOut", "flow", "The beacon is out", "失败横幅", 22, "灯塔熄灭了"),
    ("flow.passHolds", "flow", "The pass holds", "清层横幅", 20, "守住了关隘"),
    ("flow.waveBoss", "flow", "Wave {n} · {boss}", "Boss 波横幅", 30, "第 {n} 波 · {boss}"),

    # ---------------- Bottom bar / buttons ----------------
    ("ui.pause", "ui", "Pause (P)", "暂停按钮", 12, "暂停 (P)"),
    ("ui.resume", "ui", "Resume (P)", "继续按钮", 12, "继续 (P)"),
    ("ui.speed", "ui", "Speed (Tab)", "速度按钮", 12, "速度 (Tab)"),
    ("ui.zoomIn", "ui", "Zoom in (+)", "放大按钮", 12, "放大 (+)"),
    ("ui.zoomOut", "ui", "Zoom out (-)", "缩小按钮", 12, "缩小 (-)"),
    ("ui.fullscreen", "ui", "Full screen", "全屏按钮", 14, "全屏"),
    ("ui.follow", "ui", "Follow the fight", "手动镜头后的回归按钮", 20, "跟随战场"),
    ("ui.paused", "ui", "Paused", "暂停浮牌", 14, "已暂停"),
    ("ui.sound", "ui", "Sound", "声音按钮（未解锁时）", 12, "声音"),
    ("ui.soundOff", "ui", "Sound is off (M)", "静音提示", 18, "声音已关 (M)"),
    ("ui.soundOn", "ui", "Sound is on (M)", "开启声音提示", 18, "声音已开 (M)"),
    ("ui.clickSound", "ui", "Click for sound", "声音未解锁（桌面）", 18, "点击开启声音"),
    ("ui.tapSound", "ui", "Tap for sound", "声音未解锁（触屏）", 18, "点击开启声音"),

    # ---------------- Title card ----------------
    ("card.title", "card", "WarDefender", "标题卡主标题", 14, "WarDefender"),
    ("card.flavor", "card", "{biome} · The commander plays until you take over.", "标题卡副标题（含地形名）", 60, "{biome} · 指挥官会接手，直到你亲自上阵"),

    # ---------------- Shell ----------------
    ("shell.loading", "shell", "Lighting the beacon", "加载文案", 24, "正在点亮灯塔"),
    ("shell.error", "shell", "WarDefender could not start.", "WebGL2 缺失", 30, "WarDefender 无法启动"),
    ("shell.errorHint", "shell", "It needs a browser with WebGL 2 turned on.", "WebGL2 缺失说明", 44, "需要开启 WebGL 2 的浏览器"),
    ("shell.errorWhy", "shell", "WebGL 2 is off in this browser right now.", "错误页·原因", 44, "这个浏览器现在用不了 WebGL 2"),
    ("shell.fix1", "shell", "Quit the browser completely (not just this tab) and open it again.", "错误页·修复 1", 64, "把浏览器完全退出（不只是关标签页），重新打开"),
    ("shell.fix2", "shell", "If that fails, restart the machine: a wedged GPU driver hits every 3D page.", "错误页·修复 2", 74, "还不行就重启电脑：显卡驱动卡住时所有 3D 网页都会失败"),
    ("shell.fix3", "shell", "Check chrome://gpu for \"hardware acceleration\", or try Safari or another browser.", "错误页·修复 3", 74, "看一下 chrome://gpu 里的硬件加速状态，或换 Safari 等浏览器"),
    ("shell.retry", "shell", "Try again", "错误页·重试按钮", 12, "重试"),
    ("shell.diag", "shell", "WebGL 2 available: {ok} · {ua}", "错误页·诊断行", 64, "WebGL 2 可用：{ok} · {ua}"),
]

TOWERS = {
    "archer": ("Archer tower", "箭塔", ["Fast flaming arrows.", "Can hit flyers."], ["迅捷的火箭。", "可攻击飞行单位。"]),
    "bombard": ("Bombard", "火炮", ["Slow shells that burst.", "Ground targets only."], ["缓慢的炮弹，落地炸开。", "只能攻击地面目标。"]),
    "spire": ("Storm spire", "风暴尖塔", ["Chain lightning that slows.", "Can hit flyers."], ["连锁闪电，并减速。", "可攻击飞行单位。"]),
    "guard": ("Guard post", "卫兵哨所", ["Footmen who block", "and duel on the road."], ["步兵会拦路", "并在路上近战。"]),
}

MONS = {
    "skel": ("Skeleton", "骷髅兵", None),
    "rat": ("Giant rat", "巨鼠", ("Fast and frail. Comes in packs.", "又快又脆，成群出现。")),
    "slime": ("Slime", "史莱姆", ("Splits in two when it dies.", "死亡时分裂成两只。")),
    "slimelet": ("Slimelet", "小史莱姆", None),
    "knight": ("Skeleton knight", "骷髅骑士", ("Its armor turns most arrows.", "护甲能弹开大部分箭矢。")),
    "bat": ("Bat", "蝙蝠", ("Flies over the road. Only archers and spires reach it.", "飞越道路，只有箭塔和尖塔够得着。")),
    "ghoul": ("Ghoul", "食尸鬼", ("Runs faster the more it is hurt.", "受伤越重，跑得越快。")),
    "spider": ("Cave spider", "洞穴蜘蛛", ("Slips past your footmen.", "能从你的步兵身边溜过。")),
    "scarab": ("Scarab", "圣甲虫", None),
    "wolf": ("Dire wolf", "恐狼", ("Fast, and it bites hard.", "速度极快，咬得很痛。")),
    "bomber": ("Sapper", "炸药兵", ("Its powder keg blows up friend and foe.", "火药桶会同时炸伤敌我。")),
    "wraith": ("Wraith", "幽灵", ("Arrows and swords miss while it fades.", "隐身时箭矢与刀剑都会落空。")),
    "toad": ("Bog toad", "沼泽蟾蜍", ("Covers ground in long hops.", "靠长距离跳跃推进。")),
    "wisp": ("Wisp", "鬼火", ("A fast flyer. Easy to kill, hard to catch.", "飞得快，好杀不好追。")),
    "drummer": ("War drummer", "战鼓手", ("Speeds up everything near it.", "让周围单位都加速。")),
    "gargoyle": ("Gargoyle", "石像鬼", ("A flyer that shrugs off arrows.", "飞行单位，无视箭矢。")),
    "necro": ("Necromancer", "死灵法师", ("Raises skeletons as it walks.", "边走边召唤骷髅。")),
    "mummy": ("Mummy", "木乃伊", ("Bursts into scarabs when it falls.", "倒下时爆出一群甲虫。")),
    "brute": ("Troll", "巨魔", ("Heals unless you keep hitting it.", "不持续输出就会回血。")),
    "golem": ("Golem", "石魔", ("Shrugs off arrows and is hard to slow.", "无视箭矢，且难以减速。")),
    "brood": ("Brood mother", "巢母", ("Bursts into spiders when it falls.", "倒下时爆出一群蜘蛛。")),
    "giant": ("Bone Giant", "骸骨巨人", ("Slow and enormous. Hit it with everything.", "缓慢而巨大，火力全上。")),
    "ogre": ("Ogre", "食人魔", ("Smashes footmen aside.", "把步兵砸到一边。")),
    "jotun": ("Frost Jotun", "霜巨人", ("Its stomp freezes nearby towers.", "踩踏会冻结附近的塔。")),
    "queen": ("Brood Queen", "蛛后", ("Keeps hatching spiders.", "不断孵化蜘蛛。")),
    "colossus": ("Magma Colossus", "熔岩巨像", ("Speeds up when it is nearly dead.", "残血时会加速。")),
    "king": ("The Buried King", "埋骨之王", ("Summons mummies to walk with him.", "召唤木乃伊随行。")),
}

BIOMES = {
    "ashen": ("Ashen Pass", "灰烬隘口"),
    "frost": ("Frostfall", "霜降之地"),
    "fen": ("Mirefen", "泥沼"),
    "ember": ("Emberscar", "余烬裂谷"),
    "dunes": ("Duskmesa", "暮色台地"),
}

# Partial Japanese — deliberately incomplete so the editor shows real coverage gaps.
JA = {
    "hud.wave": "ウェーブ {n}",
    "hud.nextWave": "次のウェーブまで {n}",
    "hud.onRoad": "路上に {n}",
    "hud.youCommand": "あなたが指揮",
    "hud.aiCommander": "AI 指揮",
    "flow.bossDefeated": "ボス撃破",
    "flow.fireDied": "火が消えた",
    "flow.newPass": "新たな峠",
    "flow.beaconOut": "灯台が消えた",
    "flow.passHolds": "峠を守り切った",
    "menu.title": "ここに建てる",
    "menu.choose": "塔を選ぶ",
    "card.maxLevel": "最大レベル",
    "ui.pause": "一時停止 (P)",
    "ui.resume": "再開 (P)",
    "ui.soundOff": "消音 (M)",
    "tower.archer.name": "弓塔",
    "mon.skel.name": "スケルトン",
    "biome.ashen.name": "灰の峠",
}

keys = []
for k, g, en, where, mx, zh in K:
    keys.append({"k": k, "g": g, "en": en, "where": where, "max": mx, "t": {"zh-Hans": zh}})

for tid, (en, zh, desc_en, desc_zh) in TOWERS.items():
    keys.append({"k": f"tower.{tid}.name", "g": "towers", "en": en, "where": f"塔卡片标题（{tid}）", "max": 18, "t": {"zh-Hans": zh}})
    for i, (de, dz) in enumerate(zip(desc_en, desc_zh), 1):
        keys.append({"k": f"tower.{tid}.desc{i}", "g": "towers", "en": de, "where": f"塔卡片说明第 {i} 行（{tid}）", "max": 26, "t": {"zh-Hans": dz}})

for mid, (en, zh, tip) in MONS.items():
    keys.append({"k": f"mon.{mid}.name", "g": "monsters", "en": en, "where": f"怪物名（{mid}）", "max": 20, "t": {"zh-Hans": zh}})
    if tip:
        de, dz = tip
        keys.append({"k": f"mon.{mid}.tip", "g": "monsters", "en": de, "where": f"首次遇怪提示（{mid}）", "max": 52, "t": {"zh-Hans": dz}})

for bid, (en, zh) in BIOMES.items():
    keys.append({"k": f"biome.{bid}.name", "g": "biomes", "en": en, "where": f"地形名（{bid}）", "max": 16, "t": {"zh-Hans": zh}})

for k, v in JA.items():
    for e in keys:
        if e["k"] == k:
            e["t"]["ja"] = v
            break
    else:
        raise SystemExit("ja key not in catalog: " + k)

groups = [
    {"id": "hud", "name": "HUD", "icon": "wave", "note": "波次牌、计数、指挥面板"},
    {"id": "hint", "name": "提示", "icon": "hint", "note": "棋盘下方的操作提示"},
    {"id": "menu", "name": "菜单与卡片", "icon": "card", "note": "建塔、升级、卖出的卡片文案"},
    {"id": "tip", "name": "怪物提示", "icon": "skull", "note": "首次遇怪与 Boss 提示标题"},
    {"id": "flow", "name": "阶段与横幅", "icon": "flag", "note": "清层、失败、过渡横幅"},
    {"id": "ui", "name": "按钮与状态", "icon": "gear", "note": "底栏按钮、静音、镜头"},
    {"id": "card", "name": "标题卡", "icon": "crown", "note": "开局标题、地形名、最佳成绩"},
    {"id": "shell", "name": "页面外壳", "icon": "page", "note": "标题、加载、错误提示"},
    {"id": "towers", "name": "塔", "icon": "tower", "note": "4 座塔的名称与说明"},
    {"id": "monsters", "name": "怪物", "icon": "monster", "note": "27 种怪物的名称与提示"},
    {"id": "biomes", "name": "地形", "icon": "map", "note": "5 张地图的名称"},
]

doc = {
    "meta": {"version": 1, "source": "en", "game": "WarDefender", "updated": "2026-12-04"},
    "languages": [
        {"id": "en", "name": "English", "native": "English", "dir": "ltr", "renderer": "pixel", "role": "source"},
        {"id": "zh-Hans", "name": "Chinese (Simplified)", "native": "简体中文", "dir": "ltr", "renderer": "system"},
        {"id": "ja", "name": "Japanese", "native": "日本語", "dir": "ltr", "renderer": "system"},
    ],
    "groups": groups,
    "keys": keys,
}

out = os.path.join(ROOT, "tools", "engine", "i18n.js")
with open(out, "w", encoding="utf-8") as f:
    f.write("// Generated by tools/engine/catalog.py — edit the catalog there, then re-run.\n")
    f.write("window.WD_I18N = ")
    f.write(json.dumps(doc, ensure_ascii=False, indent=1))
    f.write(";\n")

print("wrote", out, "with", len(keys), "keys")

# ---- shipped game bundle ---------------------------------------------------
langs = [l for l in doc["languages"]]
strings = {}
for l in langs:
    lid = l["id"]
    if lid == "en":
        strings[lid] = {e["k"]: e["en"] for e in keys}
    else:
        table = {}
        for e in keys:
            v = e["t"].get(lid)
            if v:
                table[e["k"]] = v
        strings[lid] = table
bundle = {
    "version": 1,
    "source": "en",
    "languages": [{"id": l["id"], "name": l["name"], "native": l["native"], "dir": l.get("dir", "ltr"), "renderer": l.get("renderer", "system"), "role": l.get("role", "target")} for l in langs],
    "strings": strings,
}
gp = os.path.join(ROOT, "src", "03-strings.js")
lines = ["// Generated by tools/engine/catalog.py (or exported by the engine page) — do not hand-edit.", "window.WD_STRINGS = {"]
lines.append('  "version": %d,' % bundle["version"])
lines.append('  "source": %s,' % json.dumps(bundle["source"]))
lines.append('  "languages": %s,' % json.dumps(bundle["languages"], ensure_ascii=False))
lines.append('  "strings": {')
for i, l in enumerate(langs):
    comma = "," if i < len(langs) - 1 else ""
    lines.append('    %s: %s%s' % (json.dumps(l["id"]), json.dumps(bundle["strings"][l["id"]], ensure_ascii=False), comma))
lines.append('  }')
lines.append('};')
with open(gp, "w", encoding="utf-8") as f:
    f.write("\n".join(lines) + "\n")
print("wrote", gp, "with", len(bundle["strings"]["en"]), "en strings")
