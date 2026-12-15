#!/usr/bin/env python3
"""Generate original, lightweight SVG pickup icons for Adventure mode."""
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / 'assets' / 'powerups'
OUT.mkdir(parents=True, exist_ok=True)

ICONS = {
    'mushroom': '''<path d="M29 50Q23 32 32 23Q48 8 64 23Q73 32 67 50Z" fill="#ffb64c"/><path d="M38 48L38 68Q48 75 58 68L58 48Z" fill="#fff3ca"/><circle cx="39" cy="33" r="5" fill="#fff5c9"/><circle cx="57" cy="29" r="6" fill="#fff5c9"/><circle cx="49" cy="59" r="2" fill="#6b583b"/>''',
    'coin': '''<circle cx="48" cy="48" r="27" fill="#ffc93d"/><circle cx="48" cy="48" r="20" fill="#ffe98c" stroke="#d99623" stroke-width="3"/><path d="M48 31l4.7 10 10.8 1.2-8 7.7 2.2 10.7-9.7-5.4-9.7 5.4 2.2-10.7-8-7.7 10.8-1.2Z" fill="#f5ad20" stroke="none"/>''',
    'crystal': '''<path d="M48 15L70 36 61 68 48 80 35 68 26 36Z" fill="#7ce7f0"/><path d="M48 15L48 80 35 68 26 36Z" fill="#d2a5ff" stroke="none"/><path d="M48 15L70 36 48 41 26 36Z" fill="#fff6d2" stroke="none"/><path d="M48 41L61 68 48 80 35 68Z" fill="#ff93ce" stroke="none"/><path d="M48 15L70 36 61 68 48 80 35 68 26 36Z" fill="none"/>''',
    'lucky': '''<path d="M48 15L57 35 78 37 62 52 67 74 48 63 29 74 34 52 18 37 39 35Z" fill="#ffd84f"/><circle cx="42" cy="45" r="2" fill="#745229" stroke="none"/><circle cx="54" cy="45" r="2" fill="#745229" stroke="none"/><path d="M43 53Q48 57 53 53" fill="none"/>''',
    'fire': '''<path d="M48 69V48M48 65Q35 60 31 67M48 61Q61 54 65 63" fill="none" stroke="#57a86b" stroke-width="7"/><path d="M48 14C55 26 67 24 69 39C71 52 60 59 48 59C36 59 25 52 27 39C29 27 40 25 48 14Z" fill="#ff7954"/><path d="M48 31C54 38 58 40 57 47C55 55 41 55 39 47C38 42 42 36 48 31Z" fill="#ffe46e" stroke="none"/>''',
    'ice': '''<path d="M48 70V49M48 64Q35 60 30 68M48 63Q61 58 66 65" fill="none" stroke="#60af91" stroke-width="7"/><circle cx="48" cy="37" r="22" fill="#a2edff"/><path d="M48 21V53M34 29L62 45M34 45L62 29M48 21l-4 5M48 21l4 5M48 53l-4-5M48 53l4-5" fill="none" stroke="#fff" stroke-width="4"/>''',
    'shield': '''<path d="M48 13L73 23V45Q72 64 48 78Q24 64 23 45V23Z" fill="#7bdbf6"/><path d="M48 22L64 28V45Q63 58 48 68Q33 58 32 45V28Z" fill="#d7f8ff" stroke="none"/><path d="M48 29v24M36 41h24" fill="none" stroke="#65bce3" stroke-width="5"/>''',
    'lightning': '''<path d="M51 10L25 51H43L39 81 72 39H53L62 10Z" fill="#ffe35c"/><path d="M52 19L38 43H49" fill="none" stroke="#fff9bf" stroke-width="4"/>''',
    'boots': '''<path d="M31 21H53V46Q54 54 66 57Q74 59 74 67Q73 74 64 74H30Q24 74 24 67V53Q31 47 31 40Z" fill="#71baf4"/><path d="M25 64H73V69Q73 74 64 74H30Q24 74 24 68Z" fill="#fff3d7"/><path d="M33 30h17M33 38h17" fill="none" stroke="#eafaff" stroke-width="4"/><path d="M22 28l-10-5 5 10-8 2 14 5" fill="#fff"/>''',
    'ghost': '''<path d="M27 67V39Q27 19 48 18Q69 19 69 39V67L62 61 55 68 48 61 41 68 34 61Z" fill="#d8c9ff"/><circle cx="40" cy="41" r="3.5" fill="#5b538c" stroke="none"/><circle cx="56" cy="41" r="3.5" fill="#5b538c" stroke="none"/><path d="M43 51Q48 55 53 51" fill="none" stroke="#7770a0"/>''',
    'magnet': '''<path d="M25 24H39V49Q39 59 48 59Q57 59 57 49V24H71V49Q71 73 48 73Q25 73 25 49Z" fill="#f57478"/><path d="M25 24H39V37H25ZM57 24H71V37H57Z" fill="#a6edfc"/><path d="M33 45V49Q33 66 48 66" fill="none" stroke="#ffd6d1" stroke-width="4"/>''',
    'wings': '''<path d="M46 60Q26 69 16 55L25 55Q14 47 16 38L27 43Q21 31 25 23Q41 29 48 48Z" fill="#fff9de"/><path d="M50 60Q70 69 80 55L71 55Q82 47 80 38L69 43Q75 31 71 23Q55 29 48 48Z" fill="#dff5ff"/><circle cx="48" cy="53" r="8" fill="#ffd970"/>''',
    'giant': '''<path d="M22 50Q18 25 32 19Q48 10 64 19Q78 25 74 50Z" fill="#da8ef4"/><path d="M35 49V68Q48 77 61 68V49Z" fill="#fff2d8"/><path d="M32 26l5-10 6 9 5-12 5 12 6-9 5 10" fill="#ffe065"/><circle cx="37" cy="38" r="5" fill="#fff4d3"/><circle cx="59" cy="36" r="6" fill="#fff4d3"/>''',
    'evolution': '''<path d="M48 13L56 34 78 34 61 49 68 72 48 59 28 72 35 49 18 34 40 34Z" fill="#ffc942"/><path d="M48 24L53 39 68 39 56 49 61 63 48 54 35 63 40 49 28 39 43 39Z" fill="#fff5a7" stroke="none"/><path d="M18 21l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM76 53l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="#fff6cb" stroke="none"/>''',
    'prism': '''<path d="M31 32L17 25 20 40 13 48 20 56 17 71 31 64Z" fill="#ffb4d8"/><path d="M65 32L79 25 76 40 83 48 76 56 79 71 65 64Z" fill="#a9eafa"/><rect x="26" y="23" width="44" height="50" rx="20" fill="#ffe783"/><path d="M31 37Q48 24 65 37M30 49Q48 37 66 49M33 61Q48 50 63 61" fill="none" stroke="#f497c2" stroke-width="6"/><path d="M45 29l3-7 3 7 7 3-7 3-3 7-3-7-7-3Z" fill="#fff" stroke="none"/>''',
    'mini': '''<path d="M23 45Q25 24 48 24Q71 24 73 45Z" fill="#f5a5ca"/><path d="M23 53Q25 72 48 72Q71 72 73 53Z" fill="#f092ba"/><rect x="21" y="44" width="54" height="11" rx="5" fill="#fff2db"/><circle cx="41" cy="37" r="2" fill="#805b76" stroke="none"/><circle cx="55" cy="37" r="2" fill="#805b76" stroke="none"/><path d="M44 40Q48 43 52 40" fill="none"/>''',
    'honey': '''<path d="M33 22H63L61 31Q70 37 68 62Q67 74 58 75H38Q29 74 28 62Q26 37 35 31Z" fill="#ffc754"/><path d="M34 19H62V28H34Z" fill="#dd9a3d"/><path d="M30 45Q36 40 40 46Q44 52 49 46Q54 40 59 46Q64 50 67 45V62Q66 73 57 74H39Q30 73 29 62Z" fill="#ffe69a" stroke="none"/><path d="M42 58Q48 52 54 58Q54 64 48 67Q42 64 42 58Z" fill="#edab42" stroke="none"/>''',
    'gust': '''<path d="M47 69L43 50 20 35Q19 21 30 17L46 39 49 13Q60 10 65 19L57 42 77 29Q84 37 79 46L58 51 65 71Z" fill="#bdefff"/><circle cx="50" cy="48" r="11" fill="#fff5cb"/><path d="M48 59v17M42 76h13" fill="none" stroke="#ac7c52" stroke-width="6"/><path d="M17 56q-9 0-9 7t10 4M71 62q11-3 13 4t-8 7" fill="none" stroke="#85d5dd"/>''',
    'seed': '''<path d="M27 31Q48 36 69 31L74 68Q48 80 22 68Z" fill="#e3ad72"/><path d="M25 31Q48 38 71 31L67 22H29Z" fill="#ffe2a1"/><path d="M48 63V46M48 53Q33 54 34 43Q46 40 48 53ZM48 49Q49 36 62 38Q63 49 48 51Z" fill="#88cf8c" stroke="#579b69"/><path d="M39 70Q48 73 57 70" fill="none" stroke="#b47b4a"/>''',
    'comet': '''<path d="M47 25Q35 18 32 9Q47 12 53 23" fill="#78bf75"/><path d="M32 28Q49 20 66 29Q79 37 70 56Q62 73 40 79Q47 68 33 59Q20 49 25 37Q27 31 32 28Z" fill="#ff7a63"/><path d="M33 39Q36 30 45 30" fill="none" stroke="#ffd7a4" stroke-width="5"/><path d="M18 45L6 50 19 52M18 58L9 64 22 63" fill="none" stroke="#ffcd6e" stroke-width="5"/>''',
    'chest': '''<path d="M20 42Q20 23 48 23Q76 23 76 42V67Q76 73 70 73H26Q20 73 20 67Z" fill="#cc8a4e"/><path d="M20 42Q20 23 48 23Q76 23 76 42Z" fill="#eead61"/><path d="M20 45H76V54H20ZM35 25V72M61 25V72" fill="none" stroke="#ffe092" stroke-width="6"/><rect x="42" y="43" width="12" height="15" rx="3" fill="#fff1a6"/><circle cx="48" cy="49" r="2" fill="#986833" stroke="none"/>''',
}

for name, shapes in ICONS.items():
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
<defs><filter id="shadow" x="-35%" y="-35%" width="170%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#4c5d58" flood-opacity=".25"/></filter></defs>
<g filter="url(#shadow)" stroke="#59646b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">{shapes}</g>
</svg>\n'''
    (OUT / f'{name}.svg').write_text(svg, encoding='utf-8')
print(f'Generated {len(ICONS)} original pickup icons in {OUT}')
