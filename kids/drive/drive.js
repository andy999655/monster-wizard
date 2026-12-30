// 별 모으기 드라이브 (둘째 앱): 오늘의 학습 → 듣고 고르는 시험 → 합격하면 3D 달리기 한 판. 떨어지면 틀린 것을 복습해야 다시 시험을 본다. 3D 는 drive3d.js 가 그린다
// 기록은 S.drive = { stars 모은 별, key 열쇠, n 달린 판, best 최고, road 고른 길, rev 복습할 문제 } 와 days[날짜].drv = { t 시험, p 합격, g 게임 }, days[날짜].lq = 오늘 전투에서 맞힌 문제 수
(() => {
  const C = window.C, G = () => window.MW, $ = (s, e = document) => e.querySelector(s);
  // 기준은 여기만 고치면 된다 (2026-12-30 사용자가 고름: 숫자·한글·알파벳 5문제씩, 시험 10문제 중 8개). from 의 첫째가 단추를 누르면 시작하는 놀이다
  const LEARN = [{ name: '숫자', n: 5, from: ['num'] }, { name: '한글', n: 5, from: ['ga', 'hg'] }, { name: '알파벳', n: 5, from: ['abc'] }], TEST = { abc: 3, num: 4, ga: 3 }, PASS = 8, LEN = TEST.abc + TEST.num + TEST.ga;
  // 길과 차. need 는 열리는 데 필요한 별
  const ROADS = [{ theme: 'toy', car: 'racer', name: '장난감 마을', em: '🏎️', need: 0 }, { theme: 'candy', car: 'cupcake', name: '사탕 나라', em: '🧁', need: 1000 }, { theme: 'space', car: 'rocket', name: '무지개 우주길', em: '🚀', need: 3000 }];
  const st = () => Object.assign(G().S.drive ||= {}, { stars: 0, key: 0, n: 0, best: 0, road: 0, ...G().S.drive }), open = i => st().stars >= ROADS[i].need, day = () => G().today().drv ||= { t: 0, p: 0, g: 0 };
  const did = l => Math.min(l.n, l.from.reduce((a, k) => a + (G().today().lq?.[k] || 0), 0)), sum = () => LEARN.reduce((a, l) => a + did(l), 0), ALL = LEARN.reduce((a, l) => a + l.n, 0);
  const stage = () => st().key ? 'run' : sum() < ALL ? 'learn' : st().rev?.length ? 'review' : 'exam';
  let X = null, run = null, at = 0, tick = 0, job = 0, hum = null, told = {}; // told: 안내말은 앱을 켜고 처음 한 번만

  /* ---------- 소리 ---------- */
  const buf = {}; let src = null, lastSay = 0;
  const load = k => buf[k] ||= fetch(`drive/voice/${k}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => G().ac.decodeAudioData(b)).catch(() => { delete buf[k]; });
  const hush = () => { try { src?.stop(); } catch {} src = null; };
  async function say(k, gap = 0) {
    const ac = G().ac; if (!ac || !G().D.snd || gap && Date.now() - lastSay < gap) return; lastSay = Date.now(); const me = job, b = await load(k); if (!b || me !== job) return;
    hush(); src = ac.createBufferSource(); src.buffer = b; src.connect(ac.destination); src.start();
  }
  const once = k => { if (!told[k]) { told[k] = 1; say(k); return true; } };
  const TUNE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  function engine() {
    const ac = G().ac; if (!ac || !G().D.snd) return; const o = ac.createOscillator(), p = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; p.type = 'triangle'; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0; o.connect(f); p.connect(f); f.connect(g).connect(ac.destination); o.start(); p.start();
    hum = { set: v => { const t = ac.currentTime; o.frequency.setTargetAtTime(48 + v * 2.6, t, .08); p.frequency.setTargetAtTime(24 + v * 1.3, t, .08); g.gain.setTargetAtTime(v < 0 ? 0 : .045, t, .08); }, off: () => { try { o.stop(); p.stop(); } catch {} } };
  }

  /* ---------- 3D 준비 ---------- */
  let lib = null; const js = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { s.remove(); no(); }; document.head.append(s); });
  const three = () => lib ||= (window.THREE ? Promise.resolve() : js('drive/three.js')).then(() => js('drive/drive3d.js')).catch(e => { lib = null; throw e; });
  function stop() { job++; clearInterval(tick); tick = 0; hum?.off(); hum = null; hush(); window.Clip?.stop(); window.NUM?.hush(); X = run = null; window.Drive3D?.stop(); }
  const no3d = () => G().modal('<h2>자동차를 꺼내지 못했어요</h2><p>이 휴대폰에서 3D 화면이 열리지 않았어요. 앱을 껐다가 다시 켜 주세요.</p><button class="main" data-m="x">알겠어요</button>');

  /* ---------- 차고 ---------- */
  async function lobby(i) {
    stop(); const me = job, s = st(); at = Number.isInteger(i) ? i : open(s.road) ? s.road : 0; const r = ROADS[at], ok = open(at), nx = ROADS.length > 1; G().music('calm');
    G().show('drive', `<div class="dv-h ${ok ? '' : 'lock'}" id="dh"><p class="dv-w">자동차를 꺼내고 있어요</p></div><div class="dv-top"><button data-a="home" aria-label="처음으로">←</button><b class="dv-t">${r.name}</b><span class="dv-n">⭐ ${s.stars}</span></div>
      ${nx ? `<button class="dv-ar l" data-dv="go" data-i="${(at + ROADS.length - 1) % ROADS.length}" aria-label="앞 자동차">◀</button><button class="dv-ar r" data-dv="go" data-i="${(at + 1) % ROADS.length}" aria-label="다음 자동차">▶</button>` : ''}
      <div class="dv-b">${ok ? { run: () => '<p class="dv-m">🔑 열쇠가 있어요!</p><button class="main" data-dv="run">출발하기</button>', review: () => `<p class="dv-m">틀린 문제를 복습하면 다시 시험을 봐요</p><button class="main" data-dv="review">복습하기 ${s.rev.length}문제</button>`, exam: () => `<p class="dv-m">✓ 오늘 공부 끝!<br>${LEN}문제 중 ${PASS}개를 맞히면 탈 수 있어요</p><button class="main" data-dv="exam">시험 보기</button>`,
        learn: () => `<p class="dv-m">오늘 공부를 하면 시험을 볼 수 있어요</p><div class="dv-l">${LEARN.map(l => { const n = did(l); return `<button class="s-${l.from[0]} ${n >= l.n ? 'fin' : ''}" data-a="start" data-s="${l.from[0]}">${l.name}<small>${n >= l.n ? '✓ 끝!' : `${n}/${l.n}`}</small><span class="track"><i style="width:${n / l.n * 100}%"></i></span></button>`; }).join('')}</div>` }[stage()]() : `<p class="dv-m">🔒 별 ${r.need}개를 모으면 열려요</p><span class="track"><i style="width:${s.stars / r.need * 100}%"></i></span><p class="dv-m">${r.need - s.stars}개 남았어요</p>`}</div>`, 'drv');
    try { await three(); if (me !== job) return; Drive3D.show({ host: $('#dh'), theme: r.theme, car: r.car, on: k => k === 'lost' && lobby(at) }); $('.dv-w')?.remove(); if (ok && 'learn exam'.includes(stage())) once(stage() === 'exam' ? 'ready' : 'learn'); if (ok && s.road !== at) { s.road = at; G().save(); } } catch (e) { if (me !== job) return; console.warn(e); G().home(); no3d(); }
  }

  /* ---------- 시험 ---------- */
  // 배운 글자에서만 낸다. 배운 것이 문제 수보다 적을 때만 앞에서부터 채운다
  function listenQ(sub, used) {
    const S = G().S, w = k => S.words[C.lsId(sub, k)], ks = C.LS[sub].keys(k => w(k)?.box || 0), old = ks.filter(k => w(k)?.n), pool = [...old, ...ks.filter(k => !w(k)?.n && [...k].length === 1).slice(0, Math.max(0, TEST[sub] - old.length))].filter(k => !used.has(k)), k = C.oldest(S, 'drv-' + sub, pool); used.add(k);
    return C.lsQ(sub, k, w(k)?.box || 0, false, !w(k)?.n);
  }
  const numQ = () => ({ ...C.freshQ(G().S, 'drv-num', () => NUM.find(G().S.topic.numfind?.lv || 1)) });
  const exam = () => quiz(false), review = () => quiz(true);
  async function quiz(rev) {
    const M = G(), want = stage(); if (want === 'run') return go(); if (want !== (rev ? 'review' : 'exam')) return lobby(at);
    if (!M.D.snd) return M.modal('<h2>소리를 켜고 할까요?</h2><p>잘 듣고 고르는 시험이에요.</p><button class="main" data-m="y">🔊 소리 켜고 시작</button><button class="ghost" data-m="n">나중에 하기</button>', { y: () => { M.D.snd = M.D.mus = true; M.save(); setTimeout(() => quiz(rev)); } });
    stop(); const me = job, r = ROADS[at], [a, b] = C.shuffle(['abc', 'ga']); M.music('');
    M.show('dexam', `<div class="row"><button class="ghost" data-dv="quit" aria-label="그만하기">✕</button><div class="lamps" id="lp">${'<i></i>'.repeat(rev ? st().rev.length : LEN)}</div></div><div class="stage dx" id="dh"></div><div class="q" id="q" aria-live="polite"><small>${rev ? '틀린 문제를 다시 풀어요' : '잘 듣고 골라요'}</small></div><div class="ans three bigo" id="ans"></div>`, 'bt b-abc dxs');
    try { await three(); if (me !== job) return; Drive3D.show({ host: $('#dh'), theme: r.theme, car: r.car, on: () => {} }); } catch { if (me === job) { M.home(); no3d(); } return; }
    const list = rev ? st().rev.slice() : null, first = once(rev ? 'rev' : 'intro'); await Promise.all([NUM.load(), Clip.load(rev ? list.find(q => q.clip)?.sub || a : a), new Promise(ok => setTimeout(ok, first ? (rev ? 2600 : 7200) : 900))]); if (me !== job) return;
    const rep = k => Array(TEST[k]).fill(k); X = { rev, list, subs: rev ? [] : [...rep(a), ...rep('num'), ...rep(b)], next: b, n: 0, ok: 0, used: new Set(), miss: [], lock: true }; ask();
  }
  function ask() {
    const q = X.q = X.rev ? { ...X.list[0], opts: C.shuffle(X.list[0].opts), re: true } : X.subs[X.n] === 'num' ? numQ() : listenQ(X.subs[X.n], X.used), s = q.sub, sc = $('.sc'); for (const k of ['abc', 'ga', 'num']) sc.classList.toggle('b-' + k, k === s);
    $('#q').innerHTML = q.q; $('#ans').className = `ans three bigo ${q.word ? 'word' : ''}`; $('#ans').innerHTML = q.opts.map(v => `<button data-dv="ans" data-v="${v}" class="${/^[가-힣]{4,}$/.test(v) ? 'w4' : ''}">${v}</button>`).join('');
    $('#lp').children[X.n].className = 'now'; X.lock = false; X.t0 = Date.now(); hear(); if (!X.rev && X.n === TEST[X.subs[0]]) Clip.load(X.next);
  }
  const hear = () => X.q.clip ? Clip.play(X.q.clip[0], [X.q.clip[1], X.q.clip[1]], .7) : NUM.say(G().ac, X.q.clips);
  function answer(b) {
    if (X.lock) return; X.lock = true; const me = job, { q } = X, ok = b.dataset.v === q.ans, M = G(); M.record(q, ok, Math.min(40, (Date.now() - X.t0) / 1000)); $('#ans').querySelectorAll('button').forEach(x => { if (x.dataset.v === q.ans) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
    $('#lp').children[X.n].className = ok ? 'on' : 'off'; if (X.rev) { const x = X.list.shift(); if (ok) { X.n++; st().rev = X.list.slice(); M.save(); } else { X.list.push(x); } } else { X.n++; if (ok) X.ok++; else X.miss.push(Object.fromEntries(Object.entries(q).filter(([k]) => k !== 're'))); } Drive3D.cheer(ok); ok ? M.sfx.ok() : M.sfx.no();
    if (ok) { if (q.done) $('#q').innerHTML = q.done; q.clip ? Clip.play(q.clip[0], [q.clip[1]]) : NUM.say(M.ac, [q.ans]); setTimeout(() => me === job && next(), 1500); }
    else setTimeout(() => { if (me !== job) return; $('.sc').insertAdjacentHTML('beforeend', `<div class="panel why" role="dialog"><h2>괜찮아요, 이거예요</h2><p>${q.why}</p><button class="main" data-dv="next">알겠어요</button></div>`); q.clip ? Clip.play(q.clip[0], C.LS[q.sub].intro(q.clip[1])) : NUM.say(M.ac, ['ans', q.ans]); }, 700);
  }
  function next() {
    $('.why')?.remove(); if (X.rev ? X.list.length : X.n < LEN) return ask();
    if (X.rev) { X.lock = true; G().sfx.win(); Drive3D.cheer(true, true); $('#q').innerHTML = '<b class="gold">복습 끝!</b><small>이제 다시 시험을 볼 수 있어요</small>'; $('#ans').className = 'ans dx-e'; $('#ans').innerHTML = '<button class="main" data-dv="exam">다시 시험 보기</button><button class="ghost" data-a="home">처음으로</button>'; return; }
    const win = X.ok >= PASS, d = day(), n = X.ok; d.t++; if (win) { d.p++; st().key = 1; } else st().rev = X.miss; G().save(); X.lock = true; Clip.stop(); NUM.hush(); say(win ? 'win' : 'again');
    $('#q').innerHTML = `<b class="${win ? 'gold' : ''}">${win ? '합격!' : '아까워요!'}</b><small>${LEN}문제 중 ${n}개 맞혔어요</small>`; $('#ans').className = 'ans dx-e'; $('#ans').innerHTML = win ? '<button class="main" data-dv="run">🔑 출발하기</button>' : `<button class="main" data-dv="review">틀린 문제 복습하기</button><button class="ghost" data-a="home">나중에 하기</button>`; if (win) { G().sfx.win(); Drive3D.cheer(true, true); }
  }

  /* ---------- 달리기 ---------- */
  async function go() {
    const M = G(), s = st(); if (!s.key) return lobby(at); stop(); const me = job, r = ROADS[at]; M.music('drive');
    M.show('drun', `<div class="dv-h" id="dh"></div><div class="dv-top"><span class="dv-n" id="sn">⭐ <span>0</span></span><span class="dv-p"><i></i><b>${r.em}</b><u>🏁</u></span><button data-dv="pause" aria-label="잠깐 멈추기">⏸</button></div><div class="dv-c" id="dc" aria-live="polite"></div>${s.n < 2 ? '<div class="dv-f" id="df">👆<small>손가락을 좌우로 움직여요</small></div>' : ''}`, 'drv');
    for (const k of ['n3', 'n2', 'n1', 'go', 'boost', 'jump', 'bump', 'magnet', 'end', 'open', 'hint']) load(k);
    try { await three(); if (me !== job) return; Drive3D.start({ host: $('#dh'), theme: r.theme, car: r.car, on }); } catch (e) { if (me !== job) return; console.warn(e); M.home(); return no3d(); }
    run = { used: false, over: false, got: 0 }; engine(); tick = setInterval(beat, 120);
  }
  function beat() { const g = window.Drive3D?.state; if (!g || !run) return; hum?.set(g.paused ? -1 : g.v); const p = Math.min(100, g.t / Drive3D.DUR * 100); $('.dv-p i').style.width = $('.dv-p b').style.left = p + '%'; if (!run.used && g.t > 20) use(); }
  // 20초를 넘게 달리면 열쇠를 쓴 것으로 친다. 그 전에 그만두면 다시 탈 수 있다
  function use() { run.used = true; st().key = 0; day().g++; st().n++; G().save(); }
  const big = (t, c = '') => { const e = $('#dc'); if (e) e.innerHTML = `<b class="${c}">${t}</b>`; };
  function on(k, v) {
    const M = G(), up = $('#sn'); if (!run && k !== 'count') return;
    ({ count: () => { big(v, 'cnt3'); M.beep(440, .18, 'square', 0, .07); say('n' + v); }, go: () => { big('출발!'); M.beep(880, .4, 'square', 0, .07); say('go'); if ($('#df')) setTimeout(() => $('#df') && say('hint'), 900); },
      touch: () => { const f = $('#df'); if (f && Drive3D.state.mode === 'run') f.remove(); }, star: () => { run.got = v.n; $('span', up).textContent = v.n; up.classList.remove('pop'); void up.offsetWidth; up.classList.add('pop'); if (v.add > 1) { M.sfx.win(); big(`+${v.add}`); } else M.beep(523 * 2 ** (TUNE[Math.min(TUNE.length - 1, (v.combo - 1) % 22 >> 1)] / 12), .14, 'triangle', 0, .11); if (v.combo && v.combo % 20 === 0) big(`${v.combo}개 연속!`); },
      bump: () => { M.sfx.no(); navigator.vibrate?.(90); big('어이쿠!'); say('bump', 9000); }, smash: () => { M.beep(120, .25, 'square', 0, .1); navigator.vibrate?.(40); big('펑!'); }, boost: () => { M.sfx.pow(); big('슝!'); say('boost', 9000); }, jump: () => { M.beep(330, .3, 'sine', 0, .14); M.beep(660, .35, 'sine', .12, .12); say('jump', 9000); }, land: () => M.beep(110, .16, 'sine', 0, .16), magnet: () => { M.sfx.ok(); big('별 자석!'); say('magnet', 6000); },
      finish: () => { if (!run.used) use(); M.sfx.win(); big('도착!'); say('end'); bank(v); }, end: () => over(v), lost: () => { if (!run.over) { if (run.used) { st().key = 1; G().save(); } lobby(at); M.toast('화면이 끊겼어요. 다시 출발해요'); } } })[k]?.();
  }
  // 모은 별을 저금통에 넣는다
  function bank() { if (run.over) return; run.over = true; const s = st(), g = Drive3D.state, was = ROADS.map((_, i) => open(i)); run.got = g.got; run.total = g.total; s.stars += g.got; run.best = g.got > s.best && s.best > 0; s.best = Math.max(s.best, g.got); run.fresh = ROADS.findIndex((_, i) => open(i) && !was[i]); G().save(); }
  function over() {
    const { got, total, best, fresh } = run, s = st(), q = got / Math.max(1, total), n = q > .55 ? 3 : q > .3 ? 2 : 1, nx = ROADS.find(r => r.need > s.stars), sc = $('.sc'); clearInterval(tick); hum?.off(); hum = null; $('.dv-top').remove(); $('#dc').remove(); $('#df')?.remove(); if (fresh > 0) { say('open'); G().sfx.pow(); }
    sc.insertAdjacentHTML('beforeend', `<div class="panel dv-e" role="dialog"><div class="dv-3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}" style="animation-delay:${i * .25}s">★</i>`).join('')}</div><p class="dv-g">⭐ ${got}</p>${best ? '<p class="gold"><b>최고 기록!</b></p>' : ''}
      ${fresh > 0 ? `<p class="dv-o">${ROADS[fresh].em} <b>${ROADS[fresh].name}</b> 길이 열렸어요!</p>` : nx ? `<p>${nx.em} ${nx.name}까지 별 ${nx.need - s.stars}개</p><span class="track"><i style="width:${s.stars / nx.need * 100}%"></i></span>` : `<p>모은 별 ${s.stars}개</p>`}
      <button class="main" data-dv="${fresh > 0 ? 'go' : 'exam'}" data-i="${Math.max(0, fresh)}">${fresh > 0 ? '새 자동차 보러 가기' : '시험 보고 또 타기'}</button><button class="ghost" data-a="home">처음으로</button></div>`);
  }
  function pause(v) {
    const g = window.Drive3D?.state; if (!run || run.over || !g || g.paused === v) return; Drive3D.pause(v); hush(); hum?.set(v ? -1 : g.v); $('.dv-s')?.remove(); G().music(v ? '' : 'drive');
    if (v) $('.sc').insertAdjacentHTML('beforeend', `<div class="dv-s"><div class="panel" role="dialog"><h2>잠깐 쉬어요</h2><button class="main" data-dv="resume">▶ 이어서 달리기</button><button class="ghost" data-dv="leave">그만하기</button>${run.used ? '' : '<p class="dim">지금 그만두면 열쇠는 그대로 있어요.</p>'}</div></div>`);
  }
  function leave() { if (run?.used && !run.over) bank(); lobby(at); }
  const quit = () => G().modal('<p>시험을 그만할까요?</p><button class="main" data-m="n">계속하기</button><button class="ghost" data-m="y">그만하기</button>', { y: () => { setTimeout(() => lobby(at)); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  document.addEventListener('click', e => {
    if (G().view === 'dexam' && e.target.closest('[data-num],[data-clip]')) { if (X && !X.lock) hear(); return; }
    const b = e.target.closest('[data-dv]'); if (!b || b.disabled) return; if (b.dataset.dv !== 'ans') G().sfx.tap();
    ({ lobby: () => lobby(), go: () => lobby(+b.dataset.i), exam, review, run: go, ans: () => X && answer(b), next, pause: () => pause(true), resume: () => pause(false), leave, quit })[b.dataset.dv]();
  });
  window.Drive = { stop, lobby, label: () => ({ run: '🔑 출발!', learn: `공부 ${sum()}/${ALL}`, review: '복습하기', exam: '시험 보기' })[stage()],
    // 전투가 끝난 화면에 붙는 단추
    after: sub => !LEARN.some(l => l.from.includes(sub)) ? '' : `<button class="s-drive" data-dv="lobby">🏎️ ${{ run: '자동차 타러 가기', learn: `자동차까지 공부 ${sum()}/${ALL}`, review: '틀린 문제 복습하기', exam: '공부 끝! 자동차 시험 보기' }[stage()]}</button>`, back: v => v === 'dexam' ? (quit(), true) : v === 'drun' && run && !run.over ? (pause(!Drive3D.state?.paused), true) : false,
    report: d => `자동차 공부 ${sum()}/${ALL}, 시험 ${d.drv?.t || 0}번 중 ${d.drv?.p || 0}번 합격, 게임 ${d.drv?.g || 0}판` };
})();
