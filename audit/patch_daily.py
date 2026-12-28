def edit(path, reps):
    s = open(path).read()
    for old, new in reps:
        assert s.count(old) == 1, f'{path}: NOT FOUND x{s.count(old)}: {old[:70]!r}'
        s = s.replace(old, new)
    open(path, 'w').write(s)
    print('edited', path)

edit('src/daily.ts', [
    ('''// Only live values are drawn over daily-art3.png: the two stat numbers,
// the green progress fill along the road, and the five numbered node
// badges (which double as the claim buttons). No other elements --
// everything else, labels included, is baked into the artwork.''',
     '''// Only live values are drawn over daily-art3.png: the two stat numbers.
// The baked gold number coins double as invisible claim buttons (a wide
// transparent hotspot over each medallion). No other elements --
// everything else, labels included, is baked into the artwork.'''),
    ('''// Dirt-road curves between the node discs (design px, measured on the artwork).
const SEGS = [
  'M246,539 C350,570 475,489 515,409',
  'M515,409 C590,427 640,450 717,464',
  'M717,464 C800,495 900,520 962,572',
  'M962,572 C1035,575 1128,552 1175,493',
];
''', ""),
    ('''const BADGES: [number, number, number, number][] = [
  [222, 430, 64, 64],
  [485, 309, 64, 64],
  [680, 276, 64, 64],
  [921, 460, 64, 64],
  [1141, 393, 64, 64],
];''',
     '''const BADGES: [number, number, number, number][] = [
  [186, 479, 120, 120],
  [455, 349, 120, 120],
  [657, 404, 120, 120],
  [902, 512, 120, 120],
  [1115, 433, 120, 120],
];'''),
    ('''const TRIM = 60; // px kept clear at segment ends so the fill never paints over a node disc
// Band widths/colors measured on the artwork's painted green band (perspective tapers along the path).
const WIDTHS = [42, 38, 40, 42];
const COLORS = ['#82d904', '#8ee71e', '#8ce41c', '#8ae01a'];
const EDGES = ['#5fb90a', '#6ec328', '#6ebd24', '#6cb923'];
''', ""),
    ('''  function build(popIndex = -1) {''', '''  function build() {'''),
    ('''    const svg = `<svg class="dailyPath" viewBox="0 0 1376 768" aria-hidden="true">` +
      SEGS.map((d, i) =>
        `<path class="edge" data-seg="${i}" style="stroke-width:${WIDTHS[i] + 3};stroke:${EDGES[i]}" d="${d}"/>` +
        `<path class="fill" data-seg="${i}" style="stroke-width:${WIDTHS[i]};stroke:${COLORS[i]}" d="${d}"/>`).join('') + `</svg>`;

''', ""),
    ('''    stage.innerHTML = svg + nums;''', '''    stage.innerHTML = nums;'''),
    ("""      b.className = 'dailyBadge ' + (i < 3 ? 'brown' : 'pale') +
        (st.ready ? ' ready' : '') + (i === popIndex ? ' pop' : '');""",
     """      b.className = 'dailyBadge ghost' + (st.ready ? ' ready' : '');"""),
    ('''        build(i);''', '''        build();'''),
    ('''  function trimDashes() {
    const { values } = dailyState();
    stage.querySelectorAll<SVGPathElement>('path[data-seg]').forEach((path) => {
      const i = Number(path.dataset.seg);
      const L = path.getTotalLength();
      const claimed = p.claims[`4:${i}`] === new Date().toDateString();
      const frac = claimed ? 1 : Math.min(1, values[i] / QUESTS[i].goal);
      const fillLen = Math.max(0, Math.min(L - TRIM * 2, frac * L - TRIM));
      path.style.strokeDasharray = `${TRIM} ${fillLen} ${L}`;
    });
  }''',
     '''  function trimDashes() {
    // Progress path intentionally absent; baked coins are the only markers.
  }'''),
])
edit('src/home.css', [
    ('''.dailyBadge.ready { cursor:pointer; animation:dailyBadgePulse 1.5s ease-in-out infinite }''',
     '''.dailyBadge.ghost { background:transparent; border:0; box-shadow:none; color:transparent; text-shadow:none; font-size:0 }
.dailyBadge.ready { cursor:pointer; animation:dailyBadgePulse 1.5s ease-in-out infinite }'''),
])
print('DAILY OVERLAYS REMOVED OK')
