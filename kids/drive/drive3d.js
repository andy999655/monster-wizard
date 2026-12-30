// 별 모으기 드라이브의 3D 세상 (둘째 앱). three.js 는 app/drive/three.js. 화면 글씨와 시험은 drive.js 가 맡는다
//   Drive3D.start({ host, theme, car, on, auto })  달리기   Drive3D.show({ host, theme, car })  차고에서 돌려 보기   Drive3D.stop()
(() => {
  const T = window.THREE, V3 = T.Vector3, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), PI = Math.PI;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const DUR = 120, EDGE = 3, FAR = -190;

  /* ---------- 세상이 둥글게 휘어 보이게 ---------- */
  const bend = { value: new T.Vector2(0, .0019) };
  function bendy(m) {
    m.onBeforeCompile = s => { s.uniforms.uBend = bend; s.vertexShader = 'uniform vec2 uBend;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nfloat bz = min(0., mvPosition.z + 9.); mvPosition.x += uBend.x * bz * bz; mvPosition.y -= uBend.y * bz * bz; gl_Position = projectionMatrix * mvPosition;'); };
    m.customProgramCacheKey = () => 'bend'; return m;
  }

  /* ---------- 모양 만들기: 여러 조각에 색을 칠해 하나로 합친다 ---------- */
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
  const mx = (x = 0, y = 0, z = 0, s = 1, r = [0, 0, 0]) => new T.Matrix4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? new V3(...s) : new V3(s, s, s));
  function paint(parts) {
    return T.mergeGeometries(parts.map(([g, c, x, y, z, s, r]) => {
      g = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.morphAttributes = {}; g.applyMatrix4(mx(x, y, z, s, r));
      const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new T.Color(c); for (let i = 0; i < n; i++) k.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g;
    }));
  }
  const ball = (d = 2) => new T.IcosahedronGeometry(1, d), box = (x, y, z, r = .08) => new T.RoundedBoxGeometry(x, y, z, 3, Math.min(r, x / 2, y / 2, z / 2)), cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n), cone = (r, h, n = 20) => new T.ConeGeometry(r, h, n), tor = (r, t, a = PI * 2) => new T.TorusGeometry(r, t, 12, 32, a);
  function starShape(R = 1, r = .5) { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = PI / 2 + i * PI / 5, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; }
  const starGeo = (R, d) => new T.ExtrudeGeometry(starShape(R, R * .54), { depth: d, bevelEnabled: true, bevelThickness: d * .6, bevelSize: R * .12, bevelSegments: 3, curveSegments: 4 }).translate(0, 0, -d / 2);
  // 옆모습(앞이 -)을 너비만큼 밀어 만든 둥근 차체
  function side(pts, w, bev = .12) { const s = new T.Shape(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let m = mid(pts[n - 1], pts[0]); s.moveTo(...m); for (let i = 0; i < n; i++) { m = mid(pts[i], pts[(i + 1) % n]); s.quadraticCurveTo(...pts[i], ...m); } return new T.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 10 }).translate(0, 0, -(w - bev * 2) / 2).rotateY(-PI / 2); }

  /* ---------- 분위기 세 가지 ---------- */
  const THEME = {
    toy: { name: '햇살 장난감 마을', sky: ['#1f8fff', '#7fd0ff', '#e8f8ff'], sun: ['#fff6c8', .36, .62], light: [1.75, '#fff3d6', 1.9, '#dff1ff', '#8fd070'], ground: ['#6fce4e', '#86dd5f', '#5fbf45'], hill: ['#8fd49a', '#a8dfc0'], road: 'asphalt', bend: 1,
      side: [['tree', 5], ['pine', 3], ['house', 2.4], ['flower', 5], ['mill', .8], ['bush', 3]], air: ['cloud', 'cloud', 'balloon'], solid: ['cone', 'crate'] },
    candy: { name: '달콤 사탕 나라', sky: ['#ff8fc8', '#ffc4e2', '#fff3dc'], sun: ['#fffdf0', .32, .62], light: [1.6, '#fff0f4', 2, '#fff0fb', '#ffc4dc'], ground: ['#a8f0d8', '#bdf7e4', '#94e6cb'], hill: ['#ffc6e4', '#ffe0b8'], road: 'candy', bend: 1,
      side: [['lolly', 5], ['cane', 4], ['cupcake', 3], ['cone2', 3], ['gum', 5], ['donut', 2]], air: ['puff', 'puff', 'heart'], solid: ['choco', 'gumball'] },
    space: { name: '별빛 무지개 우주길', sky: ['#0a0530', '#3a1a8a', '#b04ad0'], sun: ['#ffe9c8', .34, .64], light: [1.25, '#f0e4ff', 1.8, '#c4b4ff', '#7a3ad0'], ground: ['#4a22a8', '#5a2cc4', '#8f5cff'], hill: ['#7a35b8', '#5a28a0'], road: 'rainbow', bend: 1,
      side: [['crystal', 5], ['shroom', 5], ['rock', 3], ['ufo', 1.2], ['lamp', 3]], air: ['planet', 'ring', 'planet2'], solid: ['meteor', 'crate3'] }
  };
  const PROP = {
    tree: () => [[cyl(.22, .32, 1.6), '#9a6236', 0, .8, 0], [ball(), '#3fae3a', 0, 2.5, 0, 1.35], [ball(), '#58c84a', -.7, 2.1, .3, .85], [ball(), '#6ddb58', .65, 2.9, .3, .8], [ball(1), '#ff4b3e', .5, 2.3, 1.1, .17], [ball(1), '#ff4b3e', -.55, 2.9, .9, .17], [ball(1), '#ff4b3e', -.9, 2, 1, .17]],
    pine: () => [[cyl(.2, .28, 1), '#8a5530', 0, .5, 0], [cone(1.3, 1.7), '#1f9a5c', 0, 1.7, 0], [cone(1.05, 1.5), '#2bb06b', 0, 2.6, 0], [cone(.75, 1.3), '#3fc97f', 0, 3.4, 0]],
    bush: () => [[ball(), '#4fc24a', 0, .5, 0, [.9, .7, .8]], [ball(), '#6fdc5c', .7, .4, .2, .5], [ball(), '#3dac42', -.7, .4, 0, .55]],
    flower: () => [0, 1, 2, 3].flatMap(i => { const x = [-.6, .5, 0, .9][i], z = [0, .3, -.6, -.5][i], c = ['#ff5c9a', '#ffd23e', '#ffffff', '#b06cff'][i]; return [[cyl(.05, .05, .7, 6), '#3f9c3a', x, .35, z], ...[0, 1, 2, 3, 4].map(k => [ball(1), c, x + Math.cos(k * 1.257) * .2, .78 + Math.sin(k * 1.257) * .2, z, [.15, .15, .07]]), [ball(1), c === '#ffd23e' ? '#ff8a1e' : '#ffcf2e', x, .78, z + .06, .13]]; }),
    house: () => { const c = pick(['#ffe08a', '#ffb3a0', '#a8dcff']), r = pick(['#e8453c', '#3f7de0', '#ff8a2a']); return [[box(3, 2.2, 2.6, .15), c, 0, 1.1, 0], [new T.CylinderGeometry(0, 2.35, 1.7, 4), r, 0, 3, 0, [1, 1, .92], [0, PI / 4, 0]], [box(.5, 1.1, .5), '#fff', .9, 3.3, 0], [box(.7, 1.2, .1), '#8a4f2c', 0, .62, 1.31], [box(.6, .6, .1), '#5cc6ff', -.95, 1.3, 1.31], [box(.6, .6, .1), '#5cc6ff', .95, 1.3, 1.31], [box(.74, .1, .16), '#fff', -.95, .97, 1.33], [box(.74, .1, .16), '#fff', .95, .97, 1.33]]; },
    mill: () => [[cyl(.7, 1.15, 4), '#fff6e4', 0, 2, 0], [cone(.95, 1.1), '#e8453c', 0, 4.5, 0], [box(.6, 1, .2), '#8a4f2c', 0, .5, 1.05], ...[0, 1, 2, 3].map(i => [box(.5, 2.2, .08), i % 2 ? '#ffd23e' : '#ff7a5c', Math.sin(i * PI / 2 + .5) * 1.3, 3.9 + Math.cos(i * PI / 2 + .5) * 1.3, 1, 1, [0, 0, -(i * PI / 2 + .5)]]), [ball(1), '#fff', 0, 3.9, 1.05, .25]],
    cloud: () => [[ball(), '#ffffff', 0, 0, 0, [2.2, 1.3, 1.2]], [ball(), '#ffffff', -2, -.3, 0, [1.4, .9, 1]], [ball(), '#ffffff', 2, -.2, 0, [1.6, 1, 1]], [ball(), '#f2faff', .9, .8, 0, 1.1]],
    balloon: () => [...Array.from({ length: 8 }, (_, i) => [new T.SphereGeometry(2, 6, 16, i * PI / 4, PI / 4), i % 2 ? '#fff3d0' : '#ff4f5e', 0, 0, 0, [1, 1.12, 1]]), [cyl(.75, .3, .8), '#ffcf2e', 0, -2.35, 0], [box(.9, .7, .9), '#a5672f', 0, -3.5, 0], [cyl(.03, .03, 1.2, 4), '#7a4a20', .35, -2.9, .3], [cyl(.03, .03, 1.2, 4), '#7a4a20', -.35, -2.9, .3]],
    lolly: () => { const c = pick([['#ff4f9a', '#ffffff'], ['#8a5cff', '#ffe14d'], ['#2fc4ff', '#ffffff'], ['#ff7a2e', '#fff2b0']]); return [[cyl(.11, .11, 2.6, 10), '#ffffff', 0, 1.3, 0], [cyl(1.3, 1.3, .45, 36), c[0], 0, 3.4, 0, 1, [PI / 2, 0, 0]], ...[1.05, .75, .45, .15].map((r, i) => [tor(r, .11), c[(i + 1) % 2], 0, 3.4, .2]), [tor(1.3, .16), c[1], 0, 3.4, 0]]; },
    cane: () => { const o = []; for (let i = 0; i < 9; i++) o.push([cyl(.24, .24, .36, 14), i % 2 ? '#ff3b5c' : '#ffffff', 0, .18 + i * .36, 0]); for (let i = 0; i < 9; i++) { const a = PI - (i + .5) * PI / 9; o.push([cyl(.24, .24, .34, 14), i % 2 ? '#ffffff' : '#ff3b5c', .85 + Math.cos(a) * .85, 3.3 + Math.sin(a) * .85, 0, 1, [0, 0, a]]); } return o; },
    cupcake: () => { const c = pick(['#ff9fd0', '#fff3dc', '#a78bff']); return [[cyl(1.15, .85, 1.1, 16), '#ff7f50', 0, .55, 0], ...Array.from({ length: 12 }, (_, i) => [box(.12, 1.1, .1), '#ffb38a', Math.cos(i * PI / 6) * 1.02, .55, Math.sin(i * PI / 6) * 1.02, 1, [0, -i * PI / 6, 0]]), [tor(.85, .42), c, 0, 1.25, 0, 1, [PI / 2, 0, 0]], [tor(.52, .36), c, 0, 1.75, 0, 1, [PI / 2, 0, 0]], [cone(.5, .9), c, 0, 2.25, 0], [ball(), '#f0203e', 0, 2.8, 0, .28], ...Array.from({ length: 9 }, (_, i) => [box(.07, .24, .07, .03), pick(['#ffe14d', '#3fd0ff', '#5ee08a']), Math.cos(i * .7) * .95, 1.5 + (i % 3) * .16, Math.sin(i * .7) * .95, 1, [i, 0, i]])]; },
    cone2: () => { const a = pick([['#ff8fbf', '#fff1d6', '#8a5a3a'], ['#8fe8c8', '#ff9fd0', '#fff1d6']]); return [[cone(.85, 2.2, 16), '#e8a552', 0, 1.1, 0, 1, [PI, 0, 0]], [ball(), a[0], 0, 2.5, 0, .95], [ball(), a[1], 0, 3.6, 0, .8], [ball(), a[2], 0, 4.5, 0, .62], [ball(1), '#f0203e', 0, 5.15, 0, .2]]; },
    gum: () => [['#ff5c8a', 0, 0, .62], ['#ffd23e', 1, .3, .46], ['#5ad0ff', -.8, .5, .5]].map(([c, x, z, s]) => [new T.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI / 2), c, x, 0, z, [s, s * 1.35, s]]),
    donut: () => [[tor(1.2, .58), '#d99a52', 0, 1.7, -.08], [tor(1.2, .56), '#ff7fc0', 0, 1.7, .1], ...Array.from({ length: 14 }, (_, i) => [box(.09, .32, .09, .04), pick(['#fff', '#ffe14d', '#4fd0ff', '#7cf0a0']), Math.cos(i * .45) * 1.2, 1.7 + Math.sin(i * .45) * 1.2, .64, 1, [0, 0, i * 1.7]])],
    puff: () => [[ball(), '#ffffff', 0, 0, 0, [2.1, 1.2, 1.2]], [ball(), '#ffe4f2', -1.8, -.2, 0, [1.3, .9, 1]], [ball(), '#ffe4f2', 1.9, -.2, 0, [1.4, .9, 1]]],
    heart: () => { const s = new T.Shape(); s.moveTo(0, -1.2); s.bezierCurveTo(-2.4, .4, -1.2, 1.9, 0, .8); s.bezierCurveTo(1.2, 1.9, 2.4, .4, 0, -1.2); return [[new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelThickness: .3, bevelSize: .2, bevelSegments: 4 }), '#ff4f8a', 0, 0, 0, 1.1]]; },
    crystal: () => { const c = pick([['#18b4e8', '#4fe4ff'], ['#e02cc0', '#ff74e4'], ['#5a4cf0', '#9a8cff']]); return [[0, 0, 0, 2.6, .55], [.7, 0, -.35, 1.6, .4], [-.65, 0, .3, 1.8, .42]].flatMap(([x, z, t, h, r], i) => [[cyl(r, r * .8, h, 6), c[i % 2], x, h / 2, z, 1, [0, i, t]], [cone(r, .7, 6), c[1], x - Math.sin(t) * (h / 2 + .35), h / 2 + Math.cos(t) * (h / 2 + .35), z, 1, [0, i, t]]]); },
    shroom: () => { const c = pick(['#ff5ec4', '#4fe0ff', '#ffb347']); return [[cyl(.25, .4, 1.6, 14), '#fbe8ff', 0, .8, 0], [new T.SphereGeometry(1.2, 24, 12, 0, PI * 2, 0, PI / 2), c, 0, 1.45, 0, [1, .85, 1]], ...[[0, 1.02, 0], [.75, .62, .35], [-.7, .62, .45], [.1, .7, .85]].map(([x, y, z]) => [ball(1), '#ffffff', x, 1.45 + y * .95, z, .2]), [cyl(.13, .2, .8, 10), '#fbe8ff', 1.1, .4, .3], [new T.SphereGeometry(.55, 18, 10, 0, PI * 2, 0, PI / 2), c, 1.1, .75, .3]]; },
    rock: () => [[ball(1), '#5b3aa8', 0, .5, 0, [1.2, .8, 1]], [ball(1), '#7450c8', .9, .3, .4, .5]],
    lamp: () => [[cyl(.09, .13, 3, 8), '#8f78e8', 0, 1.5, 0], [starGeo(.62, .18), '#ffe14d', 0, 3.5, 0]],
    ufo: () => [[ball(), '#c8d4ff', 0, 3.4, 0, [1.7, .42, 1.7]], [new T.SphereGeometry(.85, 24, 12, 0, PI * 2, 0, PI / 2), '#7df5ff', 0, 3.6, 0], ...Array.from({ length: 8 }, (_, i) => [ball(1), i % 2 ? '#ffe14d' : '#ff5ec4', Math.cos(i * PI / 4) * 1.4, 3.3, Math.sin(i * PI / 4) * 1.4, .18])],
    planet: () => [[ball(3), '#ff9a4a', 0, 0, 0, 2.2], [tor(3.3, .22), '#ffe0a0', 0, 0, 0, [1, 1, .4], [1.25, .3, 0]], [tor(3.9, .13), '#ffc4e8', 0, 0, 0, [1, 1, .4], [1.25, .3, 0]]],
    planet2: () => [[ball(3), '#4fc8ff', 0, 0, 0, 1.7], [ball(2), '#8df0b0', .6, .7, 1.0, .8], [ball(2), '#8df0b0', -.8, -.5, 1.0, .6]],
    ring: () => [[ball(3), '#ff6fb8', 0, 0, 0, 1.3], [ball(1), '#ffb0dc', .5, .4, .95, .3], [ball(1), '#ffb0dc', -.5, -.2, 1, .22]],
    cone: () => [[box(1.05, .14, 1.05, .05), '#ff6a1e', 0, .07, 0], [cyl(.12, .42, 1.15, 18), '#ff6a1e', 0, .7, 0], [cyl(.235, .315, .28, 18), '#ffffff', 0, .74, 0]],
    crate: () => [[box(1.25, 1.2, 1.25, .1), '#c98a4a', 0, .6, 0], ...[-.63, .63].flatMap(z => [[box(1.3, .2, .08), '#8f5a2a', 0, .15, z], [box(1.3, .2, .08), '#8f5a2a', 0, 1.05, z], [box(.18, 1.15, .08), '#a86c34', 0, .6, z, 1, [0, 0, .75]]])],
    choco: () => [[box(1.5, 1, 1, .1), '#6b3a1e', 0, .5, 0], ...[-.36, .36].flatMap(x => [.27, .73].map(y => [box(.58, .36, .12, .05), '#8a4f2c', x, y, .5])), [box(1.54, .3, 1.04, .1), '#fff3e4', 0, 1.02, 0]],
    gumball: () => [[ball(3), '#ff4f7f', 0, .68, 0, .68], [ball(1), '#ffd0dc', -.25, .98, .5, .14]],
    meteor: () => [[ball(1), '#8a6a5c', 0, .75, 0, [.8, .72, .78]], [ball(1), '#5e463c', .35, 1.0, .55, .22], [ball(1), '#5e463c', -.35, .6, .65, .17], [ball(1), '#ff9a3a', 0, .2, 0, [.7, .22, .7]]],
    crate3: () => [[box(1.2, 1.2, 1.2, .12), '#3c4a9a', 0, .6, 0], ...[-.6, .6].map(z => [box(.7, .7, .08), '#6ff0ff', 0, .6, z]), [box(1.26, .14, 1.26), '#8fa4ff', 0, 1.1, 0], [box(1.26, .14, 1.26), '#8fa4ff', 0, .1, 0]],
    star: () => [[starGeo(.52, .16), '#ffb400', 0, 0, 0]],
    big: () => [[starGeo(.95, .28), '#ffffff', 0, 0, 0]],
    boost: () => [0, 1, 2].map(i => { const s = new T.Shape(); s.moveTo(-1.3, 0); s.lineTo(0, 1); s.lineTo(1.3, 0); s.lineTo(1.3, .62); s.lineTo(0, 1.62); s.lineTo(-1.3, .62); s.closePath(); return [new T.ShapeGeometry(s), ['#ffe14d', '#ffab2e', '#ff5c3e'][i], 0, .05, -i * 1.15, 1, [-PI / 2, 0, 0]]; }),
    ramp: () => { const g = side([[2, -.1], [2, .1], [-1.9, 1.3], [-2, 1.3], [-2, -.1]], 3, .06); return [[g, '#ff5c9a', 0, 0, 0], ...[0, 1, 2].map(i => [box(2.2, .06, .34, .02), '#ffffff', 0, .6 + i * .308, .72 - i * 1, 1, [.3, 0, 0]])]; },
    magnet: () => [[tor(.5, .2, PI), '#ff3b4e', 0, .1, 0], [cyl(.2, .2, .4), '#ff3b4e', -.5, -.1, 0], [cyl(.2, .2, .4), '#ff3b4e', .5, -.1, 0], [cyl(.21, .21, .25), '#f4f6ff', -.5, -.4, 0], [cyl(.21, .21, .25), '#f4f6ff', .5, -.4, 0]],
    gate: () => { const o = []; for (const x of [-5, 5]) o.push([cyl(.28, .34, 6.4), '#ffffff', x, 3.2, 0], [ball(), '#ffd23e', x, 6.6, 0, .5]); for (let i = 0; i < 20; i++) for (let j = 0; j < 3; j++) o.push([new T.BoxGeometry(.5, .5, .16), (i + j) % 2 ? '#14121f' : '#ffffff', -4.75 + i * .5, 4.9 + j * .5, 0]); return o; }
  };
  const GLOW = new Set(['star', 'big', 'boost', 'magnet', 'crystal', 'shroom', 'lamp', 'planet', 'planet2', 'ring', 'ufo', 'cloud', 'puff', 'balloon', 'heart']);

  /* ---------- 자동차 세 대. 뒷모습이 주로 보인다 ---------- */
  function car(kind) {
    const g = new T.Group(), std = (c, o = {}) => bendy(new T.MeshStandardMaterial({ color: c, roughness: .28, metalness: .1, envMapIntensity: .9, ...o })), add = (geo, m, x = 0, y = 0, z = 0, s = 1, r = [0, 0, 0]) => { const h = new T.Mesh(geo, m); h.applyMatrix4(mx(x, y, z, s, r)); h.frustumCulled = false; body.add(h); return h; };
    const body = new T.Group(); g.add(body); const wheels = [], dark = std('#17151f', { roughness: .6 }), chrome = std('#f2f4ff', { roughness: .12, metalness: .95 }), white = std('#ffffff'), red = std('#ff2a3c', { emissive: '#ff1030', emissiveIntensity: .7 }), lamp = std('#fff8d8', { emissive: '#ffe9a0', emissiveIntensity: .8 }), glass = std('#a8e4ff', { transparent: true, opacity: .42, roughness: .05, depthWrite: false });
    const wheel = (x, z, r, w, tire, hub, donut) => { const p = new T.Group(), s = new T.Group(); p.position.set(x, r, z); p.add(s); const m = (geo, mat, y = 0) => { const h = new T.Mesh(geo, mat); h.rotation.z = PI / 2; h.position.x = y; h.frustumCulled = false; s.add(h); return h; };
      if (donut) { const t = new T.Mesh(tor(r * .64, r * .36), tire); t.rotation.y = PI / 2; t.scale.z = 1.25; t.frustumCulled = false; s.add(t); m(cyl(r * .5, r * .5, w * .5, 24), hub); } else { m(new T.LatheGeometry([[0, -w / 2], [r * .82, -w / 2], [r * .97, -w * .36], [r, -w * .2], [r, w * .2], [r * .97, w * .36], [r * .82, w / 2], [0, w / 2]].map(a => new T.Vector2(...a)), 28), tire); m(cyl(r * .6, r * .6, w + .03, 24), hub); }
      for (let i = 0; i < 5; i++) { const b = new T.Mesh(box(w + .06, r * .16, r * .95, .02), donut ? white : chrome); b.rotation.x = i * PI / 5; b.frustumCulled = false; s.add(b); } g.add(p); wheels.push({ p, s, r, front: z < 0 }); };
    // 운전하는 꼬마 마법사: 뒤에서 모자가 보인다
    const driver = (y, z, hat, k = 1) => { const d = new T.Group(); d.position.set(0, y, z); d.scale.setScalar(k); const a = (geo, m, x, yy, zz, s = 1, r = [0, 0, 0]) => { const h = new T.Mesh(geo, m); h.applyMatrix4(mx(x, yy, zz, s, r)); h.frustumCulled = false; d.add(h); }; const sk = std('#ffd3ae', { roughness: .7, metalness: 0 }), hm = std(hat, { roughness: .6, metalness: 0 }), gold = std('#ffd23e', { roughness: .3, metalness: .3 }), hair = std('#5b3420', { roughness: .8, metalness: 0 });
      a(cyl(.3, .42, .5), hm, 0, 0, 0); a(ball(3), sk, 0, .5, 0, .36); a(ball(3), hair, 0, .53, .06, [.385, .36, .36]); a(cyl(.68, .68, .07, 32), hm, 0, .74, .03, 1, [.12, 0, 0]); a(cyl(.4, .42, .16, 28), gold, 0, .82, .04, 1, [.12, 0, 0]); a(cone(.4, .85, 28), hm, 0, 1.28, .12, 1, [.18, 0, 0]); a(ball(2), gold, 0, 1.72, .2, .13); a(starGeo(.13, .04), gold, .1, 1.12, .43, 1, [-.28, .2, 0]); body.add(d); g.userData.driver = d; };
    if (kind === 'racer') {
      const p = std('#f3182c', { roughness: .18 });
      add(side([[-2, .3], [-2.05, .62], [-1.2, .86], [-.5, 1.0], [.4, .98], [1.2, 1.14], [1.95, 1.05], [1.95, .3]], 1.5, .16), p); add(side([[-2.02, .5], [-2.06, .66], [-1.2, .9], [-.5, 1.04], [.4, 1.02], [1.2, 1.18], [1.99, 1.09], [1.98, .5]], .44, .05), white);
      for (const x of [-.86, .86]) { add(ball(3), p, x, .62, -1.18, [.4, .44, .72]); add(ball(3), p, x, .7, 1.12, [.44, .52, .8]); add(ball(2), lamp, x * .74, .72, -1.9, [.2, .17, .12]); add(cyl(.17, .17, .1, 24), red, x * .74, .8, 1.98, 1, [PI / 2, 0, 0]); add(tor(.18, .04), chrome, x * .74, .8, 2.02); }
      add(ball(3), dark, 0, 1.0, .3, [.56, .16, .62]); add(new T.SphereGeometry(.68, 24, 12, PI, PI, .5, 1.0), glass, 0, .82, -.22, [1, .95, .55]);
      add(box(2.15, .1, .52, .05), p, 0, 1.72, 1.8, 1, [-.12, 0, 0]); add(box(2.2, .05, .16, .02), white, 0, 1.79, 1.98); for (const x of [-.62, .62]) add(box(.09, .66, .3, .03), dark, x, 1.38, 1.75); for (const x of [-1.08, 1.08]) add(box(.07, .36, .62, .03), white, x, 1.74, 1.8);
      add(box(1.5, .34, .16, .06), dark, 0, .44, 1.98); add(box(.56, .3, .06, .04), white, 0, .5, 2.07); for (const x of [-.52, .52]) { add(cyl(.12, .12, .4, 18), chrome, x, .4, 2.05, 1, [PI / 2, 0, 0]); add(cyl(.08, .08, .42, 18), dark, x, .4, 2.06, 1, [PI / 2, 0, 0]); }
      driver(1.05, .35, '#5b2bd8'); for (const x of [-.92, .92]) { wheel(x, -1.18, .42, .4, dark, std('#ffd23e')); wheel(x, 1.12, .5, .5, dark, std('#ffd23e')); } g.userData.flame = [[-.52, .4, 2.3], [.52, .4, 2.3]];
    } else if (kind === 'cupcake') {
      const p = std('#ff6fae', { roughness: .2 }), cream = std('#fff4e2', { roughness: .45 }), mint = std('#7fe8cc', { roughness: .25 }), bis = std('#e0a058', { roughness: .6, metalness: 0 });
      add(ball(4), p, 0, .78, 0, [1.12, .62, 1.95]); add(box(2.1, .24, 3.5, .12), cream, 0, .5, 0); for (const x of [-.86, .86]) { add(ball(3), p, x, .62, -1.15, [.36, .46, .62]); add(ball(3), p, x, .62, 1.12, [.38, .48, .66]); add(ball(2), lamp, x * .72, .84, -1.6, .2); add(ball(3), red, x * .82, .84, 1.6, [.2, .24, .16]); add(tor(.21, .045), cream, x * .82, .84, 1.7); }
      add(cyl(.86, .8, .62, 32), glass, 0, 1.46, .1); add(cyl(.82, .84, .1, 32), mint, 0, 1.18, .1); for (let i = 0; i < 4; i++) add(cyl(.05, .05, .62, 8), cream, Math.cos(i * PI / 2 + .78) * .82, 1.46, .1 + Math.sin(i * PI / 2 + .78) * .82);
      add(tor(.66, .34), cream, 0, 1.92, .1, 1, [PI / 2, 0, 0]); add(tor(.44, .32), std('#ffb6dc', { roughness: .45 }), 0, 2.3, .1, 1, [PI / 2, 0, 0]); add(tor(.2, .27), cream, 0, 2.64, .1, 1, [PI / 2, 0, 0]); add(ball(3), std('#f0142e', { roughness: .1 }), 0, 2.98, .1, .27); add(cyl(.025, .025, .34, 6), std('#4a9c3a'), .06, 3.3, .1, 1, [0, 0, -.3]);
      const spr = ['#ffe14d', '#3fd0ff', '#5ee08a', '#ff4f7f'].map(c => std(c)); for (let i = 0; i < 16; i++) add(box(.06, .2, .06, .025), spr[i % 4], Math.cos(i * 1.1) * .92, 1.98 + (i % 3) * .1, .1 + Math.sin(i * 1.1) * .92, 1, [i, 0, i * 2]);
      const hs = new T.Shape(); hs.moveTo(0, -.22); hs.bezierCurveTo(-.44, .08, -.22, .36, 0, .15); hs.bezierCurveTo(.22, .36, .44, .08, 0, -.22); add(new T.ExtrudeGeometry(hs, { depth: .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .03 }), cream, 0, .92, 1.88); add(box(1.7, .16, .16, .07), chrome, 0, .46, 1.84); add(box(1.7, .16, .16, .07), chrome, 0, .46, -1.84);
      driver(1.12, .1, '#7a3ff0', .52); for (const x of [-.94, .94]) { wheel(x, -1.12, .45, .36, bis, p, true); wheel(x, 1.1, .48, .4, bis, p, true); } g.userData.flame = [[0, .5, 2.1]];
    } else {
      const p = std('#7a3cff', { roughness: .15, metalness: .35 }), sil = std('#dfe6ff', { roughness: .15, metalness: .7 }), neon = std('#4ff5ff', { emissive: '#28e4ff', emissiveIntensity: 1.1 }), hot = std('#ff5ec4', { emissive: '#ff3cb4', emissiveIntensity: .6 });
      add(side([[-2.4, .4], [-2.4, .62], [-1.1, .98], [.2, 1.16], [1.6, 1.12], [1.8, .9], [1.8, .32], [-1.6, .3]], 1.36, .2), p); add(box(2.2, .16, 2.9, .08), sil, 0, .46, .25); add(box(2.26, .06, 2.7, .03), neon, 0, .36, .25);
      add(new T.SphereGeometry(1, 32, 16, 0, PI * 2, 0, PI / 2), glass, 0, 1.02, -.05, [.62, .98, .95]); add(tor(1, .06), sil, 0, 1.04, -.05, [.63, .96, 1], [PI / 2, 0, 0]);
      for (const x of [-.68, .68]) { add(cyl(.38, .42, 1.7, 28), sil, x, .92, 1.2, 1, [PI / 2, 0, 0]); add(cyl(.43, .43, .16, 28), hot, x, .92, 1.75, 1, [PI / 2, 0, 0]); add(cone(.38, .55, 28), hot, x, .92, .1, 1, [-PI / 2, 0, 0]); add(cyl(.32, .4, .16, 28), dark, x, .92, 2.1, 1, [PI / 2, 0, 0]); add(cyl(.27, .27, .04, 28), std('#ffd23e', { emissive: '#ff9a1e', emissiveIntensity: 1.2 }), x, .92, 2.19, 1, [PI / 2, 0, 0]); }
      const fin = new T.Shape(); fin.moveTo(0, 0); fin.lineTo(1.1, 0); fin.quadraticCurveTo(1.25, .5, 1.3, 1); fin.lineTo(.95, 1); fin.quadraticCurveTo(.5, .8, 0, 0); const fg = new T.ExtrudeGeometry(fin, { depth: .06, bevelEnabled: true, bevelSize: .03, bevelThickness: .03 }).translate(0, 0, -.03).rotateY(-PI / 2); add(fg, hot, 0, 1.06, .85); add(fg, hot, -1.0, 1.0, .85, .8, [0, 0, .75]); add(fg, hot, 1.0, 1.0, .85, .8, [0, 0, -.75]);
      for (const x of [-.4, .4]) add(ball(2), lamp, x, .66, -2.2, [.17, .13, .1]); add(starGeo(.2, .06), std('#ffd23e', { emissive: '#ffb000', emissiveIntensity: .5 }), 0, .78, 1.86);
      driver(1.0, 0, '#ff4fa8', .6); for (const x of [-.98, .98]) { wheel(x, -1.2, .42, .36, dark, neon); wheel(x, 1.15, .46, .42, dark, neon); } g.userData.flame = [[-.68, .92, 2.25], [.68, .92, 2.25]];
    }
    const fm = bendy(new T.MeshBasicMaterial({ color: '#ffc23e', transparent: true, opacity: .9, depthWrite: false })), fi = bendy(new T.MeshBasicMaterial({ color: '#fffbe0' })), fl = g.userData.flame.map(([x, y, z]) => { const q = new T.Group(); q.position.set(x, y, z); for (const [r, l, m] of [[.26, 1.3, fm], [.14, .75, fi]]) { const h = new T.Mesh(cone(r, l, 16).translate(0, l / 2, 0), m); h.rotation.x = PI / 2; h.frustumCulled = false; q.add(h); } body.add(q); return q; });
    return { g, body, wheels, fl };
  }

  /* ---------- 그림판에 그린 길과 땅 ---------- */
  const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t; };
  const ROAD = {
    asphalt: (x, w, h) => { x.fillStyle = '#59606f'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1600; i++) { x.fillStyle = i % 2 ? '#646c7c' : '#505665'; x.fillRect(rnd(0, w), rnd(0, h), 2, 3); } const k = w * .075; for (let i = 0; i < 4; i++) for (const s of [0, w - k]) { x.fillStyle = i % 2 ? '#ff3a44' : '#ffffff'; x.fillRect(s, i * h / 4, k, h / 4); } x.fillStyle = '#fff'; x.fillRect(k + 8, 0, 5, h); x.fillRect(w - k - 13, 0, 5, h); x.fillStyle = '#ffe27a'; for (const q of [.36, .64]) x.fillRect(w * q - 5, h * .1, 10, h * .42); },
    candy: (x, w, h) => { x.fillStyle = '#ff9ec9'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffb2d6'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(0, i * h / 4 + h / 8); x.lineTo(w, i * h / 4); x.lineTo(w, i * h / 4 + h / 8); x.lineTo(0, i * h / 4 + h / 4); x.fill(); } const k = w * .085; for (const s of [0, w - k]) { x.save(); x.beginPath(); x.rect(s, 0, k, h); x.clip(); x.fillStyle = '#fff'; x.fillRect(s, 0, k, h); x.fillStyle = '#ff3b5c'; for (let i = -1; i < 5; i++) { x.beginPath(); x.moveTo(s, i * h / 4 + k); x.lineTo(s + k, i * h / 4); x.lineTo(s + k, i * h / 4 + h / 8); x.lineTo(s, i * h / 4 + h / 8 + k); x.fill(); } x.restore(); } x.fillStyle = '#fff8e8'; for (const q of [.36, .64]) for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(w * q, h * (i + .5) / 4, 9, 0, 7); x.fill(); } x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { x.save(); x.translate(rnd(k + 20, w - k - 20), rnd(8, h - 8)); x.rotate(rnd(0, 3)); x.fillStyle = pick(['#ffe14d', '#6fd8ff', '#9ff0c0', '#ffffff', '#c79bff']); x.fillRect(-8, -2.5, 16, 5); x.restore(); } },
    rainbow: (x, w, h) => { const c = ['#ff3f6e', '#ff9438', '#ffe14d', '#4fe08a', '#38c6ff', '#6a6cff', '#c45cff'], k = w * .05; c.forEach((v, i) => { x.fillStyle = v; x.fillRect(k + i * (w - 2 * k) / 7, 0, (w - 2 * k) / 7 + 1, h); }); x.globalAlpha = .2; x.fillStyle = '#fff'; for (let i = 0; i < 4; i++) x.fillRect(0, i * h / 4, w, h / 8); x.globalAlpha = .04; x.fillStyle = '#20105a'; x.fillRect(0, 0, w, h); x.globalAlpha = 1; for (const s of [0, w - k]) { x.fillStyle = '#ffffff'; x.fillRect(s, 0, k, h); } x.fillStyle = '#ffffffcc'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(rnd(k, w - k), rnd(0, h), rnd(1, 3), 0, 7); x.fill(); } }
  };
  const land = c => canvas(512, 512, (x, w, h) => { x.fillStyle = c[0]; x.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) { x.fillStyle = c[1]; x.globalAlpha = .55; x.fillRect(0, i * h / 2, w, h / 4); } x.globalAlpha = .8; for (let i = 0; i < 70; i++) { x.fillStyle = c[1 + i % 2]; const px = rnd(20, w - 20), py = rnd(20, h - 20), r = rnd(3, 14); x.beginPath(); x.ellipse(px, py, r, r * .6, 0, 0, 7); x.fill(); } });
  const soft = () => canvas(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.6, 'rgba(0,0,0,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });

  /* ---------- 한 번 만들고 다시 쓰는 화면 ---------- */
  let R = null, S = null, cam, W = 0, H = 0, dpr = 2, raf = 0, last = 0, slowT = 0, slowN = 0, env = null, G = null, tex = {};
  function boot() {
    if (R) return; R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); R.outputColorSpace = T.SRGBColorSpace; R.domElement.className = 'dv-cv'; cam = new T.PerspectiveCamera(70, 1, .1, 420);
    R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); const f = G?.on; stop(); f?.('lost'); });
    // 차에 비치는 하늘
    const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(20, 24, 12), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; void main(){ float y = normalize(p).y; gl_FragColor = vec4(mix(vec3(.35,.33,.4), mix(vec3(1.), vec3(.55,.75,1.), smoothstep(.1,.7,y)), smoothstep(-.12,.06,y)), 1.); }' })));
    for (const [x, z] of [[-9, 4], [9, 4], [0, -9]]) { const b = new T.Mesh(new T.BoxGeometry(5, .4, 5), new T.MeshBasicMaterial({ color: new T.Color(5, 5, 5) })); b.position.set(x, 11, z); s.add(b); }
    try { const pm = new T.PMREMGenerator(R); env = pm.fromScene(s, .03).texture; pm.dispose(); } catch {}
    tex.soft = soft();
  }
  function size() { const h = G?.host; if (!h) return; W = h.clientWidth; H = h.clientHeight; R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; cam.userData.fov = clamp(2 * Math.atan(Math.tan(21 * PI / 180) / cam.aspect) * 180 / PI, 48, 78); cam.fov = cam.userData.fov; cam.updateProjectionMatrix(); }
  addEventListener('resize', () => G && size());

  const mats = {}, geos = {};
  function world(name) {
    const t = THEME[name], s = new T.Scene(), c = x => new T.Color(x); s.fog = new T.Fog(t.sky[2], 60, 178); s.environment = null;
    const sky = new T.Mesh(new T.SphereGeometry(300, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: c(t.sky[0]) }, b: { value: c(t.sky[1]) }, d: { value: c(t.sky[2]) }, sun: { value: new V3(t.sun[1] - .2, t.sun[2], -1).normalize() }, sc: { value: c(t.sun[0]) } }, vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 p; uniform vec3 a, b, d, sun, sc; void main(){ vec3 n = normalize(p); float y = n.y; vec3 k = mix(d, b, smoothstep(-.02, .22, y)); k = mix(k, a, smoothstep(.18, .75, y)); float q = max(0., dot(n, sun)); k = mix(k, sc, smoothstep(.9925, .9945, q)); k += sc * (pow(q, 60.) * .35 + pow(q, 8.) * .1); gl_FragColor = vec4(k, 1.); \n#include <colorspace_fragment>\n }` })); s.add(sky);
    if (name === 'space') { const n = 700, p = new Float32Array(n * 3), k = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = rnd(-1.4, 1.4), e = rnd(.02, 1.2); p.set([Math.sin(a) * Math.cos(e) * 280, Math.sin(e) * 280, -Math.cos(a) * Math.cos(e) * 280], i * 3); c(pick(['#ffffff', '#ffe9a8', '#a8e8ff', '#ffc0f0'])).toArray(k, i * 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(k, 3)); s.add(new T.Points(g, new T.PointsMaterial({ size: 3.2, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false }))); }
    const [di, dc, hi, hs, hg] = t.light, sun = new T.DirectionalLight(dc, di); sun.position.set(6, 12, 9); s.add(sun, new T.HemisphereLight(hs, hg, hi));
    // 먼 언덕
    const far = new T.Group(); for (let i = 0; i < 11; i++) { const m = new T.Mesh(new T.SphereGeometry(1, 28, 14), new T.MeshBasicMaterial({ color: c(t.hill[i % 2]).lerp(c(t.sky[2]), .3), fog: false })); m.position.set(-150 + i * 30 + rnd(-8, 8), -30, -205 + (i % 2) * 14); m.scale.set(rnd(26, 40), rnd(24, 40), 20); far.add(m); } s.add(far);
    const lay = (w, map, rep, y) => { const g = new T.PlaneGeometry(w, 240, 24, 90).rotateX(-PI / 2), m = new T.Mesh(g, bendy(name === 'space' && w < 20 ? new T.MeshBasicMaterial({ map }) : new T.MeshLambertMaterial({ map }))); map.repeat.set(...rep); m.position.set(0, y, -105); m.frustumCulled = false; s.add(m); return m; };
    const gr = land(t.ground), rd = canvas(512, 512, ROAD[t.road]); lay(190, gr, [16, 20], -.06); lay(9.4, rd, [1, 20], 0); // 12 칸마다 되풀이
    const kinds = [...t.side.map(x => x[0]), ...t.air, ...t.solid, 'star', 'big', 'boost', 'ramp', 'magnet', 'gate'], pool = {};
    const base = bendy(new T.MeshLambertMaterial({ vertexColors: true })), glow = bendy(new T.MeshStandardMaterial({ vertexColors: true, roughness: .25, metalness: .15, envMap: env, envMapIntensity: .8, emissive: '#ffffff', emissiveIntensity: .0 }));
    // 스스로 빛나는 것: 제 색으로 조금 더 밝힌다
    const inner = glow.onBeforeCompile; glow.onBeforeCompile = z => { inner(z); z.fragmentShader = z.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * .42;'); }; glow.customProgramCacheKey = () => 'glow';
    for (const k of new Set(kinds)) { const m = new T.InstancedMesh(paint(PROP[k]()), GLOW.has(k) ? glow : base, k === 'star' ? 90 : 36); m.frustumCulled = false; m.count = 0; if (k === 'big') m.instanceColor = null; s.add(m); pool[k] = m; }
    const sh = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), bendy(new T.MeshBasicMaterial({ map: tex.soft, transparent: true, depthWrite: false, opacity: name === 'space' ? .8 : .6 })), 200); sh.frustumCulled = false; sh.count = 0; sh.renderOrder = 1; s.add(sh);
    // 반짝이 가루
    const N = 260, pg = new T.BufferGeometry(), pa = { p: new Float32Array(N * 3), c: new Float32Array(N * 3), s: new Float32Array(N) }; pg.setAttribute('position', new T.BufferAttribute(pa.p, 3)); pg.setAttribute('color', new T.BufferAttribute(pa.c, 3)); pg.setAttribute('sz', new T.BufferAttribute(pa.s, 1));
    const pts = new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 } }, vertexShader: 'attribute float sz; attribute vec3 color; varying vec3 c; uniform float k; void main(){ c = color; vec4 m = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * m; gl_PointSize = sz * k / max(1., -m.z); }',
      fragmentShader: 'varying vec3 c; void main(){ vec2 q = gl_PointCoord - .5; float r = length(q), a = mod(atan(q.x, -q.y) + .6283, 1.2566) - .6283, e = .46 * .36 / (.36 * cos(a) + abs(sin(a)) * 1.02); float al = smoothstep(e + .03, e - .03, r); if (al < .02) discard; gl_FragColor = vec4(mix(vec3(1.), c, smoothstep(0., .22, r)), al); \n#include <colorspace_fragment>\n }' })); pts.frustumCulled = false; s.add(pts);
    return { t, name, s, sky, far, gr, rd, pool, sh, pts, pa, N, dust: [] };
  }

  /* ---------- 길 위에 놓기 ---------- */
  const put = (k, x, y, z, o = {}) => { const a = { k, x, y, z, s: 1, r: 0, ...o }; G.things.push(a); return a; };
  const star = (x, z, y = .95) => { G.total++; put('star', x, y, z, { hit: 1, r: z * .08, spin: 2.6, sh: .5 }); };
  function chunk(z) {
    const n = G.no++, t = G.t, solid = G.w.t.solid, side = pick([-1, 1]), bar = (x, zz, k = pick(solid)) => put(k, x, 0, zz, { bump: 1, sh: .85, r: rnd(-.3, .3) });
    if (n % 7 === 3) { // 점프대: 하늘의 별을 모은다
      const x = side * rnd(0, 1.3); put('ramp', x, 0, z - 14, { ramp: 1, sh: 1.8 }); for (let i = 0; i < 4; i++) star(x, z - i * 2.6); for (let i = 0; i < 6; i++) star(x, z - 21 - i * 2.9, 1.6 + Math.sin((i + 1) / 7 * PI) * 2.3); bar(-side * 2.4, z - 26); bar(x, z - 28); G.total += 5; put('big', x, 4.4, z - 30, { hit: 5, spin: 1.6 }); return z - 52;
    }
    if (n % 7 === 5) { const x = side * rnd(.4, 1.8); put('boost', x, 0, z - 6, { boost: 1 }); for (let i = 0; i < 14; i++) star(x + Math.sin(i * .5) * 1.6 * (i / 14), z - 12 - i * 3); return z - 58; }
    if (n % 9 === 8) { put('magnet', side * 1.4, 1, z - 4, { mag: 1, spin: 2, sh: .6 }); for (let i = 0; i < 15; i++) star([-2.2, 0, 2.2][i % 3], z - 14 - i * 2); return z - 48; }
    const kind = pick(['line', 'wave', 'zig', 'two', 'arc']), m = 10; let L = 34;
    if (kind === 'line') { const x = pick([-2.2, 0, 2.2]); for (let i = 0; i < m; i++) star(x, z - i * 2.7); bar(x > 0 ? -1.6 : x < 0 ? 1.6 : 2.4, z - 12); if (t > 25) bar(x > 0 ? -2.4 : x < 0 ? 0.6 : -2.4, z - 24); }
    if (kind === 'wave') { for (let i = 0; i < 13; i++) star(Math.sin(i * .48) * 2.2 * side, z - i * 2.6); bar(-2.4 * side, z - 8.5); bar(2.4 * side, z - 25); L = 40; }
    if (kind === 'zig') { for (let i = 0; i < 4; i++) star(-2 * side, z - i * 2.4); for (let i = 0; i < 4; i++) star(2 * side, z - 16 - i * 2.4); bar(-2 * side, z - 17); if (t > 40) bar(0, z - 24); L = 32; }
    if (kind === 'two') { for (let i = 0; i < 6; i++) { star(-1.9, z - i * 2.8); star(1.9, z - i * 2.8); } bar(0, z - 8); G.total += 5; put('big', 0, 1.3, z - 22, { hit: 5, spin: 1.6, sh: .8 }); L = 34; }
    if (kind === 'arc') { for (let i = 0; i < 11; i++) star((2.4 - Math.abs(i - 5) * .55) * side, z - i * 2.4); bar(-1.2 * side, z - 12); bar(0.1, z - 12); L = 36; }
    return z - L;
  }
  function decor(z) {
    const t = G.w.t, tot = t.side.reduce((a, b) => a + b[1], 0); for (const s of [-1, 1]) { let r = Math.random() * tot, k = t.side[0][0]; for (const [n, w] of t.side) if ((r -= w) <= 0) { k = n; break; } const big = k === 'house' || k === 'mill', low = 'flower gum bush rock'.includes(k); put(k, s * (low ? rnd(6, 9.5) : big ? rnd(10, 15) : rnd(7.2, 13)), 0, z + rnd(-2, 2), { s: rnd(.85, 1.25), r: k === 'cane' ? (s > 0 ? PI : 0) : big ? -s * .7 : rnd(-.5, .5), sh: big ? 2.6 : 1.3 });
      if (Math.random() < .6) put(pick(t.side.filter(x => !'house mill donut ufo'.includes(x[0])))[0], s * rnd(14, 34), 0, z + rnd(-3, 3), { s: rnd(1, 1.7), r: rnd(-.6, .6), sh: 1.3 }); }
    if (G.dn++ % 5 === 0) put(pick(t.air), pick([-1, 1]) * rnd(12, 40), rnd(13, 24), z - 6, { s: rnd(.8, 1.4), air: 1, r: rnd(-.3, .3) });
  }
  function dust(x, y, z, n, cols, pow = 5, up = 3) { const w = G.w; for (let i = 0; i < n; i++) { if (w.dust.length >= w.N) w.dust.shift(); const a = rnd(0, 6.28), v = rnd(.3, 1) * pow; w.dust.push({ x, y, z, vx: Math.cos(a) * v, vy: rnd(.2, 1) * up + 1, vz: Math.sin(a) * v * .6, t: 0, l: rnd(.4, .9), s: rnd(.35, .8), c: new T.Color(pick(cols)) }); } }

  /* ---------- 달리기 ---------- */
  const GOLD = ['#ffd21e', '#fff3a8', '#ffb01e'], PARTY = ['#ff4f7f', '#ffd21e', '#4fd0ff', '#6fe08a', '#b07cff'];
  function tick(dt) {
    const g = G, c = g.car, run = g.mode === 'run'; g.clock += dt; let want = 0;
    if (g.mode === 'ready') { g.cd -= dt; const n = Math.ceil(g.cd); if (n !== g.cn) { g.cn = n; g.on(n > 0 ? 'count' : 'go', n); } if (g.cd <= 0) { g.mode = 'run'; dust(g.x, .4, 2, 24, PARTY); } }
    if (run) { g.t += dt; want = (19 + 6 * Math.min(1, g.t / DUR)) * (g.boost > 0 ? 1.65 : 1) * (g.slow > 0 ? .4 : 1); for (const k of ['boost', 'slow', 'safe', 'magnet']) if (g[k] > 0) g[k] -= dt; }
    if (g.mode === 'end') { g.endT += dt; want = Math.max(0, 16 - g.endT * 7); if (Math.random() < dt * 9) dust(rnd(-4, 4), rnd(3, 7), rnd(-12, -4), 16, PARTY, 6, 4); if (g.endT > 3.4 && !g.told) { g.told = 1; g.on('end', { got: g.got, total: g.total }); } }
    g.v += (want - g.v) * Math.min(1, dt * (g.boost > 0 ? 5 : 3)); const d = g.v * dt; g.dist += d;
    // 손가락이 있는 쪽으로 부드럽게 간다
    if (g.auto && run) { let b = null; for (const a of g.things) if ((a.hit || a.boost || a.ramp || a.mag) && a.z < -2 && a.z > -18 && (!b || a.z > b.z)) b = a; if (b) g.tx = b.x; for (const a of g.things) if (a.bump && a.z < -1 && a.z > -9 && Math.abs(a.x - g.tx) < 1.5) g.tx = a.x + (a.x > 0 ? -1.9 : 1.9); }
    if (g.key) g.tx = clamp(g.tx + g.key * dt * 8, -EDGE, EDGE); if (g.mode === 'show') g.tx = 0;
    const ox = g.x; g.x += clamp((g.tx - g.x) * Math.min(1, dt * 9), -13 * dt, 13 * dt); const lv = dt ? (g.x - ox) / dt : 0; g.lean += (lv - g.lean) * Math.min(1, dt * 10);
    if (g.air) { g.vy -= 17 * dt; g.y += g.vy * dt; if (g.y <= 0) { g.y = 0; g.air = false; g.squash = .25; dust(g.x, .2, 1, 14, ['#ffffff', '#ffe9b0'], 4, 1.5); g.on('land'); } }
    if (g.squash > 0) g.squash -= dt; if (g.spinT > 0) g.spinT = Math.max(0, g.spinT - dt);
    bend.value.x += (Math.sin(g.dist * .0042) * .0017 + Math.sin(g.dist * .0017) * .0009 - bend.value.x) * Math.min(1, dt * 2); bend.value.y = .0019;
    g.w.gr.offset.y += d / 12; g.w.rd.offset.y += d / 12;
    if (g.mode !== 'show') { g.front += d; g.dz += d; while (g.dz > FAR) { decor(g.dz); g.dz -= 7; } while (g.front > FAR && g.t < DUR - 8 && run) g.front = chunk(g.front); if (g.t >= DUR - 8 && !g.gate) g.gate = put('gate', 0, 0, Math.min(g.front - 14, -150)); }
    for (const a of g.things) {
      const oz = a.z; a.z += d; if (a.air) a.x += dt * .4; if (a.spin) a.r += a.spin * dt; if (!run || a.done) { if (a.k !== 'gate') continue; }
      const dx = a.x - g.x, near = a.z > -1.6 && oz < 1.6;
      if (a.hit) { const pull = g.magnet > 0 ? 9 : g.boost > 0 ? 4.5 : 1.9; if (a.z > (g.magnet > 0 ? -16 : -5) && Math.abs(dx) < pull && (g.magnet > 0 || Math.abs(a.y - g.y - .9) < 2)) { const f = Math.min(1, dt * (g.magnet > 0 ? 9 : 11)); a.x -= dx * f; a.y += (g.y + .9 - a.y) * f; } if (near && Math.abs(a.x - g.x) < 1.35 && Math.abs(a.y - g.y - .9) < 1.5) { a.done = a.gone = 1; g.got += a.hit; g.combo++; dust(a.x, a.y, 0, a.hit > 1 ? 26 : 7, a.hit > 1 ? PARTY : GOLD, a.hit > 1 ? 7 : 4); g.on('star', { n: g.got, add: a.hit, combo: g.combo }); } else if (a.z > 3) { a.done = 1; g.combo = 0; } }
      else if (near && a.bump && !(g.safe > 0) && Math.abs(dx) < 1.35 && g.y < 1.1) { a.done = 1; a.fly = { x: (dx || .4) * 6, y: 9, z: -g.v * 1.2 }; if (g.boost > 0) { dust(a.x, 1, 0, 16, PARTY, 6); g.on('smash'); } else { g.slow = 1.2; g.safe = 2.2; g.spinT = .8; g.combo = 0; dust(g.x, .8, -1.5, 18, ['#ffffff', '#ffe9b0', '#ffc4a0'], 5); g.on('bump'); } }
      else if (near && a.boost && Math.abs(dx) < 1.9 && g.y < .6) { a.done = 1; g.boost = 2.8; g.on('boost'); }
      else if (a.ramp && a.z > -.4 && oz < 2.4 && Math.abs(dx) < 1.9 && !g.air) { a.done = 1; g.air = true; g.vy = 10.4; g.y = .7; g.on('jump'); }
      else if (near && a.mag && Math.abs(dx) < 1.6) { a.done = a.gone = 1; g.magnet = 6; dust(a.x, 1, 0, 20, ['#ff3b4e', '#ffffff']); g.on('magnet'); }
      else if (a.k === 'gate' && a.z > 0 && !a.done && run) { a.done = 1; g.mode = 'end'; g.endT = 0; dust(0, 5, -3, 90, PARTY, 9, 6); g.on('finish'); }
    }
    for (const a of g.things) if (a.fly) { a.x += a.fly.x * dt; a.y += a.fly.y * dt; a.z += (a.fly.z - 0) * dt * .5; a.fly.y -= 22 * dt; a.r += 9 * dt; a.tilt = (a.tilt || 0) + 8 * dt; if (a.y < -3) a.gone = 1; }
    g.things = g.things.filter(a => !a.gone && a.z < 14);
    // 자동차 움직임
    const q = g.spinT > 0 ? (1 - g.spinT / .8) : 0, spin = q ? (1 - (1 - q) ** 2) * PI * 2 : 0; c.g.position.set(g.x, g.y + (g.v > 2 && !g.air ? Math.abs(Math.sin(g.dist * .9)) * .025 : 0), 0); c.g.rotation.y = (g.mode === 'show' ? g.clock * .7 + PI * .18 : -clamp(g.lean * .035, -.42, .42) + spin); c.body.rotation.z = clamp(g.lean * .016, -.16, .16); c.body.rotation.x = g.air ? clamp(g.vy * .028, -.24, .28) : g.boost > 0 ? .05 : 0; c.g.scale.y = 1 - Math.max(0, g.squash) * .7; c.g.visible = !(g.safe > 0 && g.slow <= 0 && Math.sin(g.clock * 34) > .3);
    c.wheels.forEach(w => { w.s.rotation.x -= d / w.r; if (w.front) w.p.rotation.y = -clamp(g.lean * .05, -.5, .5); });
    c.fl.forEach((f, i) => { const on = g.boost > 0 ? 1.5 : g.w.name === 'space' && g.v > 3 ? .62 : 0; f.visible = on > 0; f.scale.set(on, on, on * rnd(.8, 1.25)); }); if (g.boost > 0 && Math.random() < dt * 50) dust(g.x + rnd(-.6, .6), g.y + .5, 2.4, 2, PARTY, 1.5, 1.5);
    const P = g.w.dust; for (const p of P) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + d * .35; p.vy -= 9 * dt; } g.w.dust = P.filter(p => p.t < p.l);
    // 카메라
    if (g.mode === 'show') { cam.position.set(0, 2.5, 7.4); cam.lookAt(0, .95, 0); } else {
      const e = g.mode === 'end' ? Math.min(1, g.endT / 2.4) : 0, sm = e * e * (3 - 2 * e), a = sm * 2.5, r = 7.7 - sm * 1.2; g.cy += (g.y * .55 - g.cy) * Math.min(1, dt * 6); const shake = !calm && g.spinT > .45 ? .12 : 0;
      cam.position.set(g.x * (.55 + sm * .45) + Math.sin(a) * r + rnd(-shake, shake), 4.25 - sm * 1.7 + g.cy + rnd(-shake, shake), Math.cos(a) * r); cam.lookAt(g.x * (.72 + sm * .28), 1.15 + g.cy * .9, -7 * (1 - sm)); }
    const fv = cam.userData.fov + (g.boost > 0 && !calm ? 9 : 0); if (Math.abs(cam.fov - fv) > .05) { cam.fov += (fv - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); }
    g.w.sky.position.copy(cam.position); g.w.far.position.x = cam.position.x - bend.value.x * 14000; g.w.far.rotation.y = 0;
  }
  const UP = new V3(0, 1, 0), P3 = new V3(), S3 = new V3(), CO = new T.Color();
  function draw() {
    const g = G, w = g.w; for (const k in w.pool) w.pool[k].count = 0; let ns = 0; const shade = (x, z, s) => { if (ns < 200) { M4.makeScale(s, 1, s).setPosition(x, .035, z); w.sh.setMatrixAt(ns++, M4); } };
    shade(g.x, .1, Math.max(.6, 1.75 - g.y * .2)); if (g.y < .6) { shade(g.x, -1, 1.3); shade(g.x, 1.1, 1.35); }
    for (const a of g.things) { const m = w.pool[a.k]; if (!m || m.count >= m.instanceMatrix.count) continue; const bob = a.hit || a.mag ? Math.sin(g.clock * 3 + a.r) * .09 : a.air ? Math.sin(g.clock + a.x) * .3 : 0; E.set(a.tilt || 0, a.r, 0); Q.setFromEuler(E); M4.compose(P3.set(a.x, a.y + bob, a.z), Q, S3.setScalar(a.s)); m.setMatrixAt(m.count++, M4); if (a.sh && !a.fly && a.z > -90) shade(a.x, a.z, a.sh * a.s * (a.hit ? Math.max(.5, 1 - a.y * .12) : 1)); }
    for (const k in w.pool) w.pool[k].instanceMatrix.needsUpdate = true; w.sh.count = ns; w.sh.instanceMatrix.needsUpdate = true;
    if (w.pool.big.count) { const i = w.pool.big; for (let n = 0; n < i.count; n++) i.setColorAt(n, CO.setHSL((g.clock * .35 + n * .2) % 1, 1, .62)); i.instanceColor.needsUpdate = true; }
    w.pa.s.fill(0); w.dust.forEach((p, i) => { w.pa.p.set([p.x, p.y, p.z], i * 3); p.c.toArray(w.pa.c, i * 3); w.pa.s[i] = p.s * (1 - p.t / p.l); }); for (const k of ['position', 'color', 'sz']) w.pts.geometry.attributes[k].needsUpdate = true; w.pts.material.uniforms.k.value = H * dpr * .9;
    R.render(w.s, cam);
  }
  function loop(n) {
    if (!G) return; if (!R.domElement.isConnected) return stop(); raf = requestAnimationFrame(loop); const ms = n - last; last = n; if (G.paused || ms <= 0) return;
    // 느린 휴대폰이면 화면을 조금 덜 촘촘하게 그린다
    if (ms < 250) { slowT += ms; if (++slowN === 45) { if (slowT / 45 > 23 && dpr > 1) { dpr = Math.max(1, dpr - .35); size(); } slowT = slowN = 0; } }
    let dt = Math.min(.1, ms / 1000); while (dt > 0 && G) { tick(Math.min(dt, .02)); dt -= .02; } if (G) draw();
  }
  function open(o, mode) {
    boot(); stop(); if (R.getContext().isContextLost()) throw new Error('3D'); dpr = Math.min(2, window.devicePixelRatio || 1, dpr); const w = world(o.theme);
    G = { host: o.host, on: o.on || (() => {}), auto: o.auto, w, mode, things: [], t: 0, clock: 0, cd: 3, cn: 0, x: 0, tx: 0, y: 0, vy: 0, air: false, v: mode === 'show' ? 0 : 5, dist: 0, lean: 0, boost: 0, slow: 0, safe: 0, magnet: 0, squash: 0, spinT: 0, got: 0, total: 0, combo: 0, no: 0, dn: 0, front: -45, dz: 6, cy: 0, key: 0, paused: false };
    G.car = car(o.car); G.car.g.traverse(m => { if (m.isMesh && m.material.isMeshStandardMaterial) m.material.envMap = env; }); w.s.add(G.car.g); o.host.prepend(R.domElement); size();
    if (mode === 'show') for (let z = 4; z > FAR; z -= 7) decor(z); last = performance.now(); slowT = slowN = 0; raf = requestAnimationFrame(loop);
    if (mode !== 'show') { const e = R.domElement, aim = v => { const r = e.getBoundingClientRect(); if (G) G.tx = clamp(((v.clientX - r.left) / r.width * 2 - 1) * 4.1, -EDGE, EDGE); }; e.onpointerdown = v => { e.setPointerCapture?.(v.pointerId); aim(v); G?.on('touch'); }; e.onpointermove = v => { if (v.buttons || v.pointerType === 'touch') aim(v); }; }
  }
  addEventListener('keydown', e => { if (G) G.key = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : G.key; }); addEventListener('keyup', () => { if (G) G.key = 0; });
  function stop() { cancelAnimationFrame(raf); if (!G) return; const s = G.w.s; G = null; const seen = new Set(); s.traverse(o => { o.geometry?.dispose(); o.dispose?.(); for (const m of [o.material].flat()) if (m && !seen.has(m)) { seen.add(m); if (m.map && m.map !== tex.soft) m.map.dispose(); m.dispose(); } }); R.domElement.remove(); }
  window.Drive3D = { THEME, DUR, start: o => open(o, 'ready'), show: o => open(o, 'show'), stop, pause: v => { if (G) { G.paused = v; last = performance.now(); } }, get state() { return G; }, cheer: (ok, much) => { const g = G; if (!g) return; if (ok) { g.air = true; g.vy = much ? 8 : 5.5; g.y = .05; dust(0, 1.2, 1, much ? 80 : 26, PARTY, 6, 6); } else g.squash = .35; }, step: (s, quiet) => { for (; s > 0 && G; s -= .02) tick(.02); if (G && !quiet) draw(); } };
})();
