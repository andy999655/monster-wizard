// 블록 요새 지키기 본체: 블록 세상에서 벽을 쌓고, 다섯 번 몰려오는 몬스터를 총으로 막아 마법 수정을 지킨다. 한 판 약 3분
// ARMPLAY.start({ d 난이도 0~6, map 0~2, tips, q 화질, auto, sens, snd, ac, music, done, menu, cards, lost }) 로 켠다. 앞뒤 화면과 기록은 arena.js 가 맡는다
// 칸: x, z 는 정수가 칸의 가운데, y 는 iy ~ iy+1. 땅은 y=0. 고정 블록은 st(색 번호), 내가 놓은 블록은 own(남은 힘)에 담는다
(() => {
  const { T, G, build, line, part, M, V, matBody } = ARM, { sin, cos, abs, min, max, hypot, PI, sqrt, atan2, random, round, floor: fl } = Math, TAU = PI * 2;
  const rnd = (a = 0, b = 1) => a + random() * (b - a), clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => a + (b - a) * t, one = a => a[random() * a.length | 0], angd = (a, b) => ((b - a) % TAU + TAU * 1.5) % TAU - PI;
  const X0 = -28, Z0 = -36, W = 57, D = 62, H = 14, AX = 13, AZ0 = -22, AZ1 = 15, CZ = 10, LIMIT = 240, BHP = 42, DOORS = [[0, -24], [-10, -24], [10, -24]];
  const GUN = {
    rapid: { n: '연발총', i: '🔫', rate: .12, dmg: 7, mag: 30, sp: .012, v: 85, re: 1.1, c: '#46e0ff', b: '#3b2491', f: 900 },
    ice: { n: '얼음 산탄총', i: '❄️', rate: .58, dmg: 8, mag: 7, sp: .07, v: 70, re: 1.2, c: '#a7efff', b: '#2a5aa8', f: 380, pel: 7, life: .36, slow: 1 },
    bolt: { n: '번개 저격총', i: '⚡', rate: .75, dmg: 54, mag: 6, sp: 0, v: 190, re: 1.3, c: '#ffe14d', b: '#5a3a9a', f: 1300 },
    boom: { n: '폭죽 대포', i: '💥', rate: .8, dmg: 60, mag: 9, sp: .003, v: 34, c: '#ff7a2a', b: '#8a2140', f: 240, splash: 3.6 }
  };
  // base: 수정을 한 번 때릴 때 깎는 힘, wall: 벽을 한 번 때릴 때 깎는 힘
  const FOE = {
    slime: { n: '젤리핑', m: 'bslime', hp: 30, r: .5, h: 1.2, v: 2.5, k: 'walk', dmg: 9, base: 3, wall: 10, p: 10 }, bat: { n: '박쥐콩', m: 'bbat', hp: 22, r: .5, h: 1.1, v: 2.9, k: 'air', fly: 3.1, dmg: 6, base: 2, p: 15, c: '#c07bff' },
    shroom: { n: '버섯몽', m: 'bshroom', hp: 36, r: .55, h: 1.5, v: 2, k: 'lob', dmg: 11, base: 4, wall: 8, p: 15, c: '#ff5a6e' }, knight: { n: '깡통기사', m: 'bknight', hp: 44, r: .42, h: 2, v: 2.3, k: 'gun', dmg: 6, base: 2, wall: 10, p: 20, c: '#ffb21a' },
    bomb: { n: '폭탄콩', m: 'bbomb', hp: 26, r: .45, h: 1.2, v: 3.9, k: 'bomb', dmg: 16, base: 9, wall: 60, p: 20 }, ghost: { n: '유령왕자', m: 'bghost', hp: 34, r: .48, h: 1.6, v: 1.9, k: 'ghost', dmg: 9, base: 4, p: 25 },
    golem: { n: '돌쿵이', m: 'bgolem', hp: 150, r: .75, h: 2.3, v: 1.5, k: 'walk', dmg: 15, base: 7, wall: 45, p: 40 }
  };
  const BOSS = [{ m: 'bgolem', n: '왕돌쿵이', s: 2, r: 1.5, h: 4.4, fly: 0, c: '#b06bff' }, { m: 'bdragon', n: '황금날개', s: 2, r: 1.5, h: 4, fly: 2.4, c: '#ff8a2a' }, { m: 'bghost', n: '유령대왕', s: 2.5, r: 1.4, h: 3.8, fly: .6, c: '#c07bff' }];
  const WAVES = [{ slime: 9, bat: 1 }, { slime: 7, shroom: 3, bat: 3, knight: 1 }, { knight: 6, slime: 5, bomb: 4, shroom: 1 }, { golem: 2, ghost: 4, knight: 4, bat: 4, bomb: 3 }, { slime: 5, knight: 4, bomb: 3, bat: 3, ghost: 2 }];
  const MAPS = [
    { n: '초록 들판', sky: ['#3f8dff', '#d9f2ff', '#8ccaff'], fog: '#c4e6ff', hemi: ['#e4f0ff', '#8a9a6a', 1.75], sun: ['#fff3d6', 2.4], top: ['#6cc648', '#64bb42', '#74d050'], dirt: '#a06a3c', path: ['#d9bd84', '#cfb077'], trunk: '#7a4d2c', leaf: ['#36983d', '#4fbe50', '#43ab47'], leaf2: ['#ff9fcf', '#ffb8dc', '#f48bc0'] },
    { n: '노을 사막', sky: ['#4a55d8', '#ffd7a0', '#ff9f8a'], fog: '#ffc9a0', hemi: ['#ffe6d0', '#a8785a', 1.75], sun: ['#ffe0b0', 2.3], top: ['#f0cd82', '#e8c274', '#f5d68f'], dirt: '#c98f54', path: ['#c9925c', '#bd8650'], trunk: '#4a8f3c', leaf: ['#5aa845', '#6cba50', '#4d9a3c'], leaf2: ['#ff7a5a', '#ff9468', '#f0654a'] },
    { n: '눈꽃 마을', sky: ['#3a7be0', '#f4f8ff', '#a8d4ff'], fog: '#dcecff', hemi: ['#eef6ff', '#8fa4c8', 1.65], sun: ['#fff2dc', 2.1], top: ['#f2f8ff', '#e6f0fc', '#ffffff'], dirt: '#9aa8c0', path: ['#b7c6de', '#a9bad4'], trunk: '#6b4a34', leaf: ['#2f7f78', '#e6f3ff', '#3d9188'], leaf2: ['#8fc8ff', '#ffffff', '#a8d8ff'] }
  ];
  const CARDS = {
    power: ['💪', '센 총알', '총의 힘이 25% 세져요', () => { g.up.dmg *= 1.25; }], fast: ['⏩', '빠른 손', '총을 20% 빨리 쏘아요', () => { g.up.rate *= .8; }], ice: ['❄️', '얼음 산탄총', '가까이에서 세고, 몬스터가 느려져요', () => addGun('ice')], bolt: ['⚡', '번개 저격총', '한 발이 아주 세요', () => addGun('bolt')],
    block: ['🧱', '블록 상자', '블록 18개를 더 받아요', () => { g.blocks += 18; }], hard: ['🏰', '튼튼한 벽', '벽이 거의 두 배 단단해져요', () => { g.up.wall *= 1.8; for (const [k, b] of g.own) b.hp *= 1.8; }], heal: ['💎', '수정 고치기', '우리 기지를 35 고쳐요', () => { g.base = min(100, g.base + 35); }],
    boom: ['💥', '폭죽 다발', '폭죽 대포를 4발 더 받아요', () => { g.ammo += 4; }], turret: ['🤖', '자동 대포', '수정 위에서 저절로 쏘아 줘요', () => { g.tur++; turret(); }], boots: ['👟', '바람 신발', '더 빨리 달리고 높이 뛰어요', () => { g.up.run *= 1.18; g.up.jump += .8; }]
  };
  let g = null;

  function start(o) {
    stop(); const map = MAPS[o.map % 3], root = document.createElement('div'); root.id = 'arena'; const slot = (k, i) => `<div class="aslot" data-k="${k}"><span>${i}</span><b></b></div>`;
    root.innerHTML = `<canvas id="acv"></canvas><div id="anum"></div><div class="avig"></div><div class="ahud"><div class="atop"><span class="achip" id="acount"></span><span class="achip asub" id="asub" hidden></span><div id="aboss" hidden><b></b><div class="abar"><i></i></div></div></div></div>
      <button id="apause" aria-label="잠깐 멈추기">Ⅱ</button><div id="acoin"></div><div id="afeed"></div><div class="across"><i></i></div><div id="ahit">✕</div><div id="adir"></div><div id="afind"></div><div id="amsg"></div>
      <div class="ajoy" id="ajoy"><i></i></div><div class="alife"><div class="aslots">${slot('gun', '🔫')}${slot('boom', '💥')}${slot('wall', '🧱')}${slot('stair', '🪜')}${slot('potion', '🧪')}</div><div class="abar hp"><i id="ahp"></i></div></div>
      <div class="abtn afire" id="afire">발사</div><div class="abtn ajump" id="ajump">점프</div><div class="abtn aswap" id="awall">벽<br>세우기</div>`;
    document.body.append(root); const $ = s => root.querySelector(s);
    const r = new T.WebGLRenderer({ canvas: $('#acv'), antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
    const s = new T.Scene(), c = new T.PerspectiveCamera(62, 1, .1, 400); s.fog = new T.Fog(map.fog, 34, 95);
    g = { o, map, root, $, r, s, c, t: 0, st: new Uint8Array(W * D * H), pal: [null], own: new Map(), foes: [], shots: [], loot: [], zones: [], line: [], wave: 0, phase: 'prep', clock: 12, base: 100, hitB: 9, blocks: 24, ammo: 3, potion: 1, tur: 0, tcd: 0, coins: 0, kills: 0, crits: 0, up: { dmg: 1, rate: 1, wall: 1, run: 1, jump: 0 }, tool: 'gun', got: [], pause: false, over: false, slow: 1, raf: 0, last: performance.now(), fr: [], q: o.q ?? 0, atk: 0, keys: {}, sens: o.sens || 1, auto: !!o.auto, yaw: 0, pitch: -.08, shake: 0, touch: -1e9, field: new Float32Array(W * D), dirty: true };
    world(); fxInit(); hero(); input(); quality(); size(); addEventListener('resize', size); hud(); msg('몬스터가 오기 전에 벽을 세워요!', '', 3200); g.raf = requestAnimationFrame(tick); return g;
  }
  function stop() { if (!g) return; const x = g; g = null; cancelAnimationFrame(x.raf); clearTimeout(mt); removeEventListener('resize', size); x.off?.(); x.root.remove(); x.r.dispose(); x.r.forceContextLoss(); }
  const QL = [[1.6, 1], [1.25, 1], [1, 0], [.75, 0], [.55, 0]];
  function quality() { const [p, sh] = QL[g.q]; g.r.setPixelRatio(min(devicePixelRatio || 1, p)); g.sun.castShadow = !!sh; }
  function size() { if (!g) return; const w = innerWidth, h = innerHeight; g.w = w; g.h = h; g.r.setSize(w, h); g.c.aspect = w / h; g.c.fov = w > h ? 60 : 72; g.c.updateProjectionMatrix(); g.root.classList.toggle('tall', h > w); }

  /* ---------- 블록 세상 ---------- */
  const at = (x, y, z) => (x - X0) + W * ((z - Z0) + D * y), inb = (x, z) => x >= X0 && x < X0 + W && z >= Z0 && z < Z0 + D, ci = (x, z) => (x - X0) + W * (z - Z0);
  const fixed = (x, y, z) => y < 0 || !inb(x, z) ? y < 5 : y < H && g.st[at(x, y, z)] > 0, key = (x, y, z) => x + ',' + y + ',' + z, mine = (x, y, z) => g.own.get(key(x, y, z)), solid = (x, y, z) => fixed(x, y, z) || !!mine(x, y, z);
  const top = (x, z) => { let y = 0; while (y < H && solid(x, y, z)) y++; return y; }, ground = (x, z) => top(round(x), round(z));
  const SIDES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].map(n => { const a = n[0] ? [0, 1, 0] : n[1] ? [0, 0, 1] : [1, 0, 0], b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]]; return { n, q: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [a.map((k, i) => k * u + b[i] * v), u, v]), a, b }; });
  // 보이는 면만 모아 한 덩어리로. 모서리마다 옆 블록이 가리는 만큼 어둡게 해 입체감을 준다
  function skin(cells, has, tint) {
    const P = [], N = [], K = [], U = [], I = [], C = new T.Color(); let v = 0;
    for (const [x, y, z, c, c2] of cells) for (const { n, q, a, b } of SIDES) { const nx = x + n[0], ny = y + n[1], nz = z + n[2]; if (has(nx, ny, nz)) continue; C.set(n[1] === 1 || !c2 ? c : c2); if (tint) C.multiplyScalar(tint(x, y, z)); const ao = [];
      for (const [d, u, w] of q) { const s1 = has(nx + a[0] * u, ny + a[1] * u, nz + a[2] * u), s2 = has(nx + b[0] * w, ny + b[1] * w, nz + b[2] * w), s3 = has(nx + d[0], ny + d[1], nz + d[2]), k = [.58, .74, .88, 1][s1 && s2 ? 0 : 3 - s1 - s2 - s3]; ao.push(k); P.push(x + (n[0] + d[0]) / 2, y + .5 + (n[1] + d[1]) / 2, z + (n[2] + d[2]) / 2); N.push(...n); K.push(C.r * k, C.g * k, C.b * k); U.push((u + 1) / 2, (w + 1) / 2); }
      ao[0] + ao[2] > ao[1] + ao[3] ? I.push(v, v + 1, v + 2, v, v + 2, v + 3) : I.push(v + 1, v + 2, v + 3, v + 1, v + 3, v); v += 4; }
    const e = new T.BufferGeometry(); for (const [k, d, s] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['uv', U, 2]]) e.setAttribute(k, new T.BufferAttribute(new Float32Array(d), s)); e.setIndex(I); return e;
  }
  function tile(edge) { const q = document.createElement('canvas'); q.width = q.height = 16; const x = q.getContext('2d'); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const e = i === 0 || j === 0 || i === 15 || j === 15, v = 255 * (e ? edge : rnd(.93, 1)) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i, j, 1, 1); } const t = new T.CanvasTexture(q); t.magFilter = T.NearestFilter; t.colorSpace = T.SRGBColorSpace; return t; }
  function world() {
    const { s, map } = g; let seed = 5 + g.o.map * 17; const sr = () => (seed = seed * 16807 % 2147483647) / 2147483647, cid = {}, col = (c, c2) => cid[c + c2] ||= g.pal.push([c, c2]) - 1, set = (x, y, z, c, c2) => { if (inb(x, z) && y >= 0 && y < H) g.st[at(x, y, z)] = c ? col(c, c2) : 0; };
    s.add(new T.Mesh(new T.SphereGeometry(300, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(map.sky[0]) }, b: { value: new T.Color(map.sky[1]) }, m: { value: new T.Color(map.sky[2]) } }, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;uniform vec3 a,b,m;void main(){float y=p.y;vec3 c=mix(b,m,smoothstep(0.,.18,y));c=mix(c,a,smoothstep(.15,.6,y));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}' })));
    s.add(new T.HemisphereLight(...map.hemi)); const sun = g.sun = new T.DirectionalLight(...map.sun); sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 5, far: 100 }); sun.shadow.bias = -.001; sun.shadow.normalBias = .05; s.add(sun, sun.target);
    // 언덕으로 둘러싸인 싸움터
    const over = (x, z) => max(0, abs(x) - AX, AZ0 - z, z - AZ1), hh = (x, z) => { const o = over(x, z); return o <= 0 ? 0 : clamp(round(1.6 + o * .42 + sin(x * .5) * .8 + cos(z * .43 + x * .2) * .9), 2, 8); };
    for (let x = X0; x < X0 + W; x++) for (let z = Z0; z < Z0 + D; z++) { const h = hh(x, z); for (let y = 0; y < h; y++) set(x, y, z, y === h - 1 ? map.top[sr() * 3 | 0] : map.dirt, map.dirt); }
    // 몬스터 성: 큰 문 하나와 굴 두 개
    const stone = ['#b9bfd2', '#a4abc2', '#aeb5ca'], S = () => stone[sr() * 3 | 0];
    for (const [dx, dz] of DOORS) { const w = 1; for (let x = dx - w; x <= dx + w; x++) for (let z = dz - 1; z <= -22; z++) for (let y = 0; y < 3; y++) set(x, y, z, 0); if (dx) for (let y = 0; y < 4; y++) for (let x = dx - 2; x <= dx + 2; x++) if (abs(x - dx) === 2 || y === 3) set(x, y, -23, y % 2 ? '#8a45dd' : '#a66bff'); }
    for (let x = -6; x <= 6; x++) for (let y = 0; y < 6; y++) { if (abs(x) <= 1 && y < 3) continue; if (y === 5 && x % 2) continue; set(x, y, -23, S()); if (y < 5) set(x, y, -26, S()); }
    for (const q of [-6, 6]) for (let y = 0; y < 8; y++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) set(q - (q > 0 ? 0 : 1) + a, y, -24 + b, y > 6 ? '#e4553d' : y === 6 ? '#ff6f52' : S());
    // 우리 요새
    for (const q of [-5, 5]) { for (const z of [5, 14]) for (let y = 0; y < 4; y++) set(q, y, z, y === 3 ? '#46b8ff' : S()); for (let z = 6; z < 14; z++) if (z < 9 || z > 10) for (let y = 0; y < 2; y++) set(q, y, z, S()); for (const k of [3, 4]) for (let y = 0; y < 2; y++) set(q > 0 ? k : -k, y, 5, S()); } for (let x = -4; x <= 4; x++) for (let y = 0; y < 2; y++) set(x, y, 14, S());
    set(0, 0, CZ, '#ffd166');
    // 나무, 수정 바위, 엄폐물
    const tree = (x, z) => { const y0 = hh(x, z), L = sr() < .3 ? map.leaf2 : map.leaf; for (let i = 0; i < 4; i++) set(x, y0 + i, z, map.trunk); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let k = 3; k <= 5; k++) if (abs(a) + abs(b) + (k - 3) * 1.2 < 3.6 && (a || b || k > 3)) set(x + a, y0 + k, z + b, L[sr() * 3 | 0]); };
    [[-9, -13], [9, -9], [-11, 2], [11, 5]].forEach(p => tree(...p)); for (let i = 0; i < 26; i++) { const x = round(mix(X0 + 3, X0 + W - 4, sr())), z = round(mix(Z0 + 3, Z0 + D - 4, sr())); if (over(x, z) > 3 && !(abs(x) < 13 && z < -20)) tree(x, z); }
    for (const [x, z] of [[-4, -15], [5, -4], [-7, -4], [7, -16]]) { set(x, 0, z, '#a66bff'); set(x, 1, z, '#c59bff'); set(x + 1, 0, z, '#8a45dd'); }
    const L = []; for (let x = X0; x < X0 + W; x++) for (let z = Z0; z < Z0 + D; z++) { if (!fixed(x, 0, z)) { const road = abs(x - round(sin(z * .25) * 1.2)) < 2 && z < 5 || abs(z - CZ) < 1 && abs(x) < 8; L.push([x, -1, z, (road ? map.path : map.top)[sr() * (road ? 2 : 3) | 0], map.dirt]); } for (let y = 0; y < H; y++) { const c = g.st[at(x, y, z)]; if (c) L.push([x, y, z, ...g.pal[c]]); } }
    const m = new T.Mesh(skin(L, fixed), new T.MeshLambertMaterial({ vertexColors: true, map: tile(.86) })); m.castShadow = m.receiveShadow = true; s.add(m);
    const om = g.om = new T.Mesh(new T.BufferGeometry(), new T.MeshLambertMaterial({ vertexColors: true, map: tile(.7) })); om.castShadow = om.receiveShadow = true; om.frustumCulled = false; s.add(om);
    const cl = build([['#ffffff', [0, 0, 0], [4, 1, 2]], ['#ffffff', [1, .8, 0], [2, 1, 1.6]], ['#ffffff', [-1.6, -.1, .8], [2, .8, 1.6]]]), cm = new T.MeshBasicMaterial({ color: '#fff', fog: false }); for (let i = 0; i < 9; i++) { const q = new T.Mesh(cl, cm), a = i / 9 * TAU; q.position.set(cos(a) * 130, 52 + i % 3 * 12, sin(a) * 130); q.lookAt(0, q.position.y, 0); q.scale.setScalar(5 + i % 3 * 2); s.add(q); }
    // 마법 수정
    const o = g.cry = new T.Group(), k = part('cry', () => [['#46e0ff', [0, .75, 0], [.6, 1.3, .6]], ['#9bf3ff', [0, 1.55, 0], [.36, .34, .36]], ['#9bf3ff', [0, -.02, 0], [.36, .3, .36]], ['#ffffff', [.18, 1.05, .305], [.14, .3, .02]]]); k.add(new T.Mesh(k.geometry, line)); k.rotation.y = PI / 4; o.add(k); o.position.set(0, 1.35, CZ); s.add(o); const b = new T.Mesh(new T.CylinderGeometry(.35, .35, 40, 10, 1, true), new T.MeshBasicMaterial({ color: '#46e0ff', transparent: true, opacity: .22, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false, fog: false })); b.position.set(0, 22, CZ); s.add(b);
    g.gh = new T.InstancedMesh(new T.BoxGeometry(1.01, 1.01, 1.01), new T.MeshBasicMaterial({ transparent: true, opacity: .42, depthWrite: false }), 6); g.gh.frustumCulled = false; g.gh.count = 0; s.add(g.gh);
  }
  function turret() { if (g.tm) return; const o = g.tm = part('tur', () => [['#7a82d6', [0, 0, 0], [.7, .4, .7]], ['#4a4f96', [0, .3, .1], [.44, .34, .6]], ['#ffd166', [0, .3, .55], [.2, .2, .5]], ['#46e0ff', [0, .52, 0], [.2, .12, .2]]]); o.add(new T.Mesh(o.geometry, line)); o.position.set(0, 3.7, CZ); g.s.add(o); }
  function remesh() { g.om.geometry.dispose(); g.om.geometry = skin([...g.own.values()].map(b => [b.x, b.y, b.z, b.c]), solid, (x, y, z) => { const b = mine(x, y, z); return .5 + .5 * min(1, b.hp / (BHP * g.up.wall)); }); }
  // 놓을 자리: 벽은 가로 3칸 높이 2칸, 계단은 앞으로 1, 2, 3칸 높이
  function plan() {
    const p = g.p, fx = -sin(g.yaw), fz = -cos(g.yaw), ax = abs(fx) > abs(fz), dx = ax ? Math.sign(fx) : 0, dz = ax ? 0 : Math.sign(fz), out = [], wall = g.tool === 'wall'; let d = 2.6; const e = eyeDir(V(0, 0, 0)), c = g.c.position; if (wall && e.y < -.1) { const t = c.y / -e.y, q = hypot(c.x + e.x * t - p.x, c.z + e.z * t - p.z); d = clamp(q, 1.8, 6.5); }
    const ok = (x, z) => abs(x) <= AX && z >= AZ0 + 2 && z <= AZ1 && !fixed(x, 0, z) && !(abs(x - p.x) < .85 && abs(z - p.z) < .85 && p.y < 3) && !g.foes.some(f => !f.dead && !f.f.fly && abs(f.x - x) < .5 + f.r && abs(f.z - z) < .5 + f.r);
    if (wall) { const cx = round(p.x + fx * d), cz = round(p.z + fz * d); for (const h of [0, 1]) for (const i of [0, -1, 1]) { const x = cx + (ax ? 0 : i), z = cz + (ax ? i : 0), y = top(x, z) + h; if (ok(x, z) && y < 4) out.push([x, y, z]); } }
    else for (let i = 0; i < 3; i++) { const x = round(p.x + dx * (1.3 + i)), z = round(p.z + dz * (1.3 + i)); if (ok(x, z)) for (let y = top(x, z); y <= i; y++) out.push([x, y, z]); }
    return out.slice(0, g.blocks);
  }
  const TINT = ['#ffb21a', '#ffa61a', '#ffbe3d'];
  function place() { const L = g.plan || []; if (!g.blocks) { msg('블록이 없어요. 몬스터를 물리치면 받아요!', 'bad'); snd(170, .2, 'sawtooth', .06, 120); return; } if (!L.length) { msg('여기에는 놓을 수 없어요', 'bad', 1200); snd(170, .15, 'sawtooth', .05, 120); return; } for (const [x, y, z] of L) { g.own.set(key(x, y, z), { x, y, z, hp: BHP * g.up.wall, c: g.tool === 'stair' ? '#c98a4a' : one(TINT) }); burst(x, y + .3, z, ['#ffd98a', '#fff'], 2, 2, 1); } g.blocks -= L.length; g.dirty = true; g.built = 1; snd(260, .1, 'square', .08, 180); snd(500, .1, 'noise', .12, 200, .03); hud(); }
  function hitBlock(b, d) { if (!g.own.has(key(b.x, b.y, b.z))) return; b.hp -= d * (1 + g.o.d * .06); burst(b.x, b.y + .5, b.z, [b.c, '#fff'], 4, 3); snd(300, .1, 'noise', .1 * near(b.x, b.z), 90); if (b.hp <= 0) { g.own.delete(key(b.x, b.y, b.z)); burst(b.x, b.y + .5, b.z, [b.c, '#ffd98a'], 12, 4, 4); snd(500, .25, 'noise', .16 * near(b.x, b.z), 70); // 떠 있는 블록은 내려앉는다
      for (let y = b.y + 1; y < 6; y++) { const u = mine(b.x, y, b.z); if (!u) break; g.own.delete(key(b.x, y, b.z)); u.y--; g.own.set(key(b.x, u.y, b.z), u); } } g.dirty = true; }
  // 길 찾기: 수정에서 거꾸로 퍼져 나가며 거리를 적는다. 내가 쌓은 벽은 뚫고 갈 수 있지만 멀게 친다
  const N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];
  const walk = (x, z) => inb(x, z) && !fixed(x, 0, z) && z >= -26;
  function route() {
    const F = g.field; F.fill(1e9); const B = Array.from({ length: 400 }, () => []); F[ci(0, CZ)] = 0; B[0].push([0, CZ]);
    for (let d = 0; d < 400; d++) for (let i = 0; i < B[d].length; i++) { const [x, z] = B[d][i], f = F[ci(x, z)]; if ((f * 2 | 0) < d) continue; for (const [a, b, c] of N8) { const u = x + a, v = z + b; if (!walk(u, v) || a && b && (!free(x + a, z) || !free(x, z + b))) continue; const n = f + c + (mine(u, 0, v) ? 5 + top(u, v) * 1.5 : 0); if (n < F[ci(u, v)] - .001) { F[ci(u, v)] = n; B[min(399, n * 2 | 0)].push([u, v]); } } }
  }
  const free = (x, z) => walk(x, z) && !mine(x, 0, z);
  function step1(e) { const x = round(e.x), z = round(e.z), F = g.field; let b = F[ci(x, z)] ?? 1e9, r = null; for (const [a, c] of N8) { const u = x + a, v = z + c; if (!inb(u, v) || a && c && (!free(x + a, z) || !free(x, z + c) || !free(u, v))) continue; const f = F[ci(u, v)]; if (f < b) { b = f; r = [u, v]; } } return r; }
  // 곧은 선이 처음 막히는 거리. thru 면 내가 쌓은 벽은 지나간다(내 총알은 내 벽을 뚫는다)
  function ray(ox, oy, oz, dx, dy, dz, len, thru) {
    let x = round(ox), y = fl(oy), z = round(oz), t = 0; const has = thru ? fixed : solid, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, I = 1e9, ix = dx ? abs(1 / dx) : I, iy = dy ? abs(1 / dy) : I, iz = dz ? abs(1 / dz) : I;
    let tx = dx ? (x + sx * .5 - ox) / dx : I, ty = dy ? (y + (dy > 0 ? 1 : 0) - oy) / dy : I, tz = dz ? (z + sz * .5 - oz) / dz : I; for (let i = 0; i < 260; i++) { if (tx < ty && tx < tz) { t = tx; x += sx; tx += ix; } else if (ty < tz) { t = ty; y += sy; ty += iy; } else { t = tz; z += sz; tz += iz; } if (t >= len) return len; if (y > H + 6 && dy >= 0) return len; if (has(x, y, z)) { ray.at = [x, y, z]; return t; } } return len;
  }
  const sees = (a, ah, bx, by, bz, thru) => { const dx = bx - a.x, dy = by - a.y - ah, dz = bz - a.z, d = hypot(dx, dy, dz) || 1; return ray(a.x, a.y + ah, a.z, dx / d, dy / d, dz / d, d, thru) >= d - .4; };

  /* ---------- 반짝임, 숫자, 소리 ---------- */
  const NP = 280, NS = 80, D0 = new T.Object3D(), CC = new T.Color(), UP = V(0, 1, 0), VV = V(0, 0, 0);
  function fxInit() {
    const im = (e, m, n) => { const x = new T.InstancedMesh(e, m, n); x.frustumCulled = false; x.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < n; i++) x.setColorAt(i, CC.set('#fff')); x.count = 0; g.s.add(x); return x; };
    g.pm = im(new T.BoxGeometry(1.5, 1.5, 1.5), new T.MeshLambertMaterial(), NP); g.pt = []; g.sm = im(new T.BoxGeometry(2, 2, 2), new T.MeshBasicMaterial(), NS); g.sg = im(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ transparent: true, opacity: .45, blending: T.AdditiveBlending, depthWrite: false }), NS);
    const q = document.createElement('canvas'); q.width = q.height = 64; const x = q.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#ffffffa0'); gr.addColorStop(1, '#fff0'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); const tex = new T.CanvasTexture(q);
    g.gl = Array.from({ length: 14 }, () => { const m = new T.Sprite(new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); m.visible = false; g.s.add(m); return { m, t: 0, l: 1, r: 1 }; });
    g.rings = Array.from({ length: 10 }, () => { const m = new T.Mesh(new T.RingGeometry(.86, 1, 4, 1, PI / 4), new T.MeshBasicMaterial({ transparent: true, side: T.DoubleSide, depthWrite: false })); m.rotation.x = -PI / 2; m.visible = false; g.s.add(m); return { m, t: 0, l: 1, r: 1 }; });
    g.nums = Array.from({ length: 16 }, () => { const e = document.createElement('b'); g.$('#anum').append(e); return { e, t: 9 }; });
  }
  const glow = (x, y, z, r, c, l = .18) => { const p = g.gl.find(p => !p.m.visible) || g.gl[0]; p.t = 0; p.l = l; p.r = r; p.m.material.color.set(c); p.m.position.set(x, y, z); p.m.visible = true; };
  const ring = (x, y, z, r, c, l = .5) => { const p = g.rings.find(p => !p.m.visible) || g.rings[0]; p.t = 0; p.l = l; p.r = r * 1.25; p.m.material.color.set(c); p.m.position.set(x, y + .06, z); p.m.visible = true; };
  function burst(x, y, z, cs, n, v, up = 3) { for (let i = 0; i < n && g.pt.length < NP; i++) { const a = rnd(0, TAU), b = rnd(-1, 1), k = v * rnd(.4, 1); g.pt.push({ x, y, z, vx: cos(a) * k, vy: b * k + up, vz: sin(a) * k, t: 0, l: rnd(.4, .9), r: rnd(.05, .13), c: cs[i % cs.length] }); } }
  function num(x, y, z, txt, cls = '') { const n = g.nums.reduce((a, b) => b.t > a.t ? b : a); Object.assign(n, { x: x + rnd(-.3, .3), y, z, t: 0 }); n.e.textContent = txt; n.e.className = cls; }
  let noise; function snd(f, t, type = 'square', v = .06, to = f * .5, at = 0) { const { ac, snd } = g.o; if (!snd() || !ac()) return; try { const A = ac(), s = A.currentTime + at, q = A.createGain(); let o; if (type === 'noise') { noise ||= (() => { const b = A.createBuffer(1, A.sampleRate * .6, A.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; return b; })(); o = A.createBufferSource(); o.buffer = noise; const lp = A.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f, s); lp.frequency.exponentialRampToValueAtTime(max(40, to), s + t); o.connect(lp).connect(q); } else { o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(max(30, to), s + t); o.connect(q); } q.gain.setValueAtTime(max(.001, v), s); q.gain.exponentialRampToValueAtTime(.0008, s + t); q.connect(A.destination); o.start(s); o.stop(s + t); } catch {} }
  const near = (x, z) => clamp(1 - hypot(x - g.p.x, z - g.p.z) / 40, .08, 1);
  let mt; function msg(t, c = '', ms = 2200) { const m = g.$('#amsg'); m.innerHTML = t; m.className = 'on ' + c; clearTimeout(mt); mt = setTimeout(() => { m.className = ''; }, ms); }
  function feed(t) { const f = g.$('#afeed'), e = document.createElement('span'); e.innerHTML = t; f.append(e); while (f.children.length > 3) f.firstChild.remove(); setTimeout(() => e.remove(), 2400); }

  /* ---------- 마법사 ---------- */
  function hero() { const o = M.bhero(); o.rotation.y = PI; g.p = { o, x: 0, y: 0, z: 2.5, vx: 0, vy: 0, vz: 0, hp: 100, ground: true, step: 0, inv: 0, cd: 0, load: 0, idle: 9, guns: [], at: 0, fire: false, jump: 0, hitT: 9, out: 0, held: {} }; g.s.add(o); addGun('rapid', true); }
  function addGun(k, quiet) { const p = g.p; if (!p.guns.some(q => q.k === k)) p.guns.push({ k, n: GUN[k].mag }); p.at = p.guns.findIndex(q => q.k === k); g.tool = 'gun'; hold(); if (!quiet) msg(`<b>${GUN[k].n}</b> 얻었어요!`); }
  const cur = () => g.tool === 'boom' ? 'boom' : g.p.guns[g.p.at].k;
  function hold() { const p = g.p, k = g.tool === 'wall' || g.tool === 'stair' ? 'brick' : cur(); if (!p.held[k]) { const d = GUN[k], o = p.held[k] = M.bgun(k, d?.c, d?.b); o.position.set(-.4, 1.32, .62); p.o.add(o); } for (const [n, o] of Object.entries(p.held)) o.visible = n === k; p.load = 0; p.cd = max(p.cd, .12); if (k !== 'brick' && k !== 'boom' && !p.guns[p.at].n) reload(); hud(); }
  function tool(k) {
    if (k === 'potion') { const p = g.p; if (!g.potion || p.hp >= 100 || p.out > 0) { msg(g.potion ? '체력이 가득해요' : '물약이 없어요', '', 1100); return; } g.potion--; p.hp = min(100, p.hp + 60); num(p.x, p.y + 2.2, p.z, '체력 +60', 'hp'); snd(500, .3, 'sine', .14, 1100); burst(p.x, p.y + 1, p.z, ['#5be36a', '#fff'], 14, 3); return hud(); }
    if (k === 'gun' && g.tool === 'gun' && g.p.guns.length > 1) g.p.at = (g.p.at + 1) % g.p.guns.length; g.tool = k; hold(); snd(500, .06, 'square', .04, 700);
  }
  function reload() { const p = g.p, q = p.guns[p.at]; if (p.load > 0 || g.tool !== 'gun' || q.n >= GUN[q.k].mag) return; p.load = GUN[q.k].re; hud(); snd(300, .1, 'square', .04, 500); }
  const eyeDir = v => v.set(-sin(g.yaw) * cos(g.pitch), sin(g.pitch), -cos(g.yaw) * cos(g.pitch));
  // 조준 도우미: 십자선 가까이에 보이는 몬스터를 찾는다
  function lock(cone) {
    const c = g.c.position, d = eyeDir(VV), dx = d.x, dy = d.y, dz = d.z; let best = null, bs = cone;
    for (const e of g.foes) { if (e.dead || e.born < .4) continue; const cy = e.y + e.h * .5, ex = e.x - c.x, ey = cy - c.y, ez = e.z - c.z, along = ex * dx + ey * dy + ez * dz; if (along < 1.5 || along > 60) continue; const ox = c.x + dx * along - e.x, oy = c.y + dy * along - cy, oz = c.z + dz * along - e.z, off = max(0, hypot(ox, oz) - e.r), ov = max(0, abs(oy) - e.h * .5), an = hypot(off, ov) / along; if (an < bs && sees(g.p, 1.5, e.x, cy, e.z, true)) { bs = an; const k = min(1, e.r * .8 / (hypot(ox, oz) || 1)); best = { e, along, x: e.x + ox * k, y: cy + clamp(oy, -e.h * .45, e.h * .45), z: e.z + oz * k, head: oy > e.h * .17 }; } }
    return best;
  }
  function shoot() {
    const p = g.p, k = cur(), q = k === 'boom' ? null : p.guns[p.at], d = GUN[k]; if (p.cd > 0 || p.load > 0) return; if (q ? q.n <= 0 : g.ammo <= 0) { if (q) return reload(); msg('폭죽 대포알이 없어요', 'bad', 1200); return tool('gun'); }
    q ? q.n-- : g.ammo--; p.cd = d.rate * (q ? g.up.rate : 1); p.idle = 0; p.kick = 1; const L = g.aim, m = VV.set(-.4, 1.34, 1.3).applyAxisAngle(UP, p.o.rotation.y).add(p.o.position), mx = m.x, my = m.y, mz = m.z; let tx, ty, tz;
    if (L) { const tt = L.along / d.v; tx = L.x + L.e.vx * tt; ty = L.y; tz = L.z + L.e.vz * tt; } else { const c = g.c.position, v = eyeDir(V(0, 0, 0)), t = max(6, ray(c.x + v.x * 4, c.y + v.y * 4, c.z + v.z * 4, v.x, v.y, v.z, 70, true) + 4); tx = c.x + v.x * t; ty = c.y + v.y * t; tz = c.z + v.z * t; }
    let dx = tx - mx, dy = ty - my, dz = tz - mz; const n = hypot(dx, dy, dz); dx /= n; dy /= n; dz /= n; if (d.splash) dy += n / d.v * 4.5 / d.v;
    for (let i = 0; i < (d.pel || 1); i++) if (g.shots.length < NS) g.shots.push({ me: 1, x: mx, y: my, z: mz, vx: (dx + rnd(-d.sp, d.sp)) * d.v, vy: (dy + rnd(-d.sp, d.sp)) * d.v, vz: (dz + rnd(-d.sp, d.sp)) * d.v, l: d.life || 1.2, r: d.splash ? .2 : .06, c: d.c, dmg: d.dmg * g.up.dmg, head: L?.head, tgt: L?.e, sp: d.splash, gy: d.splash ? 9 : 0, w: k, slow: d.slow });
    glow(mx, my, mz, .9, d.c, .08); g.pitch = min(.7, g.pitch + (k === 'rapid' ? .001 : .006)); snd(d.f, .09, k === 'bolt' ? 'sawtooth' : 'square', .045, d.f * .3); if (k !== 'rapid') snd(d.splash ? 500 : 1800, .12, 'noise', .1, 90); if (q && q.n <= 0) reload(); hud();
  }
  function hurt(dmg, x, z) {
    const p = g.p; if (g.over || p.inv > 0 || p.out > 0) return; dmg *= 1 + g.o.d * .1; g.shake = max(g.shake, .25); snd(180, .16, 'sawtooth', .07, 70); navigator.vibrate?.(40); if (x !== undefined) { const e = g.$('#adir'); e.style.transform = `rotate(${-(atan2(p.x - x, p.z - z) - g.yaw)}rad)`; e.className = ''; void e.offsetWidth; e.className = 'on'; }
    p.hp -= dmg; p.hitT = 0; if (p.hp > 0) return; p.hp = 0; p.out = 4; g.falls = (g.falls || 0) + 1; burst(p.x, p.y + 1, p.z, ['#46e0ff', '#fff', '#ffd166'], 30, 6); glow(p.x, p.y + 1, p.z, 5, '#9be7ff', .5); snd(600, .5, 'triangle', .12, 90); msg('잠깐 기절! 곧 수정 옆에서 일어나요', 'bad', 3600);
  }
  function hitBase(d, x, z) { if (g.over) return; g.base = max(0, g.base - d * (1 + g.o.d * .08)); if (g.hitB > 4) { msg('⚠️ 수정이 공격받고 있어요!', 'bad'); snd(880, .15, 'square', .08, 880); snd(660, .15, 'square', .08, 660, .16); } g.hitB = 0; burst(0, 2.3, CZ, ['#46e0ff', '#fff'], 6, 4); snd(1200, .15, 'triangle', .09, 500); if (g.base <= 0) { burst(0, 2.3, CZ, ['#46e0ff', '#fff', '#9bf3ff'], 90, 10, 5); glow(0, 2.3, CZ, 14, '#9be7ff', .9); g.cry.visible = false; finish(false); } }
  const box = (x, y, z, r, h) => { for (let a = round(x - r); a <= round(x + r); a++) for (let b = round(z - r); b <= round(z + r); b++) for (let c = fl(y + .01); c <= fl(y + h); c++) if (solid(a, c, b)) return true; return false; };
  function heroTick(dt) {
    const p = g.p, k = g.keys; if (p.out > 0) { p.o.visible = false; p.fire = p.fire; if ((p.out -= dt) <= 0) { p.x = 0; p.z = CZ - 2; p.y = top(0, CZ - 2); p.vx = p.vy = p.vz = 0; p.hp = 100; p.inv = 2.5; g.yaw = 0; } g.aim = null; g.gh.count = 0; return; }
    let ix = g.joy ? g.joy.x : (k.d || 0) - (k.a || 0), iy = g.joy ? g.joy.y : (k.s || 0) - (k.w || 0); const il = hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
    if (il > .1) g.touch = g.last; p.inv = max(0, p.inv - dt); p.cd -= dt; p.idle += dt; p.hitT += dt; const sy = sin(g.yaw), cy = cos(g.yaw), sp = 5.6 * g.up.run, ac = min(1, dt * (p.ground ? 13 : 6)); p.vx = mix(p.vx, (ix * cy + iy * sy) * sp, ac); p.vz = mix(p.vz, (-ix * sy + iy * cy) * sp, ac);
    const R = .3, TALL = 1.7; let wall = 0; const nx = clamp(p.x + p.vx * dt, -AX - .15, AX + .15); if (!box(nx, p.y, p.z, R, TALL)) p.x = nx; else wall = 1; const nz = clamp(p.z + p.vz * dt, AZ0 + .2, AZ1 + .15); if (!box(p.x, p.y, nz, R, TALL)) p.z = nz; else wall = 1;
    if (box(p.x, p.y, p.z, R, .5)) { for (let i = 1; i < 6; i++) if (!box(p.x, p.y + i, p.z, R, TALL)) { p.y = fl(p.y + i); break; } } // 블록에 끼면 위로 올려 준다
    if (wall && p.ground && il > .5) { const l = hypot(p.vx, p.vz) || 1; if (!box(p.x + p.vx / l * .3, p.y + 1.02, p.z + p.vz / l * .3, R, TALL)) p.jump = .1; } // 한 칸 높이는 저절로 뛰어오른다
    if (p.jump > 0) { p.jump -= dt; if (p.ground) { p.vy = 7.4 + g.up.jump; p.ground = false; p.jump = 0; snd(300, .12, 'sine', .06, 620); } }
    p.vy = max(-18, p.vy - 21 * dt); const ny = p.y + p.vy * dt; if (p.vy <= 0 && box(p.x, ny, p.z, R, .2)) { if (!p.ground && p.vy < -9) snd(140, .12, 'noise', .1, 60); p.y = fl(ny) + 1; p.vy = 0; p.ground = true; } else if (p.vy > 0 && box(p.x, ny, p.z, R, TALL)) p.vy = 0; else { p.y = ny; p.ground = false; }
    // 보기, 쏘기, 놓기
    const gunOn = g.tool === 'gun' || g.tool === 'boom'; g.aim = gunOn ? lock(g.w > g.h ? .05 : .06) : null; const fire = gunOn && (p.fire || g.auto && g.tool === 'gun' && g.aim && g.aim.along < 28 && g.last - g.touch < 4000); g.$('.across').classList.toggle('lock', !!g.aim);
    if (fire && g.aim) { const L = g.aim, c = g.c.position, ty = atan2(-(L.e.x - c.x), -(L.e.z - c.z)), tp = atan2(L.e.y + L.e.h * .55 - c.y, hypot(L.e.x - c.x, L.e.z - c.z)); g.yaw += angd(g.yaw, ty) * min(1, dt * 3); g.pitch += (tp - g.pitch) * min(1, dt * 1.6); }
    if (gunOn) { g.gh.count = 0; const q = p.guns[p.at]; if (p.load > 0) { p.load -= dt; if (p.load <= 0) { q.n = GUN[q.k].mag; p.load = 0; hud(); snd(700, .08, 'square', .05, 900); } } else if (g.tool === 'gun' && p.idle > 1.6 && q.n < GUN[q.k].mag * .7) reload(); if (fire) { p.idle = 0; if (p.cd <= 0) shoot(); } }
    else { const L = g.plan = plan(); L.forEach(([x, y, z], i) => { D0.position.set(x, y + .5, z); D0.rotation.set(0, 0, 0); D0.scale.setScalar(1); D0.updateMatrix(); g.gh.setMatrixAt(i, D0.matrix); }); g.gh.count = L.length; g.gh.instanceMatrix.needsUpdate = true; g.gh.material.opacity = .36 + .12 * sin(g.t * 7); g.gh.material.color.set(L.length ? '#7cf0ff' : '#ff5a5a'); if (p.tap) place(); } p.tap = false;
    if (p.hitT > 6 && p.hp < 100) p.hp = min(100, p.hp + 6 * dt);
    const o = p.o, q = o.userData.p, mv = hypot(p.vx, p.vz), want = !gunOn || fire || p.idle < .8 || g.aim ? g.yaw + PI : mv > .6 ? atan2(p.vx, p.vz) : o.rotation.y; o.rotation.y += angd(o.rotation.y, want) * min(1, dt * 14); p.step += dt * mv * 1.9; const w = p.ground ? sin(p.step) * min(1, mv / 4) : .6; q.legL.rotation.x = w * .9; q.legR.rotation.x = -w * .9; p.kick = max(0, (p.kick || 0) - dt * 9); q.armR.rotation.x = -g.pitch * .7 - p.kick * .12; q.armL.rotation.x = -g.pitch * .7; q.armL.rotation.y = -.45; for (const h of Object.values(p.held)) if (h.visible) { h.rotation.x = -g.pitch * .8; h.position.z = .62 - p.kick * .12; h.position.y = 1.32 + sin(g.pitch) * .4; }
    o.position.set(p.x, p.y + abs(w) * .05, p.z); o.visible = !(p.inv > 0 && (g.t * 12 | 0) % 2);
  }
  function camTick(dt) {
    const p = g.p, c = g.c, d = eyeDir(V(0, 0, 0)), side = g.w > g.h ? .85 : .5, rx = cos(g.yaw) * side, rz = -sin(g.yaw) * side, s = ray(p.x, p.y + 1.95, p.z, rx / side, 0, rz / side, side + .2) - .2, k = clamp(s / side, 0, 1), px = p.x + rx * k, py = p.y + 1.95, pz = p.z + rz * k; let R = max(.7, ray(px, py, pz, -d.x, -d.y, -d.z, 4.7) - .2); g.cd = R < (g.cd || 5) ? R : mix(g.cd, R, min(1, dt * 5));
    const q = g.shake; g.shake = max(0, q - dt * 1.4); c.position.set(px - d.x * g.cd + rnd(-q, q) * .25, max(.25, py - d.y * g.cd + rnd(-q, q) * .25), pz - d.z * g.cd); c.rotation.set(g.pitch, g.yaw, 0, 'YXZ'); c.updateMatrixWorld(); if (g.cd < 1.1) p.o.visible = false; g.sun.position.set(p.x + 14, 34, p.z - 4 + 16); g.sun.target.position.set(p.x, 0, p.z - 4);
  }

  /* ---------- 몬스터 ---------- */
  function spawn(k, x, z) {
    const boss = k === 'boss', f = boss ? { ...BOSS[g.o.map % 3], hp: 1500, v: 1.1, k: 'boss', dmg: 13, base: 6, wall: 90, p: 200 } : FOE[k], o = M[f.m](), hp = f.hp * (1 + g.o.d * .06); g.s.add(o);
    const e = { k, f, o, x: x + (boss ? 0 : rnd(-.8, .8)), z, y: f.fly || 0, r: f.r, h: f.h, hp, max: hp, t: rnd(0, 9), cd: rnd(.6, 1.8), yaw: 0, vx: 0, vz: 0, born: 0, flash: 0, wind: 0, see: 0, n: 0, hop: 0, cold: 0 };
    if (k === 'knight') { const q = M.bgun('rapid', '#ff5a5a', '#3a3f55'); q.position.set(-.4, 1.32, .5); o.add(q); } g.foes.push(e); glow(e.x, e.y + 1, z, boss ? 12 : 3.5, boss ? '#ffd166' : '#c07bff', .5); return e;
  }
  function director(dt) {
    g.clock -= dt; const alive = g.foes.filter(e => !e.dead).length;
    if (g.phase === 'prep') { if (g.clock <= 0) { g.phase = 'fight'; g.wave++; g.clock = 38; const w = WAVES[g.wave - 1], L = []; for (const [k, n] of Object.entries(w)) for (let i = 0; i < n + (k !== 'golem' ? (g.o.d + 1) / 4 | 0 : 0); i++) L.push(k); L.sort(() => random() - .5); if (g.wave === 5) L.unshift('boss'); g.line = L; g.sp = .3; if (g.wave < 5) { msg(`<small>${g.wave}번째 공격!</small>${['젤리 떼', '하늘과 땅에서', '깡통 부대', '돌쿵이가 온다'][g.wave - 1]}`, 'boss', 2400); snd(220, .5, 'sawtooth', .1, 330); snd(330, .5, 'sawtooth', .1, 440, .25); } } }
    else {
      g.sp -= dt; if (g.line.length && g.sp <= 0 && alive < 14) { const k = g.line.shift(), d = k === 'boss' ? DOORS[0] : g.wave === 1 ? DOORS[0] : one(DOORS); const e = spawn(k, ...d); g.sp = rnd(.8, 1.5); if (k === 'boss') { g.boss = e; g.shake = .9; g.sp = 4; msg(`<small>대장 등장!</small>${e.f.n}`, 'boss', 3000); g.o.music('boss'); [110, 92, 73].forEach((f, i) => snd(f, .5, 'sawtooth', .14, f * .7, i * .22)); g.$('#aboss').hidden = false; g.$('#aboss b').textContent = '대장 ' + e.f.n; } }
      if (g.wave < 5 && !g.line.length && (!alive || g.clock <= 0)) { g.phase = 'prep'; g.clock = 7; g.potion++; g.ammo++; g.blocks += 6; snd(523, .2, 'triangle', .14, 523); snd(784, .3, 'triangle', .14, 784, .15); offer(); }
    }
    if (g.t >= LIMIT) finish(true, true);
  }
  function offer() { const p = g.p, bad = k => k === 'ice' && p.guns.some(q => q.k === 'ice') || k === 'bolt' && p.guns.some(q => q.k === 'bolt') || k === 'heal' && g.base > 75 || k === 'boots' && g.got.includes(k) || k === 'turret' && g.tur > 2, L = Object.keys(CARDS).filter(k => !bad(k)).sort(() => random() - .5).slice(0, 3); g.pause = true; g.release(); g.offer = L; g.o.cards(L.map(k => CARDS[k]), g.wave, i => { if (!g) return; CARDS[L[i]][3](); g.got.push(L[i]); g.offer = null; resume(); hud(); msg(`${5 - g.wave === 1 ? '다음은 대장이에요!' : '벽을 고쳐요!'} ${Math.ceil(g.clock)}초 남았어요`); }); }
  const orb = (e, dx, dy, dz, v, o = {}) => { if (g.shots.length >= NS - 12) return; const n = hypot(dx, dy, dz) || 1; v *= 1 + g.o.d * .05; g.shots.push({ x: e.x, y: o.y ?? e.y + e.h * .6, z: e.z, vx: dx / n * v, vy: dy / n * v, vz: dz / n * v, l: 4, r: o.r || .16, c: e.f.c || '#ff5a6e', dmg: e.f.dmg, base: e.f.base, wall: e.f.wall || 6, gy: o.gy || 0, sp: o.sp }); };
  const zone = (x, z, r, t, dmg, c, fn) => { const m = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .4, depthWrite: false })); m.rotation.x = -PI / 2; m.position.set(x, .07, z); m.scale.setScalar(r); g.s.add(m); g.zones.push({ m, x, z, r, t, T: t, dmg, c, fn }); };
  function aoe(x, y, z, r, c, dmg, wall, base) { burst(x, y + .4, z, [c, '#fff', '#ffd166'], 26, 7, 4); glow(x, y + .7, z, r * 2.2, c, .3); ring(x, y, z, r * 1.1, c, .4); snd(700, .35, 'noise', .2 * near(x, z), 60); g.shake = max(g.shake, .3 * near(x, z)); const p = g.p; if (hypot(p.x - x, p.z - z) < r + .2 && abs(p.y - y) < 2.4) hurt(dmg, x, z); if (wall) for (const b of [...g.own.values()]) { const d = hypot(b.x - x, b.y + .5 - y, b.z - z); if (d < r + .4) hitBlock(b, wall * (1 - d / (r + .4) * .5)); } if (base && hypot(x, z - CZ) < r + .7) hitBase(base); }
  function shotAt(e, tx, ty, tz, v, sp, o) { const d = hypot(tx - e.x, tz - e.z); orb(e, tx - e.x + rnd(-sp, sp) * d, ty - (o?.y ?? e.y + e.h * .6) + rnd(-sp, sp) * d * .5, tz - e.z + rnd(-sp, sp) * d, v, o); snd(420, .12, 'triangle', .06 * near(e.x, e.z), 200); }
  function foeTick(e, dt) {
    const p = g.p, f = e.f, o = e.o, q = o.userData.p, mat = o.userData.mat; e.t += dt; e.born += dt; e.cold = max(0, e.cold - dt); e.flash = max(0, e.flash - dt * 6); if (e.wind > 0) mat.emissive.setRGB(.35 + .25 * sin(e.t * 40), .2, 0); else mat.emissive.setRGB(e.flash, e.flash, e.flash * .9 + (e.cold ? .3 : 0));
    if (e.dead) { e.dead += dt; const k = max(0, 1 - e.dead * 4.5); o.scale.setScalar((f.s || 1) * (1 + e.dead * 2) * k + .001); return e.dead < .24; } if (g.over) return true;
    const boss = f.k === 'boss', dx = p.x - e.x, dz = p.z - e.z, d = hypot(dx, dz) || .1, bd = hypot(e.x, e.z - CZ), up = p.out <= 0, sp = f.v * (e.cold ? .5 : 1) * (1 + g.o.d * .03), straight = f.k === 'air' || f.k === 'ghost' || boss && f.fly; let mx = 0, mz = 0, look = null, stopIt = e.wind > 0, tgt = null;
    e.see -= dt; if (e.see <= 0) { e.see = .35; e.los = up && d < 16 && sees(e, e.h * .7, p.x, p.y + 1.1, p.z); e.lob = bd < 8 && sees(e, e.h * .7, 0, 2.2, CZ, true); }
    // 누구를 노릴까: 총을 쏘는 몬스터는 보이는 마법사나 가까운 수정을 쏜다
    const range = { gun: 11, air: 9, lob: 12 }[f.k]; if (range) { if (f.k === 'lob' ? up && d < range : e.los && d < range) tgt = 'me'; else if (e.lob && bd < 7) tgt = 'base'; if (tgt) stopIt = tgt === 'base' || d < range * .75; }
    if (boss && bd < 4.6 || !boss && bd < (f.k === 'ghost' ? 1.3 : 1.75)) { stopIt = true; tgt ||= 'touch'; }
    const wall = !straight && !stopIt && blockAhead(e); if (wall) stopIt = true;
    if (!stopIt) { if (straight) { mx = -e.x / bd; mz = (CZ - e.z) / bd; } else { const n = step1(e); if (n) { const a = n[0] - e.x, b = n[1] - e.z, l = hypot(a, b) || 1; mx = a / l; mz = b / l; } } }
    for (const u of g.foes) if (u !== e && !u.dead) { const ax = e.x - u.x, az = e.z - u.z, a = hypot(ax, az), m = e.r + u.r; if (a < m && a > .01) { const s = boss ? .1 : .7; mx += ax / a * s; mz += az / a * s; } }
    e.vx = mix(e.vx, mx * sp, min(1, dt * 7)); e.vz = mix(e.vz, mz * sp, min(1, dt * 7)); const nx = e.x + e.vx * dt, nz = e.z + e.vz * dt; if (straight || free(round(nx), round(e.z))) e.x = nx; if (straight || free(round(e.x), round(nz))) e.z = nz; if (!straight && !free(round(e.x), round(e.z)) && mine(round(e.x), 0, round(e.z))) hitBlock(mine(round(e.x), 0, round(e.z)), 999);
    const mv = hypot(e.vx, e.vz); if (f.fly) e.y = mix(e.y, f.fly + (boss ? 0 : max(0, ground(e.x, e.z) - 2) * .6) + sin(e.t * 2) * .25, min(1, dt * 3)); else if (e.k === 'slime') { e.hop += dt * (mv > .4 ? 1.6 : 0); e.y = abs(sin(e.hop * PI)) * .55; } else e.y = f.k === 'ghost' ? .15 + sin(e.t * 2) * .12 : 0;
    if (mv > .3) look = atan2(e.vx, e.vz); if (wall) look = atan2(wall.x - e.x, wall.z - e.z); if (tgt === 'me' || boss && up && d < 14) look = atan2(dx, dz); else if (tgt) look = atan2(-e.x, CZ - e.z); if (look !== null) e.yaw += angd(e.yaw, look) * min(1, dt * 7);
    // 닿으면 아프다
    e.bite = (e.bite || 0) - dt; if (up && e.bite <= 0 && d < e.r + .5 && p.y < e.y + e.h && p.y + 1.7 > e.y) { if (f.k === 'bomb') return bang(e); e.bite = 1.1; hurt(f.dmg, e.x, e.z); p.vx += dx / d * 8; p.vz += dz / d * 8; }
    // 때리기: 먼저 반짝여서 알려 준다
    e.cd -= dt; if (e.wind > 0) { e.wind -= dt; if (e.wind <= 0) { const r = strike(e, d); if (r === false) return false; } } else if (e.n > 0) { e.nt -= dt; if (e.nt <= 0) { e.n--; e.nt = .17; e.at === 'me' ? shotAt(e, p.x, p.y + 1, p.z, 15, .05) : shotAt(e, 0, 2.2, CZ, 15, .02); } }
    else if (e.cd <= 0 && e.born > .8 && (wall || tgt || boss)) { if (f.k === 'bomb') { e.wind = .5; e.at = 'x'; } else if (g.t > g.atk || !range) { e.wind = boss ? .55 : .4; e.at = wall ? wall : tgt; if (range) g.atk = g.t + max(.15, .35 - g.o.d * .03); } }
    const s = (f.s || 1) * min(1, e.born * 3), w = sin(e.t * 9) * min(1, mv / 1.5), k = e.wind > 0 ? .88 : 1, z = e.k === 'slime' ? clamp(1.12 - e.y * .4, .9, 1.12) : 1; o.scale.set(s * z, s * k * (e.k === 'slime' ? .88 + e.y * .35 : 1 + sin(e.t * 4) * .015), s * z);
    for (const [a, b] of [['lL', 'lR'], ['legL', 'legR']]) if (q[a]) { q[a].rotation.x = w * .7; q[b].rotation.x = -w * .7; } if (q.aL) { const u = e.wind > 0 ? -2.4 : 0; q.aL.rotation.x = -w * .4 + u; q.aR.rotation.x = w * .4 + u; } if (q.wL) { const u = sin(e.t * (boss ? 7 : 14)) * .55; q.wL.rotation.z = u; q.wR.rotation.z = -u; } o.position.set(e.x, e.y, e.z); o.rotation.y = e.yaw; return true;
  }
  // 앞을 막은 내 벽: 다음 칸이 벽이면 그 블록을 돌려준다
  function blockAhead(e) { const n = step1(e); if (!n) return null; const b = mine(n[0], 0, n[1]); return b && hypot(n[0] - e.x, n[1] - e.z) < 1.05 + max(0, e.r - .5) ? mine(n[0], e.r > .7 ? min(1, top(n[0], n[1]) - 1) : 0, n[1]) || b : null; }
  function bang(e) { e.dead = .2; e.o.visible = false; aoe(e.x, .3, e.z, 2.1, '#ff7a2a', e.f.dmg, e.f.wall, e.f.base); return false; }
  function strike(e, d) {
    const f = e.f, p = g.p, slow = 1 - g.o.d * .05, a = e.at; if (g.over) return;
    if (f.k === 'bomb') return bang(e); if (f.k === 'boss') return bossHit(e, d); e.cd = 1.1;
    if (a && a.hp !== undefined) { hitBlock(a, f.wall); if (e.k === 'golem') { for (const y of [a.y + 1, a.y - 1]) { const b = mine(a.x, y, a.z); if (b) hitBlock(b, f.wall * .6); } g.shake = max(g.shake, .2 * near(e.x, e.z)); ring(e.x, 0, e.z, 2.4, '#b06bff'); } return; }
    if (a === 'touch') { hitBase(f.base); glow(e.x * .5, 2, mix(e.z, CZ, .5), 1.6, '#fff'); return; } const me = a === 'me', x = me ? p.x : 0, y = me ? p.y + 1 : 2.2, z = me ? p.z : CZ;
    if (f.k === 'gun') { e.n = 3; e.nt = 0; e.cd = 2.5 * slow; } else if (f.k === 'air') { shotAt(e, x, y, z, 12, .03); e.cd = 2.1 * slow; }
    else if (f.k === 'lob') { const y0 = 1.6, D = hypot(x - e.x, z - e.z), t = clamp(D / 9, .7, 1.4), vy = (y - .8 - y0) / t + 4.5 * t, vx = (x - e.x) / t, vz = (z - e.z) / t; orb(e, vx, vy, vz, hypot(vx, vy, vz) / (1 + g.o.d * .05), { y: y0, gy: 9, r: .26, sp: 1.7 }); snd(200, .2, 'sine', .1 * near(e.x, e.z), 500); e.cd = 2.8 * slow; }
  }
  function bossHit(e, d) {
    const f = e.f, p = g.p, m = e.mode = ((e.mode ?? -1) + 1) % 4, rage = e.hp < e.max * .5, bd = hypot(e.x, e.z - CZ), y = e.y + e.h * .55, up = p.out <= 0;
    if (e.at && e.at.hp !== undefined || bd < 4.8 && m % 2 === 0) { aoe(e.x + sin(e.yaw) * 1.6, 0, e.z + cos(e.yaw) * 1.6, 2.8, f.c, 14, f.wall, 0); if (bd < 4.8) hitBase(f.base); e.cd = 1.7; return; }
    if (m === 0 || m === 2) { const n = rage ? 7 : 5, a = up ? atan2(p.x - e.x, p.z - e.z) : atan2(-e.x, CZ - e.z), D = up ? d : bd; for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * .17; orb(e, sin(b) * D, (up ? p.y + 1 : 2) - y, cos(b) * D, 13, { y, r: .28 }); } snd(160, .35, 'sawtooth', .1, 60); e.cd = 1.7; }
    else if (m === 1) { for (let i = 0; i < (rage ? 6 : 4); i++) { const a = rnd(0, TAU), k = i ? rnd(2, 6) : 0; zone(clamp(p.x + cos(a) * k, -AX, AX), clamp(p.z + sin(a) * k, AZ0, AZ1), 1.9, 1 + i * .13, 13, f.c, beamDown); } e.cd = 2; }
    else { e.cd = 1.8; if (g.foes.filter(x => !x.dead).length < 7) for (let i = 0; i < (rage ? 3 : 2); i++) { const u = spawn(f.m === 'bghost' ? 'ghost' : 'slime', e.x, e.z); u.x = clamp(round(e.x) + (i - 1) * 1.6, -AX, AX); u.z = e.z + 1.2; if (!free(round(u.x), round(u.z)) && u.f.k !== 'ghost') { u.x = round(e.x); u.z = round(e.z); if (!free(u.x, u.z)) { u.dead = .2; } } } snd(300, .4, 'sawtooth', .08, 120); }
  }
  const beamDown = z => { for (let i = 0; i < 8; i++) glow(z.x + rnd(-.3, .3), i * 1.2, z.z + rnd(-.3, .3), 1.5, z.c, .16); };
  function hitFoe(e, dmg, head, x, y, z, quiet) {
    if (e.dead) return; dmg = round(dmg * (head ? 1.5 : 1)); e.hp -= dmg; e.flash = 1; g.crits += head ? 1 : 0; num(x, max(y, e.y + e.h * .7) + .5, z, head ? `정통! ${dmg}` : dmg, head ? 'cr' : ''); if (!quiet) { const h = g.$('#ahit'); h.className = ''; void h.offsetWidth; h.className = e.hp <= 0 ? 'on kill' : 'on'; } snd(head ? 1500 : 1000, .05, 'triangle', .07, 1300); if (e.hp > 0) return;
    e.dead = .001; const f = e.f, bs = e.k === 'boss', cy = e.y + e.h * .5; g.coins += f.p; g.kills++; g.blocks += 1; const cols = { bslime: ['#ff7fd0', '#ffb4e6'], bbat: ['#ff9238', '#8a45dd'], bshroom: ['#e8283c', '#fff0cf'], bknight: ['#c6cfe4', '#d23b3b'], bbomb: ['#34304e', '#ff8a2a'], bghost: ['#cbaaff', '#ffc93d'], bgolem: ['#76728a', '#b06bff'], bdragon: ['#e0414a', '#ffc46b'] }[f.m]; burst(e.x, cy, e.z, [...cols, '#ffd166', '#fff'], bs ? 110 : 24, bs ? 12 : 5.5); glow(e.x, cy, e.z, bs ? 16 : 4, '#ffd166', bs ? .9 : .3); snd(520, .2, 'triangle', .13, 1040); snd(900, .25, 'noise', .13 * near(e.x, e.z), 80);
    if (bs) { g.slow = .25; g.shake = 1; return finish(true); } feed(`<b>${f.n}</b> +${f.p}`); if (random() < .22) item(one(['hp', 'brick']), e.x, e.z); if (e.k === 'bomb') for (const u of g.foes) if (!u.dead && hypot(u.x - e.x, u.z - e.z) < 2.4) hitFoe(u, 30, false, u.x, u.y + u.h * .7, u.z, true);
  }
  function item(k, x, z) { const m = part('it' + k, k === 'hp' ? () => [['#ff4d6d', [0, 0, 0], [.42, .3, .24]], ['#ff4d6d', [.13, .2, 0], [.2, .16, .24]], ['#ff4d6d', [-.13, .2, 0], [.2, .16, .24]], ['#ff4d6d', [0, -.2, 0], [.2, .16, .24]], ['#ffffff', [-.13, .14, .13], [.1, .1, .02]]] : () => [['#ffb21a', [0, 0, 0], [.42, .42, .42]], ['#d98a10', [0, 0, 0], [.45, .08, .45]]]), o = new T.Group(); o.add(m); m.add(new T.Mesh(m.geometry, line)); g.s.add(o); g.loot.push({ k, x, z, o, t: 0 }); }
  function lootTick(dt) { const p = g.p; g.loot = g.loot.filter(l => { l.t += dt; const dx = p.x - l.x, dz = p.z - l.z, d = hypot(dx, dz) || .01; if (l.t > .4 && (d < 3.5 || l.t > 9) && p.out <= 0) { l.x += dx / d * dt * 10; l.z += dz / d * dt * 10; } l.o.position.set(l.x, ground(l.x, l.z) + .5 + sin(l.t * 3) * .1, l.z); l.o.rotation.y += dt * 2.4; if (d < .9 && l.t > .4 && p.out <= 0) { if (l.k === 'hp') p.hp = min(100, p.hp + 30); else g.blocks += 4; num(p.x, p.y + 2.3, p.z, l.k === 'hp' ? '체력 +30' : '블록 +4', l.k); snd(660, .16, 'triangle', .12, 1100); l.o.removeFromParent(); return false; } return true; }); }
  function turTick(dt) { if (!g.tm) return; g.tcd -= dt; const q = { x: 0, y: 3.4, z: CZ }; let b = null, bd = 17; for (const e of g.foes) { const d = hypot(e.x, e.z - CZ); if (!e.dead && e.born > .5 && d < bd && sees(q, .6, e.x, e.y + e.h * .5, e.z, true)) { b = e; bd = d; } } if (!b) return; g.tm.rotation.y += angd(g.tm.rotation.y, atan2(b.x, b.z - CZ)) * min(1, dt * 9); if (g.tcd <= 0 && g.shots.length < NS) { g.tcd = .75 / g.tur; const dx = b.x, dy = b.y + b.h * .5 - 4, dz = b.z - CZ, n = hypot(dx, dy, dz); g.shots.push({ me: 1, auto: 1, x: 0, y: 4, z: CZ, vx: dx / n * 55, vy: dy / n * 55, vz: dz / n * 55, l: 1, r: .06, c: '#ffd166', dmg: 10, w: 'tur' }); snd(700, .07, 'square', .03, 300); } }

  /* ---------- 날아가는 것 ---------- */
  function blast(s) { if (!s.me) return aoe(s.x, max(0, s.y - .4), s.z, s.sp, s.c, s.dmg, s.wall * 1.5, s.base); burst(s.x, s.y, s.z, [s.c, '#fff', '#ffd166', '#ff5bd8'], 40, 9, 3); glow(s.x, s.y, s.z, s.sp * 2.4, s.c, .35); ring(s.x, max(0, s.y - .5), s.z, s.sp, s.c, .35); snd(800, .4, 'noise', .24 * near(s.x, s.z), 50); g.shake = max(g.shake, .25 * near(s.x, s.z)); for (const e of [...g.foes]) { const d = max(0, hypot(e.x - s.x, e.y + e.h * .5 - s.y, e.z - s.z) - e.r); if (d < s.sp) hitFoe(e, s.dmg * (1 - d / s.sp * .5), false, e.x, e.y + e.h * .6, e.z); } }
  function shotTick(dt) {
    const p = g.p; g.shots = g.shots.filter(s => {
      s.l -= dt; s.vy -= (s.gy || 0) * dt; const v = hypot(s.vx, s.vy, s.vz) || 1, step = v * dt, dx = s.vx / v, dy = s.vy / v, dz = s.vz / v, len = ray(s.x, s.y, s.z, dx, dy, dz, step, s.me), wall = len < step, cell = wall ? ray.at : null; let hit = null;
      const near1 = (cx, cy, cz, r, h) => { const t = clamp((cx - s.x) * dx + (cy - s.y) * dy + (cz - s.z) * dz, 0, len), ax = s.x + dx * t - cx, ay = s.y + dy * t - cy, az = s.z + dz * t - cz; return hypot(ax, az) < r && abs(ay) < h ? t : -1; };
      if (s.me) { let bt = 1e9; for (const e of g.foes) { if (e.dead) continue; const t = near1(e.x, e.y + e.h * .5, e.z, e.r + .15 + s.r, e.h * .5 + .2); if (t >= 0 && t < bt) { bt = t; hit = e; } } if (hit) { s.x += dx * bt; s.y += dy * bt; s.z += dz * bt; if (s.sp) blast(s); else { if (s.slow) hit.cold = 2; hitFoe(hit, s.dmg, !s.auto && (s.head && s.tgt === hit || s.y > hit.y + hit.h * .74), s.x, s.y, s.z, s.auto); burst(s.x, s.y, s.z, [s.c, '#fff'], 3, 3, 1); } return false; } }
      else if (!g.over) { if (p.out <= 0 && near1(p.x, p.y + .9, p.z, .4 + s.r, .95) >= 0) { if (s.sp) blast(s); else { hurt(s.dmg, s.x - s.vx, s.z - s.vz); burst(p.x, p.y + 1, p.z, [s.c, '#fff'], 6, 3); } return false; } if (near1(0, 2, CZ, .6 + s.r, 1.2) >= 0) { if (s.sp) blast(s); else hitBase(s.base); return false; } }
      if (wall) { s.x += dx * len; s.y += dy * len; s.z += dz * len; const b = !s.me && mine(...cell); if (s.sp) blast(s); else { if (b) hitBlock(b, s.wall * .7); burst(s.x, s.y, s.z, [s.c, '#fff'], 3, 2.5, 1); } return false; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; return s.l > 0;
    });
    const O = D0; g.shots.forEach((s, i) => { O.position.set(s.x, s.y, s.z); const thin = s.me && !s.sp; if (thin) { O.quaternion.setFromUnitVectors(UP, VV.set(s.vx, s.vy, s.vz).normalize()); O.scale.set(.045, s.w === 'bolt' ? 1.6 : .55, .045); } else { O.rotation.set(s.l * 5, s.l * 7, 0); O.scale.setScalar(s.r); } O.updateMatrix(); g.sm.setMatrixAt(i, O.matrix); g.sm.setColorAt(i, CC.set(s.me ? '#ffffff' : '#fff4e0')); O.scale.multiplyScalar(thin ? 3 : 2.3); if (thin) O.scale.y /= 2.2; O.updateMatrix(); g.sg.setMatrixAt(i, O.matrix); g.sg.setColorAt(i, CC.set(s.c)); }); O.rotation.set(0, 0, 0);
    for (const m of [g.sm, g.sg]) { m.count = g.shots.length; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
    g.zones = g.zones.filter(z => { z.t -= dt; z.m.material.opacity = .25 + .35 * (1 - z.t / z.T) + (z.t < .25 ? .2 * sin(z.t * 60) : 0); if (z.t > 0) return true; z.m.removeFromParent(); z.m.geometry.dispose(); if (!g.over) { z.fn?.(z); aoe(z.x, 0, z.z, z.r, z.c, z.dmg, 14, 3); } return false; });
  }
  function fxTick(dt) {
    g.pt = g.pt.filter(p => (p.t += dt) < p.l); g.pt.forEach((p, i) => { p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .08 && p.vy < 0) { p.y = .08; p.vy *= -.35; p.vx *= .6; p.vz *= .6; } D0.position.set(p.x, p.y, p.z); D0.rotation.set(p.t * 9, p.t * 7, 0); D0.scale.setScalar(p.r * min(1, (1 - p.t / p.l) * 2)); D0.updateMatrix(); g.pm.setMatrixAt(i, D0.matrix); g.pm.setColorAt(i, CC.set(p.c)); }); D0.rotation.set(0, 0, 0); g.pm.count = g.pt.length; g.pm.instanceMatrix.needsUpdate = true; g.pm.instanceColor.needsUpdate = true;
    for (const p of [...g.gl, ...g.rings]) if (p.m.visible) { p.t += dt; const k = p.t / p.l; if (k >= 1) p.m.visible = false; else { p.m.scale.setScalar(p.r * (p.m.isSprite ? .6 + k * .6 : .2 + .8 * sqrt(k))); p.m.material.opacity = 1 - k; } }
    for (const n of g.nums) { if (n.t > .8) { if (n.on) { n.e.style.opacity = 0; n.on = 0; } continue; } n.t += dt; VV.set(n.x, n.y + n.t * 1.4, n.z).project(g.c); n.on = 1; n.e.style.opacity = VV.z < 1 ? min(1, (.8 - n.t) * 4) : 0; n.e.style.transform = `translate(${(VV.x + 1) / 2 * g.w}px,${(1 - VV.y) / 2 * g.h}px) translate(-50%,-50%) scale(${n.t < .1 ? 1.5 - n.t * 5 : 1})`; }
    g.cry.rotation.y += dt * .8; g.cry.position.y = 1.35 + sin(g.last / 600) * .1; g.hitB += dt;
  }

  /* ---------- 화면 표시 ---------- */
  function hud() {
    const p = g.p, $ = g.$, n = g.line.length + g.foes.filter(e => !e.dead).length, q = p.guns[p.at], gunOn = g.tool === 'gun' || g.tool === 'boom'; $('#ahp').style.width = p.hp + '%'; g.root.classList.toggle('low', p.hp < 30 && !g.over);
    $('#acount').innerHTML = `<span class="ab ${g.hitB < 1.2 ? 'bad' : ''}">우리 기지 💎 ${Math.ceil(g.base)}</span><span>${g.wave ? `${g.wave}/5 공격` : '준비'}</span><span class="am">몬스터 ${n}</span>`; const s = $('#asub'), t = g.over ? '' : g.phase === 'prep' ? `🧱 ${Math.ceil(max(0, g.clock))}초 뒤에 몰려와요` : g.tool === 'wall' ? '놓기를 누르면 벽이 생겨요' : g.tool === 'stair' ? '놓기를 누르면 계단이 생겨요' : ''; s.hidden = !t; s.textContent = t; if (g.boss) $('#aboss i').style.width = max(0, g.boss.hp / g.boss.max * 100) + '%';
    $('#acoin').textContent = `🪙 ${g.coins}`; for (const e of g.root.querySelectorAll('.aslot')) { const k = e.dataset.k, v = { gun: p.load > 0 ? '…' : q.n, boom: g.ammo, wall: g.blocks, stair: g.blocks, potion: g.potion }[k]; e.classList.toggle('on', g.tool === k); e.classList.toggle('no', !v && k !== 'gun'); e.lastChild.textContent = v; if (k === 'gun') e.firstChild.textContent = GUN[q.k].i; }
    $('#afire').textContent = gunOn ? '발사' : '놓기'; $('#afire').classList.toggle('put', !gunOn); $('#awall').innerHTML = gunOn ? '벽<br>세우기' : '총<br>들기';
    // 보이는 몬스터가 없으면 가장 가까운 쪽을 화살표로
    const f = $('#afind'); let best = null, bd = 99, seen = false; for (const e of g.foes) if (!e.dead) { VV.set(e.x, e.y + 1, e.z).project(g.c); if (VV.z < 1 && abs(VV.x) < 1 && abs(VV.y) < 1) seen = true; const d = hypot(e.x - p.x, e.z - p.z); if (d < bd) { bd = d; best = e; } } f.hidden = seen || !best || g.over; if (!f.hidden) f.style.transform = `rotate(${-angd(g.yaw, atan2(-(best.x - p.x), -(best.z - p.z)))}rad)`;
  }

  /* ---------- 손가락 ---------- */
  function input() {
    const root = g.root, $ = g.$, joy = $('#ajoy'), nub = joy.firstChild, fire = $('#afire'), P = new Map(), S = 52, flash = b => { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 120); };
    const look = (e, q) => { const k = .0052 * g.sens; g.yaw -= (e.clientX - q.x) * k * (g.aim ? .72 : 1); g.pitch = clamp(g.pitch - (e.clientY - q.y) * k * .75, -.95, .75); q.x = e.clientX; q.y = e.clientY; g.looked = 1; };
    const dn = e => { if (g.pause || e.target.closest('#apause')) return; e.preventDefault(); const id = e.pointerId, a = e.target.closest('.abtn')?.id, sl = e.target.closest('.aslot'); if (sl) return tool(sl.dataset.k); if (a === 'awall') { flash($('#awall')); return tool(g.tool === 'wall' || g.tool === 'stair' ? 'gun' : 'wall'); } if (a === 'ajump') { g.p.jump = .15; return flash($('#ajump')); } try { root.setPointerCapture(id); } catch {}
      if (a === 'afire') { g.p.fire = g.p.tap = true; fire.classList.add('hit'); P.set(id, { k: 'fire', x: e.clientX, y: e.clientY }); } else if (e.clientX < g.w * .42) { if (![...P.values()].some(q => q.k === 'joy')) { P.set(id, { k: 'joy', x: e.clientX, y: e.clientY }); joy.style.left = clamp(e.clientX, 62, g.w * .42) - 60 + 'px'; joy.style.top = clamp(e.clientY, 62, g.h - 62) - 60 + 'px'; joy.style.bottom = 'auto'; g.joy = { x: 0, y: 0 }; } } else P.set(id, { k: 'look', x: e.clientX, y: e.clientY }); };
    const mv = e => { const q = P.get(e.pointerId); if (!q || g.pause) return; g.touch = performance.now(); if (q.k === 'joy') { let dx = e.clientX - q.x, dy = e.clientY - q.y; const d = hypot(dx, dy); if (d > S) { dx *= S / d; dy *= S / d; } nub.style.transform = `translate(${dx}px,${dy}px)`; g.joy = d < 8 ? { x: 0, y: 0 } : { x: dx / S, y: dy / S }; if (d > 20) g.walked = 1; } else look(e, q); };
    const up = e => { const q = P.get(e.pointerId); if (!q) return; P.delete(e.pointerId); if (q.k === 'joy') { g.joy = null; nub.style.transform = ''; joy.style.cssText = ''; } if (q.k === 'fire') { g.p.fire = false; fire.classList.remove('hit'); } };
    root.addEventListener('pointerdown', dn); root.addEventListener('pointermove', mv); root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up); root.addEventListener('contextmenu', e => e.preventDefault()); $('#apause').addEventListener('click', () => pause());
    g.release = () => { P.clear(); g.joy = null; nub.style.transform = ''; joy.style.cssText = ''; g.p.fire = g.p.tap = false; fire.classList.remove('hit'); g.keys = {}; };
    const key = v => e => { if (!g || g.pause) return; const k = e.key.toLowerCase(), n = '12345'.indexOf(k); if ('wasd'.includes(k)) g.keys[k] = v; else if (k === ' ') { if (v) g.p.jump = .15; } else if (k === 'f') { if (v && !e.repeat) g.p.tap = true; g.p.fire = !!v; } else if (v && n >= 0) tool(['gun', 'boom', 'wall', 'stair', 'potion'][n]); }, kd = key(1), ku = key(0), vis = () => { if (document.hidden) pause(); }; addEventListener('keydown', kd); addEventListener('keyup', ku); document.addEventListener('visibilitychange', vis);
    $('#acv').addEventListener('webglcontextlost', e => { e.preventDefault(); if (g && !g.over) g.o.lost(); }); g.off = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis); };
  }
  function pause() { if (!g || g.pause || g.over) return; g.pause = true; g.release(); g.o.menu(); }
  function resume() { if (!g || g.offer) return; g.pause = false; g.last = performance.now(); g.fr = []; }
  function finish(win, time) {
    if (g.over) return; g.over = true; g.release(); const stars = !win ? 0 : time ? 1 : g.base >= 80 ? 3 : g.base >= 40 ? 2 : 1; if (win) { g.coins += 100 * stars; for (const e of g.foes) if (!e.dead) { e.dead = .001; burst(e.x, e.y + 1, e.z, ['#ffd166', '#fff'], 10, 5); } g.shots = []; msg('🏆 요새를 지켰어요!', 'boss', 3500); } else msg('수정이 부서졌어요', 'bad', 3000);
    const x = g; g.res = { win, stars, score: g.coins, kills: g.kills, crits: g.crits, wave: g.wave, base: Math.ceil(g.base), t: g.t, q: g.q, map: g.map.n, boss: g.boss?.f.n }; setTimeout(() => { if (g === x) x.o.done(x.res); }, win ? 2800 : 2200);
  }
  const TIPS = [['왼쪽을 밀면 움직여요', () => g.walked], ['오른쪽을 밀면 둘러봐요', () => g.looked], ['벽 세우기를 누르고 놓기!', () => g.built], ['총 들기를 누르고 발사를 꾹!', () => g.p.idle < .5]];
  function tick(n) {
    if (!g) return; g.raf = requestAnimationFrame(tick); const raw = n - g.last; g.last = n; if (g.pause) return; let dt = clamp(raw / 1000, 0, .05);
    if (raw < 400) { g.fr.push(raw); if (g.fr.length >= 50) { const a = g.fr.sort((a, b) => a - b)[25]; g.fr = []; if (a > 27 && g.q < QL.length - 1 && !g.o.fix) { g.q++; quality(); } } }
    if (g.slow < 1) { g.slow = min(1, g.slow + dt * .5); dt *= g.slow; } step(dt); if (g) g.r.render(g.s, g.c);
  }
  let ht = 0; function step(dt) {
    if (g.dirty) { g.dirty = false; remesh(); route(); } { const c = g.c.position, v = eyeDir(V(0, 0, 0)), L = 9, t = ray(c.x, c.y, c.z, v.x, v.y, v.z, L), a = g.tool !== 'wall' && g.own.size && t < L && mine(...ray.at) ? .38 : 1, m = g.om.material; m.opacity = mix(m.opacity, a, min(1, dt * 9)); const tr = m.opacity < .97; if (m.transparent !== tr) { m.transparent = tr; m.depthWrite = !tr; m.needsUpdate = true; } } if (!g.over) { g.t += dt; heroTick(dt); director(dt); if (g.pause) return; lootTick(dt); turTick(dt); } else { g.gh.count = 0; if (g.res.win) { g.yaw += dt * .5; g.p.o.rotation.y += dt * 4; g.p.o.visible = true; } }
    g.foes = g.foes.filter(e => foeTick(e, dt) || (e.o.removeFromParent(), e.o.userData.mat.dispose(), false)); shotTick(dt); camTick(dt); fxTick(dt); if ((ht += dt) > .1) { ht = 0; hud(); if (g.o.tips && !g.over && g.t > 1.5) { const i = g.tip || 0; if (i < TIPS.length) { if (g.shown !== i) { g.shown = i; g.tt = g.t; if (g.phase === 'prep' || i < 2) msg(TIPS[i][0], 'tip', 7000); } if (g.t - g.tt > .8 && TIPS[i][1]()) { g.tip = i + 1; if (i + 1 === TIPS.length) msg('좋아요!', '', 900); } } } }
  }
  window.ARMPLAY = { start, stop, pause, resume, MAPS, step, tool, get g() { return g; } };
})();
