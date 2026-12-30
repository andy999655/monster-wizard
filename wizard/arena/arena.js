// 블록 요새(큰아이): 학습 → 시험 → 게임 순서를 보여 주는 화면과 게임의 앞뒤. 3D 파일은 게임을 누를 때만 읽는다
(() => {
  const $ = s => document.querySelector(s), G = () => window.MW, { my, ready, RULE, SUBS, SN } = window.EXAM, BG = 'background-image:linear-gradient(#120b2e66,#120b2ecc),url(img/bg3.webp)';
  const state = () => { const a = my(), d = a.day, n = SUBS.reduce((s, k) => s + Math.min(RULE.learn, d.n[k]), 0); return { a, d, n, all: RULE.learn * SUBS.length, step: a.tix > 0 ? 3 : a.fail.length ? 2 : ready(d) ? 2 : 1 }; };
  const label = () => { const { a, n, all, step } = state(); return a.tix ? `게임 ${a.tix}판!` : a.fail.length ? `복습 ${a.fail.length}문제` : step === 2 ? '시험 볼 차례' : `학습 ${n}/${all}`; };
  function lobby() {
    const g = G(), { a, d, n, all, step } = state(), learned = ready(d), auto = a.auto !== false;
    g.show('arena', g.head('블록 요새 지키기') + `<img class="acover" src="arena/cover.webp" alt="블록 세상에서 벽을 쌓고 몬스터를 막는 모습">
      <div class="panel astep ${step === 1 ? 'now' : ''}"><h2><i>${learned || a.fail.length ? '✓' : 1}</i>오늘의 학습 <small>${n}/${all}</small></h2>${learned || a.fail.length ? '' : `<p class="dim">과목마다 ${RULE.learn}문제씩 맞혀요</p>`}<div class="go">${SUBS.map(k => `<button class="s-${k}" data-a="start" data-s="${k}">${SN[k]}<small>${d.n[k] >= RULE.learn ? '다 했어요!' : `${d.n[k]} / ${RULE.learn}`}</small><span class="track"><i style="width:${Math.min(100, d.n[k] / RULE.learn * 100)}%"></i></span></button>`).join('')}</div></div>
      <div class="panel astep ${step === 2 ? 'now' : ''}"><h2><i>2</i>시험 <small>20문제, ${RULE.pass}점 넘기</small></h2>${a.fail.length ? `<p class="dim">틀린 문제를 모두 맞히면 다시 볼 수 있어요</p><button class="main" data-ex="review">틀린 문제 ${a.fail.length}개 복습하기</button>` : `<button class="${step === 2 ? 'main' : ''}" data-ex="start" ${learned ? '' : 'disabled'}>${learned ? '시험 보기' : '🔒 학습을 마치면 열려요'}</button>`}</div>
      <div class="panel astep ${step === 3 ? 'now' : ''}"><h2><i>3</i>게임 <small>한 번 합격에 1판</small></h2><button class="${a.tix ? 'main' : ''}" data-ar="play" ${a.tix ? '' : 'disabled'}>${a.tix ? `게임 시작 (${a.tix}판 남음)` : '🔒 시험에 합격하면 열려요'}</button>${a.plays ? `<p class="dim">최고 기록 🪙 ${a.best} · 지켜 낸 횟수 ${a.wins}번</p>` : ''}</div>
      <div class="row"><button class="ghost" data-ar="auto">자동 발사 ${auto ? '켜짐' : '꺼짐'}</button><button class="ghost" data-ar="sens">둘러보기 ${['느리게', '보통', '빠르게'][a.sens ?? 1]}</button></div>`.replace('20문제', `${window.EXC.N}문제`), 'scroll arena', BG); g.music('calm');
  }
  let wait; const load = () => wait ||= ['three', 'models', 'play'].reduce((p, f) => p.then(() => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `arena/${f}.js`; s.onload = ok; s.onerror = no; document.head.append(s); })), Promise.resolve()).catch(e => { wait = null; throw e; });
  // 가로 화면이 되면 더 넓게 보인다. 안 되는 기기에서는 세로 그대로 한다
  async function wide() { try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch {} }
  function narrow() { try { screen.orientation.unlock(); } catch {} if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  let busy = false;
  async function play() {
    const g = G(), a = my(); if (!a.tix || busy) return; busy = true; g.sfx.tap(); g.toast('블록 세상을 만드는 중이에요'); const w = wide();
    try { await load(); await w; const o = { d: a.lv || 0, map: a.plays % 3, tips: a.plays < 2, q: a.q || 0, auto: a.auto !== false, sens: [.7, 1, 1.4][a.sens ?? 1], snd: () => g.D.snd, ac: () => g.ac, music: g.music, done, menu, cards, lost }; g.show('arena3d', ''); ARMPLAY.start(o); g.closeM(); $('#toast').classList.remove('on'); a.tix--; a.plays++; g.save(); g.music('fight'); }
    catch (e) { console.warn(e); window.ARMPLAY?.stop(); narrow(); lobby(); g.toast('이 기기에서 3D 화면을 열지 못했어요. 판은 그대로 남아 있어요'); } busy = false;
  }
  function menu() { G().modal(`<h2 style="text-align:center">잠깐 멈췄어요</h2><button class="main" data-m="n">계속하기</button><button data-m="snd">소리 ${G().D.snd ? '켜짐' : '꺼짐'}</button><button class="ghost" data-m="y">이 판 그만하기</button>`, { n: () => ARMPLAY.resume(), snd: () => { const D = G().D; D.snd = D.mus = !D.snd; G().save(); G().music(''); G().music('fight'); $('#modal [data-m=snd]').textContent = `소리 ${D.snd ? '켜짐' : '꺼짐'}`; return false; }, y: () => { ARMPLAY.stop(); narrow(); lobby(); } }); }
  function cards(L, wave, pick) { G().modal(`<h2 style="text-align:center">${wave}번째 공격을 막았어요!<br><span class="gold">하나를 골라 강해져요</span></h2><div class="acards">${L.map(([i, n, t], k) => `<button data-m="c${k}"><span>${i}</span><b>${n}</b><small>${t}</small></button>`).join('')}</div>`, Object.fromEntries(L.map((_, k) => ['c' + k, () => { G().sfx.pow(); setTimeout(() => pick(k)); }]))); $('#modal .panel').classList.add('wide'); }
  function lost() { const a = my(); a.tix++; a.plays--; G().save(); ARMPLAY.stop(); G().closeM(); narrow(); lobby(); G().toast('화면이 끊겨서 판을 돌려드렸어요'); }
  function done(r) {
    const g = G(), a = my(), rec = r.score > a.best; a.best = Math.max(a.best, r.score); if (r.win) a.wins++; a.lv = Math.max(-2, Math.min(6, (a.lv || 0) + (r.win ? 1 : -1))); /* 이기면 조금 어렵게, 지면 조금 쉽게 */ a.q = r.q; ARMPLAY.stop(); narrow(); g.save(); g.closeM(); r.win ? g.sfx.win() : g.sfx.tap(); g.music('calm');
    g.show('result', `<h1>${r.win ? '요새를 지켰어요!' : '다음에는 꼭 지켜요'}</h1>${r.win ? `<div class="astars">${'★'.repeat(r.stars)}<span>${'★'.repeat(3 - r.stars)}</span></div>` : ''}<div class="duo"><img src="img/hero_${r.win ? 'win' : 'tired'}.webp" alt=""></div>
      <div class="panel"><p class="gold" style="font-size:28px;font-weight:900">🪙 ${r.score}${rec ? ' <span class="achip2">최고 기록!</span>' : ''}</p><p>물리친 몬스터 ${r.kills} · 정통 ${r.crits}번</p><p>${r.win ? `남은 수정의 힘 ${r.base}` : `${r.wave}번째 공격까지 버텼어요`}</p></div>
      ${a.tix ? `<button class="main" data-ar="play">한 판 더 (${a.tix}판 남음)</button>` : '<p class="dim">다음 판은 오늘의 학습과 시험을 다시 통과하면 열려요</p>'}<button class="${a.tix ? 'ghost' : 'main'}" data-a="home">처음으로</button>`, 'scroll res', BG); if (r.win) { FX.mount($('.sc'), 2); FX.burst($('.duo'), 'pow', 120); }
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-ar]'); if (!b || b.disabled) return; const a = my(); ({ lobby: () => { G().sfx.tap(); lobby(); }, play, auto: () => { a.auto = a.auto === false; G().save(); lobby(); }, sens: () => { a.sens = ((a.sens ?? 1) + 1) % 3; G().save(); lobby(); } })[b.dataset.ar]?.(); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && G()?.view === 'arena3d') window.ARMPLAY?.pause(); });
  window.ARENA = {
    lobby, card: () => `<button class="s-arena" data-ar="lobby">블록 요새<small>${label()}</small></button>`,
    // 휴대폰의 뒤로 단추. 처리했으면 true
    back: v => { if (v === 'exam') EXAM.quit(); else if (v === 'arena3d') { if ($('#modal').hidden) ARMPLAY.pause(); else $('#modal [data-m=n]')?.click(); } else return false; return true; },
    learn: (q, ok) => { const g = G(); if (!EXC.learn(g.S, g.dkey(), q, ok)) return; const { n, all, step } = state(); setTimeout(() => g.toast(step === 2 ? '오늘의 학습 끝! 블록 요새 시험이 열렸어요' : `${SN[q.sub]} 학습 완료! (${n}/${all})`), 1500); }
  };
})();
