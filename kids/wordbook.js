// 영어 단어장(초3): 전투에서 만난 단어가 저절로 모이고, 틀린 단어만 다시 풀어 되찾는다
// 기록은 game.js 의 S.words 를 그대로 쓴다. 되찾은 단어에는 fix 표시가 붙고, 다시 틀리면 record() 가 지운다
(root => {
  const { WORDS, byW, eng, pick, shuffle } = root.C, ROUND = 8;
  const missed = words => Object.keys(byW).filter(w => words[w]?.no > 0 && words[w].box < 3 && !words[w].fix);
  const met = words => Object.keys(byW).filter(w => words[w]);
  // 한 단어를 두 번 묻는다. 먼저 고르기, 다음에 철자
  const ask = (w, step, can) => eng(w, step ? (w.length <= 8 ? 'spell' : 'miss') : pick(can ? ['mean', 'pic', 'hear'] : ['mean', 'pic']));
  root.WBC = { missed, met, ask, ROUND };
  if (typeof document === 'undefined') return;

  const $ = s => document.querySelector(s), G = () => root.MW;
  let tab = 'met', X = null;
  // 주제 묶음에 없는 단어(나중에 더해지는 어려운 단어)도 빠짐없이 보인다
  const groups = () => { const own = new Set(WORDS.flatMap(u => u.list.map(x => x.w))), more = met(G().S.words).filter(w => !own.has(w)); return [...WORDS, ...(more.length ? [{ name: '도전 단어', list: more.map(w => byW[w]) }] : [])]; };
  const bg = () => `background-image:linear-gradient(#120b2e55,#120b2ecc),url(img/bg1.webp)`;
  const stars = v => { const n = Math.min(3, v.box); return '★'.repeat(n) + '☆'.repeat(3 - n); };
  const mute = () => !G().voice ? '이 기기에는 영어 음성이 없어서 발음을 들을 수 없어요.' : !G().D.snd ? '소리가 꺼져 있어요. 처음 화면에서 🔇를 누르면 발음이 들려요.' : '';
  const cell = w => { const v = G().S.words[w], x = byW[w]; return `<button class="wc" data-wb="card" data-v="${w}"><span class="we">${x.e}</span><b class="${w.length > 8 ? 'lg' : ''}">${w}</b><span class="gold" aria-label="익힌 정도 ${Math.min(3, v.box)}">${stars(v)}</span></button>`; };

  function list(t) {
    if (t) tab = t; X = null; const g = G(), S = g.S, M = met(S.words), N = missed(S.words), next = WORDS.find(u => !u.list.some(x => S.words[x.w]));
    const all = () => groups().map(u => { const own = u.list.filter(x => S.words[x.w]); return own.length ? `<div class="row wh"><h2>${u.name}</h2><span class="dim">${own.length}/${u.list.length}</span></div><div class="wg">${u.list.map(x => S.words[x.w] ? cell(x.w) : '<div class="wc no" aria-label="아직 못 만난 단어">?</div>').join('')}</div>` : ''; }).join('')
      + (M.length ? (next ? `<p class="dim">다음 주제는 <b>${next.name}</b>. 영어 전투를 하면 새 단어가 모여요.</p>` : '') : '<div class="panel wempty"><p>아직 모은 단어가 없어요.</p><p class="dim">영어 전투에서 만난 단어가 여기에 저절로 모여요.</p></div><button class="main" data-a="start" data-s="eng">영어 전투 하러 가기</button>');
    const bad = () => N.length ? `<p class="dim">고르기와 철자를 모두 맞히면 단어를 되찾아요.</p><button class="main" data-wb="review">틀린 단어 다시 풀기<small>${N.length > ROUND ? `${N.length}개 중 ${ROUND}개씩` : `${N.length}개`}</small></button><div class="wg">${N.map(cell).join('')}</div>`
      : `<div class="panel wempty"><p>${M.length ? '틀린 단어가 없어요. 멋져요!' : '아직 틀린 단어가 없어요.'}</p><p class="dim">전투에서 틀린 단어가 생기면 여기에 모여요.</p></div>`;
    g.show('words', g.head('영어 단어장') + `<div class="two2 wt"><button class="${tab === 'met' ? 'main' : 'ghost'}" data-wb="tab" data-v="met" aria-pressed="${tab === 'met'}">모은 단어 ${M.length}</button><button class="${tab === 'bad' ? 'main' : 'ghost'}" data-wb="tab" data-v="bad" aria-pressed="${tab === 'bad'}">틀린 단어 ${N.length}</button></div>${M.length && mute() ? `<p class="dim">${mute()}</p>` : ''}${tab === 'met' ? all() : bad()}`, 'scroll words', bg());
    g.music('calm');
  }

  function card(w) {
    const g = G(), S = g.S, L = tab === 'met' ? met(S.words) : missed(S.words), i = L.indexOf(w), x = byW[w], v = S.words[w], go = d => () => { card(L[(i + d + L.length) % L.length]); return false; };
    g.modal(`<div class="wcard"><div class="em">${x.e}</div><div class="en">${w}</div><p class="ko">${x.k}</p><p class="dim">${v.n ? `${v.n}번 풀어서 ${v.n - v.no}번 맞혔어요` : '아직 풀어 보지 않았어요'}</p></div>
      ${mute() ? `<p class="dim">${mute()}</p>` : '<button data-m="say">🔊 발음 듣기</button>'}${L.length > 1 ? '<div class="two2"><button class="ghost" data-m="pv">← 앞 단어</button><button class="ghost" data-m="nx">다음 단어 →</button></div>' : ''}<button class="main" data-m="x">닫기</button>`,
      { say: () => { g.say(w); return false; }, pv: go(-1), nx: go(1) });
    g.say(w);
  }

  /* ---------- 틀린 단어 다시 풀기 ---------- */
  function review() {
    const g = G(), W = shuffle(missed(g.S.words)).slice(0, ROUND); if (!W.length) return list('bad');
    X = { all: W, got: [], line: W.map(w => ({ w, s: 0 })), lock: true, mon: Math.min(g.S.stage, 11) };
    g.show('wquiz', `<div class="row"><button class="ghost" data-wb="tab" data-v="bad" aria-label="그만하기">✕</button><b class="bt2">틀린 단어 되찾기</b><span class="chip" id="wn"></span></div>
      <div class="hp"><div class="track"><i id="wp"></i></div></div><div class="stage"><img class="mon" src="img/m${X.mon + 1}.webp" alt=""><img class="hero" src="img/hero_ready.webp" alt=""></div>
      <div class="q" id="q" aria-live="polite"></div><div class="ans" id="ans"></div>`, 'bt b-eng wq', bg());
    FX.mount($('.stage'), 0); g.music('fight'); put();
  }
  function put() {
    const g = G(), it = X.line[0], q = X.q = ask(it.w, it.s, g.voice && g.D.snd), a = $('#ans');
    $('#wn').textContent = `${X.got.length}/${X.all.length}`; $('#wp').style.width = X.got.length / X.all.length * 100 + '%'; $('#q').innerHTML = q.q; X.typed = []; X.t0 = Date.now(); X.lock = false;
    if (q.kind === 'spell') { a.className = 'ans spell'; a.innerHTML = `<div class="slots">${'<i></i>'.repeat(q.ans.length)}</div><div class="tiles">${q.tiles.map(c => `<button data-wb="tile">${c}</button>`).join('')}</div>`; }
    else { a.className = 'ans'; a.innerHTML = q.opts.map(o => `<button data-wb="ans" data-v="${o}" class="${o.length > 7 ? 'long' : ''}">${o}</button>`).join(''); }
    if (q.say) g.say(q.say);
  }
  function tile(b) { X.typed.push(b.textContent); b.disabled = true; G().sfx.tap(); $('.slots').children[X.typed.length - 1].textContent = b.textContent; if (X.typed.length === X.q.ans.length) answer(X.typed.join('')); }
  function answer(v, b) {
    X.lock = true; const g = G(), x = X, q = X.q, it = X.line.shift(), ok = v === q.ans, later = (f, ms) => setTimeout(() => { if (X === x && g.view === 'wquiz') f(); }, ms);
    g.record({ ...q, re: true }, ok, Math.min(40, (Date.now() - X.t0) / 1000));
    if (q.kind !== 'spell') $('#ans').querySelectorAll('button').forEach(e => { if (e.dataset.v === q.ans) e.classList.add('ok'); else if (e === b) e.classList.add('no'); });
    if (ok) {
      if (it.s) { const r = g.S.words[it.w]; r.fix = 1; r.box = Math.max(1, r.box); r.due = Math.max(r.due, g.dnum() + 1); X.got.push(it.w); g.save(); g.sfx.pow(); $('#wn').textContent = `${X.got.length}/${X.all.length}`; $('#wp').style.width = X.got.length / X.all.length * 100 + '%'; } else { X.line.push({ w: it.w, s: 1 }); g.sfx.ok(); }
      if (!q.say) g.say(it.w);
      const h = $('.hero'), m = $('.mon'); h.src = 'img/hero_cast.webp'; h.classList.add('cast'); FX.cast(h, m, it.s ? 'pow' : 'eng', 1, () => { if (X === x) m.classList.add('hit'); });
      later(() => { m.classList.remove('hit'); h.classList.remove('cast'); h.src = 'img/hero_ready.webp'; X.line.length ? put() : finish(); }, 1200);
    } else {
      X.line.splice(2, 0, it); g.sfx.no(); navigator.vibrate?.(120);
      later(() => { $('.sc').insertAdjacentHTML('beforeend', `<div class="panel why" role="dialog"><h2>괜찮아요, 다시 외워 봐요</h2><p>${q.why}</p><button class="main" data-wb="next">알겠어요</button></div>`); g.say(it.w); }, 700);
    }
  }
  function finish() {
    const g = G(), d = g.today(), p = d.wb ? 0 : 10, got = X.got, left = missed(g.S.words).length; d.wb = 1; g.S.pts += p; g.save(); g.sfx.win(); X = null; tab = 'bad';
    g.show('words', `<h1>단어 ${got.length}개를 되찾았어요!</h1><div class="duo"><img src="img/hero_win.webp" alt=""></div><div class="panel"><p class="gold" style="font-size:24px;font-weight:900">${p ? `+${p}점` : '참 잘했어요'}</p><p class="wgot">${got.map(w => `<span>${byW[w].e} <b>${w}</b> ${byW[w].k}</span>`).join('')}</p></div>
      ${left ? `<button class="main" data-wb="review">남은 ${left}개 이어서 풀기</button>` : ''}<button class="${left ? 'ghost' : 'main'}" data-wb="tab" data-v="met">단어장으로</button><button class="ghost" data-a="home">처음으로</button>`, 'scroll res', bg());
    FX.mount($('.sc'), 0); FX.burst($('.duo'), 'pow', 120); g.music('calm');
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-wb]'); if (!b || b.disabled) return; const a = b.dataset.wb, v = b.dataset.v;
    if (a === 'tab') { G().sfx.tap(); list(v); } else if (a === 'card') card(v); else if (a === 'review') review(); else if (!X) return;
    else if (a === 'next') { $('.why')?.remove(); put(); } else if (X.lock) return; else if (a === 'ans') answer(v, b); else if (a === 'tile') tile(b);
  });
  root.WB = { list, met: () => met(G().S.words).length, missed: () => missed(G().S.words).length };
})(typeof window === 'undefined' ? globalThis : window);
