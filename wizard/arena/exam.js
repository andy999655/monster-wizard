// 큰아이 시험: 오늘의 학습(과목마다 10문제) → 시험(20문제, 90점) → 총쏘기 게임 1판. 숫자는 아래 RULE 만 고치면 된다
// 시험은 그날 전투에서 맞힌 것에서만 낸다. 떨어지면 틀린 문제를 모두 다시 맞혀야 새 시험이 열린다
// 저장은 S.arena 한 칸: tix 남은 판, day 오늘 배운 것, fail 복습할 문제. 없으면 옛 기록이 그대로 열린다
(root => {
  const C = root.C, { MATH, byW, SENT, H, KW, STEP, shuffle } = C, SUBS = ['math', 'eng', 'kor'], SN = { math: '수학', eng: '영어', kor: '한자' };
  const RULE = { learn: 10, ask: { math: 7, eng: 7, kor: 6 }, pass: 90, win: 1 };
  const N = SUBS.reduce((a, k) => a + RULE.ask[k], 0), blank = k => ({ k, n: { math: 0, eng: 0, kor: 0 }, math: [], eng: [], kor: [], sent: [] });
  const data = (S, k) => { const a = S.arena ||= { tix: 0, best: 0, plays: 0, wins: 0, exams: 0, top: 0, fail: [] }; if (a.day?.k !== k) a.day = blank(k); return a; };
  // 전투에서 맞힌 문제를 적는다. 그 과목을 막 채웠으면 true
  function learn(S, k, q, ok) { const d = data(S, k).day, sub = q.sub; if (!ok || !SUBS.includes(sub)) return false; d.n[sub]++; const L = q.topic === 'sent' ? d.sent : d[sub], v = q.topic === 'sent' ? SENT.find(s => q.why.endsWith(s.k) && s.a === q.ans)?.q : sub === 'math' ? q.topic : q.w; if (v && !L.includes(v)) L.push(v); return d.n[sub] === RULE.learn; }
  const ready = d => SUBS.every(k => d.n[k] >= RULE.learn);
  const score = ok => Math.round(ok / N * 100);
  function paper(S, k, can) {
    const d = data(S, k).day, keys = new Set(), out = {}, add = (L, make) => { let q; for (let i = 0; i < 40; i++) { q = make(i); if (!keys.has(C.qkey(q))) break; } keys.add(C.qkey(q)); L.push(q); };
    for (const sub of SUBS) {
      const L = out[sub] = [], n = RULE.ask[sub], src = shuffle(d[sub]);
      if (sub === 'math') { const T = src.length ? src : ['add']; for (let i = 0; i < n; i++) add(L, () => C.freshQ(S, 'math', () => MATH[T[i % T.length]].gen(STEP.topic(S, T[i % T.length])))); continue; }
      if (sub === 'eng') for (const s of shuffle(d.sent).slice(0, 2)) add(L, () => C.sent(SENT.find(x => x.q === s)));
      const lv = STEP.of(S, sub).lv, pool = src.length ? src : sub === 'eng' ? ['cat'] : ['火']; // 배운 낱말이 모자라면 같은 낱말을 다른 방식으로 묻는다
      for (let i = 0; L.length < n; i++) { const w = pool[i % pool.length], box = Math.max(1, S.words[w]?.box || 0); add(L, t => sub === 'eng' ? C.engAt(w, box, Math.min(5, lv + (t > 12 ? 2 : 0)), can) : C.korAt(w, box, Math.min(5, lv + (t > 12 ? 2 : 0)))); }
    }
    const seq = []; while (seq.length < N) for (const sub of SUBS) if (out[sub].length) seq.push(out[sub].pop()); return seq;
  }
  root.EXC = { RULE, N, SUBS, data, learn, ready, score, paper };
  if (typeof document === 'undefined') return;

  const $ = s => document.querySelector(s), G = () => root.MW, my = () => data(G().S, G().dkey()), BG = 'background-image:linear-gradient(#120b2e55,#120b2ecc),url(img/bg2.webp)', pure = q => { const { make, re, ...x } = q; return JSON.parse(JSON.stringify(x)); };
  let X = null;
  // 시험과 복습이 같은 화면을 쓴다. 복습(rev)은 맞을 때까지 되풀이한다
  function open(qs, rev) {
    const g = G(); X = { qs, rev, i: 0, all: qs.length, got: 0, res: [], lock: true }; g.save();
    g.show('exam', `<div class="row"><button class="ghost" data-ex="quit" aria-label="그만하기">✕</button><b class="bt2">${rev ? '틀린 문제 복습' : '시험'}</b><span class="chip" id="en"></span></div><div class="edots" id="ed">${qs.map(() => '<i></i>').join('')}</div>
      <div class="stage"><img class="mon" src="img/m6.webp" alt=""><p class="esay" id="es"></p></div><div class="q" id="q" aria-live="polite"></div><div class="ans" id="ans"></div>`, 'bt exam', BG);
    root.FX.mount($('.stage'), 1); g.music('calm'); put();
  }
  function start() { const a = my(); if (a.fail.length) return review(); if (!ready(a.day)) return root.ARENA.lobby(); open(paper(G().S, a.day.k, !!G().voice && G().D.snd), false); }
  function review() { const a = my(); if (!a.fail.length) return root.ARENA.lobby(); open(a.fail.map(q => ({ ...q, ...(q.opts ? { opts: shuffle(q.opts) } : {}) })), true); }
  const btn = v => { const m = /^(\d+)\/(\d+)$/.exec(v); return `<button data-ex="ans" data-v="${G().esc(v)}" class="${v.length > 7 ? 'long' : ''}">${m ? C.frac(m[1], m[2]) : G().esc(v)}</button>`; };
  function put() {
    const q = X.q = X.qs[X.i], a = $('#ans'); X.t0 = Date.now(); X.typed = []; X.lock = false; const at = X.rev ? X.got : X.i;
    const sc = $('.sc'); SUBS.forEach(k => sc.classList.toggle('b-' + k, k === q.sub)); $('#en').textContent = X.rev ? `남은 문제 ${X.all - X.got}` : `${SN[q.sub]} ${X.i + 1}/${X.all}`; [...$('#ed').children].forEach((e, i) => { e.className = i < at ? 'on' : i === at ? 'now' : ''; });
    $('#es').textContent = X.rev ? '맞힐 때까지 다시 나와요' : X.i === 0 ? `${RULE.pass}점이 넘으면 게임이 열려요!` : X.i === X.all - 1 ? '마지막 문제예요!' : X.i === X.all / 2 ? '벌써 절반이에요!' : '천천히 풀어도 돼요';
    $('#q').innerHTML = q.q;
    if (q.kind === 'spell') { a.className = 'ans spell'; a.innerHTML = `<div class="slots">${[...q.ans].map(() => '<i></i>').join('')}</div><div class="tiles">${q.tiles.map(c => `<button data-ex="tile">${c}</button>`).join('')}</div><button class="ghost eback" data-ex="back">한 글자 지우기</button>`; }
    else { a.className = `ans ${q.word ? 'word' : ''} ${q.list ? 'list' : ''} ${q.hanja ? 'hanja' : ''}`; a.innerHTML = q.opts.map(btn).join(''); }
    if (q.say) G().say(q.say);
  }
  function tile(b) { X.typed.push(b); b.disabled = true; G().sfx.tap(); $('.slots').children[X.typed.length - 1].textContent = b.textContent; if (X.typed.length === X.q.ans.length) answer(X.typed.map(x => x.textContent).join('')); }
  function back() { const b = X.typed.pop(); if (!b) return; b.disabled = false; $('.slots').children[X.typed.length].textContent = ''; }
  function answer(v, b) {
    X.lock = true; const x = X, q = X.q, ok = v === q.ans, g = G(), later = (f, ms) => setTimeout(() => { if (X === x && g.view === 'exam') f(); }, ms); g.record({ ...q, re: X.rev }, ok, Math.min(40, (Date.now() - X.t0) / 1000));
    if (!X.rev) { X.res.push({ q, v, ok }); b?.classList.add('pick'); g.sfx.tap(); later(() => ++X.i < X.all ? put() : finish(), q.kind === 'spell' ? 500 : 320); return; } // 시험은 다 풀고 나서 알려 준다
    if (q.kind !== 'spell') $('#ans').querySelectorAll('button').forEach(e => { if (e.dataset.v === q.ans) e.classList.add('ok'); else if (e === b) e.classList.add('no'); });
    if (ok) { g.sfx.ok(); X.got++; const a = my(), i = a.fail.findIndex(f => f.q === q.q && f.ans === q.ans); if (i >= 0) a.fail.splice(i, 1); g.save(); later(() => ++X.i < X.qs.length ? put() : revDone(), 800); }
    else { g.sfx.no(); X.qs.push({ ...q, ...(q.opts ? { opts: shuffle(q.opts) } : {}) }); later(() => { $('.sc').insertAdjacentHTML('beforeend', `<div class="panel why" role="dialog"><h2>괜찮아요, 이렇게 풀어요</h2><p>${q.why}</p><button class="main" data-ex="next">알겠어요</button></div>`); }, 600); }
  }
  function revDone() { const g = G(); X = null; g.sfx.win(); root.ARENA.lobby(); g.toast('복습 끝! 이제 시험을 다시 볼 수 있어요'); }
  const plain = q => q.q.replace(/<span class="two">.*?<\/span><b>\+<\/b>.*?<\/span><\/span>|<span class="(bar|cnt)">.*?<\/span>/, '').replace(/<[^>]+>/g, ' ');
  function finish() {
    const g = G(), a = my(), ok = X.res.filter(r => r.ok).length, sc = score(ok), win = sc >= RULE.pass, bad = X.res.filter(r => !r.ok), need = Math.ceil(RULE.pass / 100 * N); X = null; a.exams++; a.top = Math.max(a.top, sc);
    if (win) { a.tix += RULE.win; a.fail = []; a.day = blank(a.day.k); } else a.fail = bad.map(r => pure(r.q)); g.save(); win ? g.sfx.win() : g.sfx.tap();
    g.show('result', `<h1>${sc === 100 ? '와, 100점!' : win ? '합격이에요!' : '아쉬워요, 조금만 더!'}</h1><div class="escore ${win ? '' : 'low'}"><b>${sc}</b>점</div>
      <div class="panel"><p class="gold" style="font-size:22px;font-weight:900">${win ? '블록 요새 1판이 열렸어요!' : `${need - ok}문제만 더 맞히면 합격이에요`}</p><p>${N}문제 중 ${ok}개 정답 · 합격은 ${RULE.pass}점</p></div>
      ${win ? '<button class="main" data-ar="play">게임 하러 가기</button>' : `<button class="main" data-ex="review">틀린 문제 ${bad.length}개 복습하기</button>`}
      ${bad.length ? `<div class="panel ebad"><h2>틀린 문제</h2>${bad.map(({ q, v }) => `<p>${q.sub === 'math' ? `<b>${plain(q)}</b><br>` : ''}<span class="dim">내 답 ${g.esc(v)}</span> · <b class="gold">정답 ${g.esc(q.ans)}</b><br>${q.why}</p>`).join('')}</div>` : ''}<button class="ghost" data-a="home">처음으로</button>`, 'scroll res', BG);
    if (win) { root.FX.mount($('.sc'), 1); root.FX.burst($('.escore'), 'pow', 120); }
  }
  function quit() { G().modal(`<p>${X?.rev ? '복습을 그만둘까요? 남은 문제는 다음에 이어서 해요.' : '시험을 그만둘까요? 지금까지 푼 것은 사라져요.'}</p><button class="main" data-m="n">계속 풀기</button><button class="ghost" data-m="y">그만하기</button>`, { y: () => { X = null; root.ARENA.lobby(); } }); }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-ex]'); if (!b || b.disabled) return; const a = b.dataset.ex;
    if (a === 'start' || a === 'review') { G().sfx.tap(); a === 'start' ? start() : review(); } else if (!X) return; else if (a === 'quit') quit(); else if (a === 'next') { $('.why')?.remove(); X.i++; put(); } else if (X.lock) return; else if (a === 'ans') answer(b.dataset.v, b); else if (a === 'tile') tile(b); else if (a === 'back') back();
  });
  root.EXAM = { quit, my, ready, RULE, SUBS, SN };
})(typeof window === 'undefined' ? globalThis : window);
