#!/usr/bin/env python3
"""P1 patch: wire the 29 retention/social/help pages into club.ts.

All replacements are asserted (count == 1) so a drifted file fails loudly.
The big page block lives in audit/p1_block.txt (read verbatim, with a few
small fix-ups applied first).
"""
import io

CLUB = 'src/club.ts'
CSS = 'src/club.css'

block = io.open('audit/p1_block.txt', encoding='utf-8').read()
# --- fix-ups on the block ---------------------------------------------------
fixes = [
    ('<p><button type="button" data-act="negotiate" style="display:none"></button></p>', ''),
    ("        actions.set('negotiate', () => 'spin');\n", ''),
    ("        if (locked) btn(760, 600, 450, 62, '🔒 Locked — clear previous level', 'lvPlay');\n", ''),
    ("setPref('bloom:buzz' in {} ? 'buzz' : 'buzz'", "setPref('buzz'"),
    ("        const pet0 = jget('pet', petDef) as typeof petDef;\n", ''),
    ("const seedMsgs = (name: string): Msg[] => [", "const seedMsgs = (_name: string): Msg[] => ["),
]
for old, new in fixes:
    assert block.count(old) == 1, f'block fix anchor not unique: {old[:60]!r} x{block.count(old)}'
    block = block.replace(old, new)

s = io.open(CLUB, encoding='utf-8').read()
def rep(old, new, tag):
    global s
    assert s.count(old) == 1, f'{tag}: anchor count {s.count(old)}'
    s = s.replace(old, new)
    print(tag, 'OK')

rep("import { player as p, boosts, boostPrice } from './progress.ts';",
    "import { player as p, boosts, boostPrice, skins } from './progress.ts';", 'IMPORT-SKINS')
rep("import { achBodyHTML, checkAchievements, unlockedAch } from './achievements.ts';",
    "import { achBodyHTML, checkAchievements, unlockedAch, ACH } from './achievements.ts';", 'IMPORT-ACH')
rep("import { cleared as trailCleared, CHAPTERS, openTrail } from './levels.ts';",
    "import { cleared as trailCleared, CHAPTERS, openTrail, levels, getStars } from './levels.ts';", 'IMPORT-LEVELS')
rep("const ENRICH_PAGES = [34, 35, 37];",
    "const ENRICH_PAGES = [34, 35, 37, 33, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 65, 66, 67];\n  const P1_PAGES = [33, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 59, 60, 61, 62, 63, 64, 65, 66, 67];",
    'PAGES')
rep("let seedType = 0, selDeco = -1, legalDoc = 0;",
    "let seedType = 0, selDeco = -1, legalDoc = 0;\n  let notifFilter = 'All', collTab = 0, storyChap = 0, storyLevel = 0, onboardStep = 0, mapTool = 'T', chatFriend = '', selFriend = '', rankTab = 0, helpCtrl = 'Touch', evDay = 0, faqOpen = -1, faqQuery = '', friendQuery = '', versusMode = 'Race to 25';",
    'STATE')
rep("    if (page === 34) {\n      // My Garden: planting page",
    block + "    if (page === 34) {\n      // My Garden: planting page", 'BLOCK')
rep("pill('🎨 Decorate',35,14.2,11.6);",
    "pill('🎨 Decorate',35,14.2,11.6);\n      pill('✨ More',67,26.6,11.6);", 'HUB-PILL')
rep('<button data-act="link">Link Account</button><button data-page="37">Legal Center</button>',
    '<button data-page="66">Link Account</button><button data-page="42">Settings+</button><button data-page="37">Legal Center</button>', 'ACCOUNT-LINKS')

io.open(CLUB, 'w', encoding='utf-8').write(s)

css = io.open(CSS, encoding='utf-8').read()
if 'P1 pages' not in css:
    css += """
/* P1 pages (club.ts P1_PAGES): panel inner controls + shared widgets. */
#club .redoPage .redoPanel button:not(.tgl) { font:900 1.05cqw system-ui; background:linear-gradient(#bdee55,#65c22d); border:.15cqw solid #fff7bb; border-radius:.7cqw; color:#204c13; padding:.35cqw 1cqw; cursor:pointer; box-shadow:0 .2cqw #398621; margin:.15cqw }
#club .redoPage .redoPanel button:disabled { opacity:.45; cursor:default }
#club.largeText .redoPanel { font-size:1.62cqw }
#club .redoBtn { white-space:pre-line }
#club .p1Row { display:flex; align-items:center; gap:.8cqw; justify-content:space-between; padding:.45cqw .2cqw; border-bottom:1px dashed #c99a55 }
#club .p1Row .grow { flex:1 }
#club .mapGrid { display:grid; grid-template-columns:repeat(10,1fr); gap:.35cqw }
#club .mapCell { aspect-ratio:1; font-size:1.5cqw; padding:0 !important; display:flex; align-items:center; justify-content:center }
#club .wheelDisc { width:17cqw; height:17cqw; margin:1cqw auto; border-radius:50%; border:.35cqw solid #9a6428; display:flex; align-items:center; justify-content:center; text-align:center; font-size:1.5cqw; font-weight:900; color:#5d3410; background:conic-gradient(#ffd23f 0 12%,#7ed957 12% 25%,#ff8fab 25% 37%,#8ecae6 37% 50%,#ffb52e 50% 62%,#c77dff 62% 75%,#95d5b2 75% 87%,#f4a261 87% 100%) }
#club .chatBubble { display:inline-block; max-width:78%; padding:.4cqw .8cqw; border-radius:1cqw; margin:.25cqw 0; background:#fffdf0; border:.12cqw solid #c99a55 }
#club .chatMe { text-align:right }
#club .chatMe .chatBubble { background:#d9f7a8 }
"""
    io.open(CSS, 'w', encoding='utf-8').write(css)
    print('CSS OK')
else:
    print('CSS already present, skipped')
print('DONE')
