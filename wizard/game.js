(() => {
  const VER = '1.4.0', ONLY = window.ONLY || '', KEY = 'monster-wizard' + (ONLY ? '-' + ONLY : ''), APP = document.title, { MATH, WORDS, SENT, KMATH, HZ, KH, KHB, H, KW, HG, HGW, LS, byW, R, pick, shuffle, EW, HU, STEP } = C, NUM = window.NUM;
  const $ = (s, e = document) => e.querySelector(s), app = $('#app');
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const MON = [['젤리핑', '말랑말랑한 수정 젤리'], ['박쥐콩', '큰 귀로 뭐든 듣는 박쥐'], ['돌쿵이', '걸을 때마다 쿵쿵'], ['보라뿔', '수정 동굴의 대장'],
    ['버섯몽', '밤에만 산책하는 버섯'], ['달밤부엉', '숲에서 눈이 가장 좋음'], ['그루터기', '백 살 넘은 나무'], ['달빛늑대', '마법 숲의 대장'],
    ['유령왕자', '왕관을 아끼는 유령'], ['깡통기사', '속이 텅 빈 갑옷'], ['번개구름', '기분 따라 번쩍번쩍'], ['황금날개', '하늘성의 대장']];
  // 12 는 최종대장. 12마리를 모두 이기면 열리고 수학, 영어, 한자 3단계로 싸운다. 별은 stars[12] 에 쌓인다
  const KING = 12, KINGS = { e3: ['책먹는 마왕', '온 세상 책을 삼켜 버린 마법책'], k: ['꼬마 마왕', '왕관이 너무 큰 장난꾸러기'] };
  const PLACE = ['수정 동굴', '마법 숲', '하늘성'], zone = i => Math.min(2, Math.floor(i / 4)), isBoss = i => i === KING || i % 4 === 3,
    mi = i => i === KING ? KINGS[kid() ? 'k' : 'e3'] : MON[i], mimg = i => `img/m${i + 1}${i === KING && kid() ? 'k' : ''}.webp`,
    bg = i => `background-image:linear-gradient(${i === KING ? '#4a062a77,#120b2eaa' : '#120b2e33,#120b2e88'}),url(img/bg${zone(i) + 1}.webp)`;
  const DAYBOX = [0, 1, 2, 4, 8, 16];

  /* ---------- 저장 ---------- */
  const SUBS = ['math', 'eng', 'kor'], SN = { math: '수학', eng: '영어', kor: '한자', hg: '한글', num: '숫자', abc: LS.abc.name, ga: LS.ga.name }, SM = { math: '얼음 마법', eng: '불 마법', kor: '바람 마법' };
  const fresh = (nick, lv) => ({ nick, lv, goal: lv === 'k' ? { math: 5, eng: 5, kor: 5 } : { math: 10, eng: 10, kor: 10 }, pts: 0, xp: 0, pet: -1, stage: 0, stars: Array(12).fill(0), topic: {}, words: {}, days: {}, coupons: [],
    shop: [{ n: '게임 10분', c: 100 }, { n: '유튜브 10분', c: 100 }, { n: '주말 나들이 고르기', c: 1500 }], big: '갖고 싶은 선물' });
  let D = { v: 1, pin: '', snd: true, mus: true, cur: 0, kids: [] }, S;
  try { Object.assign(D, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch {}
  S = D.kids[D.cur];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch { toast('저장 공간이 부족해요'); } };
  const kid = () => S.lv === 'k', M = () => kid() ? KMATH : MATH, level = (x = S.xp) => Math.floor(Math.sqrt(x / 50)) + 1, need = l => 50 * (l - 1) ** 2;
  const stepOf = k => STEP.of(S, k).lv; // 큰아이만: 과목별 난이도 1~5단계 (hard.js)
  const title = l => l >= 16 ? '대마법사' : l >= 12 ? '상급 마법사' : l >= 8 ? '중급 마법사' : l >= 4 ? '초급 마법사' : '견습 마법사';
  const POWER = [['회복', '5연속으로 맞히면 하트를 1개 채워요'], ['충전', '필살기가 정답 3개 만에 차요'], ['방어', '전투마다 첫 실수를 한 번 막아 줘요'], ['공격', '공격할 때마다 피해가 1 늘어요']], pw = i => POWER[i % 4];
  const dkey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const dnum = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  const today = () => S.days[dkey()] ||= { math: 0, eng: 0, kor: 0, n: 0, ok: 0, wins: 0, done: false };
  const met = (d, k) => (d?.[k] || 0) >= S.goal[k] * 60;
  const week = () => { const out = [], now = new Date(), mon = (now.getDay() + 6) % 7; for (let i = 0; i < 7; i++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mon + i, 12); out.push([dkey(d), '월화수목금토일'[i], S.days[dkey(d)]]); } return out; };

  /* ---------- 소리 ---------- */
  let ac; const beep = (f, t = .12, type = 'triangle', at = 0, v = .16) => { if (!D.snd) return; try { ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, s); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + t); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + t); } catch {} };
  const sfx = { ok: () => { beep(660); beep(990, .16, 'triangle', .08); }, no: () => beep(170, .28, 'sawtooth', 0, .09), pow: () => [440, 660, 880, 1320].forEach((f, i) => beep(f, .2, 'square', i * .06, .07)), win: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, .25, 'triangle', i * .12)), tap: () => beep(520, .05) };
  let voice = null, vko = null; const loadV = () => { const v = window.speechSynthesis?.getVoices() || []; voice = v.find(x => /en[-_]US/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; vko = v.find(x => /^ko/i.test(x.lang)) || null; };
  loadV(); window.speechSynthesis?.addEventListener?.('voiceschanged', loadV);
  const say = (t, ko) => { const v = ko ? vko : voice; if (!v || !D.snd) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; u.rate = ko ? .95 : .8; speechSynthesis.speak(u); };
  // 배경 음악: 파일 없이 그 자리에서 연주
  let mt = 0, mode = '', step = 0, nextT = 0; const SONG = { calm: [92, [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]], fight: [132, [[45, 57, 60, 64], [41, 53, 57, 60], [43, 55, 59, 62], [40, 52, 56, 59]]], drive: [150, [[48, 60, 64, 67], [43, 59, 62, 67], [45, 57, 60, 64], [41, 57, 60, 65]]], boss: [156, [[38, 50, 53, 57], [38, 50, 53, 58], [36, 48, 51, 55], [37, 49, 52, 57]]] };
  function note(m, at, t, type, v) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(.0001, at); g.gain.linearRampToValueAtTime(v, at + .012); g.gain.exponentialRampToValueAtTime(.0001, at + t); o.connect(g).connect(ac.destination); o.start(at); o.stop(at + t + .02); }
  function music(m) { if (m === mode && mt) return; mode = m; clearInterval(mt); mt = 0; if (!m || !D.mus || !ac) return; step = 0; nextT = ac.currentTime + .08; const [bpm, ch] = SONG[m], d = 30 / bpm;
    mt = setInterval(() => { if (ac.state !== 'running') { nextT = ac.currentTime + .08; return; } while (nextT < ac.currentTime + .3) { const c = ch[Math.floor(step / 8) % 4], k = step % 8; if (k % (m === 'calm' ? 4 : 2) === 0) note(c[0] - 12, nextT, d * 1.8, 'triangle', .07); note(c[[1, 2, 3, 2, 1, 3, 2, 3][k]] + (m === 'calm' ? 0 : 12), nextT, d * 1.4, m === 'calm' ? 'sine' : 'square', m === 'calm' ? .035 : .012); if (k === 0 && Math.floor(step / 8) % 2 === 0) note(c[3] + 12, nextT, d * 5, 'sine', .03); step++; nextT += d; } }, 90); }
  addEventListener('pointerdown', () => { try { ac ||= new (window.AudioContext || webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); if (!mt && mode) { const m = mode; mode = ''; music(m); } } catch {} });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { ac?.suspend(); NUM.hush(); window.speechSynthesis?.cancel(); if (B) B.away = Date.now(); } else { ac?.resume(); if (B?.away) { B.t0 += Date.now() - B.away; B.away = 0; } } });

  /* ---------- 화면 공통 ---------- */
  let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2200); }
  let view = 'home', B = null;
  function show(name, html, cls = '', style = '') { view = name; app.innerHTML = `<main class="sc ${cls}" style="${style}">${html}</main>`; }
  function modal(html, acts) { const m = $('#modal'); m.innerHTML = `<div class="panel" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; m.onclick = e => { const b = e.target.closest('[data-m]'); if (b) { const f = acts?.[b.dataset.m]; if (f && f() === false) return; closeM(); } }; $('input,button', m)?.focus(); }
  const closeM = () => { $('#modal').hidden = true; $('#modal').innerHTML = ''; };
  const head = t => `<div class="row"><button class="ghost" data-a="home">← 뒤로</button><h2>${t}</h2><span class="chip gold">${S.pts}점</span></div>`;
  // 휴대폰의 뒤로 단추
  history.replaceState({ r: 1 }, ''); history.pushState({ g: 1 }, '');
  addEventListener('popstate', () => { if (view === 'home' && $('#modal').hidden) { history.back(); return; } history.pushState({ g: 1 }, ''); if (view === 'arena3d') ARENA.back(view); else if (!$('#modal').hidden) { const n = $('#modal .new'); if (n) $('#modal .main').click(); else closeM(); } else if (view === 'battle') askQuit(); else if (view === 'read') LIB.shelf(); else if (view === 'wquiz') WB.list(); else if (window.ARENA?.back(view) || window.Drive?.back(view)) return; else home(); });

  /* ---------- 처음 시작, 아이 고르기 ---------- */
  let pickLv = '';
  const lvBtns = () => `<div class="two2"><button data-a="lv" data-l="k">유치원<small>6~7살</small></button><button data-a="lv" data-l="e3">초등 3학년<small>9살 안팎</small></button></div>`;
  function setup() {
    pickLv = ONLY; const first = !D.pin;
    show('setup', `<h1>${first ? APP : '새 마법사 만들기'}</h1><p class="dim">${first ? '처음 한 번만 보호자가 정해 주세요. ' : ''}이 휴대폰 안에만 저장돼요.</p>
      <label>아이 별명 <input id="nick" maxlength="8" autocomplete="off" placeholder="예: 번개마법사"></label>${ONLY ? '' : `<p><b>학습 수준</b></p>${lvBtns()}`}
      ${first ? `<label>보호자 비밀번호 숫자 4자리 <input id="pin" inputmode="numeric" maxlength="4" autocomplete="off" type="password"></label><p class="dim">보상 쿠폰을 쓰거나 공부 기록을 볼 때 필요해요. 잊어버리면 찾을 수 없으니 적어 두세요.</p>` : ''}
      <button class="main" data-a="setup">시작하기</button>${first ? '' : '<button class="ghost" data-a="home">취소</button>'}`, 'scroll', bg(0));
  }
  function who() { modal(`<h2>누가 할까요?</h2>${D.kids.map((k, i) => `<button class="${i === D.cur ? 'main' : ''}" data-m="k${i}">${esc(k.nick)}<small class="sm2">${k.lv === 'k' ? '유치원' : '초등 3학년'} · 레벨 ${level(k.xp)}</small></button>`).join('')}${D.kids.length < 4 ? '<button class="ghost" data-m="add">+ 마법사 더 만들기</button>' : ''}<button class="ghost" data-m="x">닫기</button>`,
    { ...Object.fromEntries(D.kids.map((_, i) => ['k' + i, () => { D.cur = i; S = D.kids[i]; save(); home(); }])), add: () => { setTimeout(() => pin(setup)); } }); }

  /* ---------- 홈 ---------- */
  const lsN = k => Object.entries(S.words).filter(([w, v]) => w.startsWith(k + ':') && v.box >= 1).length; // 잘 듣고 찾기에서 맞혀 본 것
  const star = i => S.stars[i] || 0, aura = i => star(i) >= 5 ? 'gold3 legend' : star(i) >= 3 ? 'gold3' : '';
  const iga = s => s.replace(/(.)이\(가\)/, (_, c) => c + ((c.charCodeAt(0) - 44032) % 28 ? '이' : '가'));
  function home() {
    if (!D.pin || !S) return setup();
    window.Story?.stop(); window.Drive?.stop(); NUM.hush(); Clip.stop(); B = null; const d = today(), all = S.stage > 11, i = all ? KING : S.stage, l = level(), a = need(l), z = need(l + 1);
    show('home', `<div class="row"><button class="ghost who" data-a="who"><b>${esc(S.nick)}</b><small>${title(l)} · 레벨 ${l}</small><span class="track"><i style="width:${(S.xp - a) / (z - a) * 100}%"></i></span></button><span class="chip gold">${S.pts}점</span><button class="ghost" data-a="mute" aria-label="소리 켜고 끄기">${D.snd ? '🔊' : '🔇'}</button></div>
      <div class="stage"><span class="chip place">${all ? '최종대장' : `${PLACE[zone(i)]} ${S.stage}/12`}</span><img class="mon ${aura(i)}" src="${mimg(i)}" alt="${mi(i)[0]}">${S.pet >= 0 ? `<img class="pet" src="${mimg(S.pet)}" alt="동료 ${mi(S.pet)[0]}">` : ''}<img class="hero" src="img/hero_ready.webp" alt=""></div>
      ${all ? `<button class="main king" data-a="start" data-s="king">${mi(i)[0]}${star(i) ? '에게 다시 도전!' : '에게 도전!'}<small>${SUBS.map(k => SN[k]).join(' → ')} 3단계</small></button>` : `<p class="tip">${iga(`${mi(i)[0]}이(가) 나타났다!`)}</p>`}
      <div class="go">${SUBS.map(k => `<button class="s-${k}" data-a="start" data-s="${k}">${SN[k]}${kid() ? '' : `<span class="st">${stepOf(k)}단계</span>`}<small>${met(d, k) ? '목표 완료!' : `${Math.floor(d[k] / 60)}분 / ${S.goal[k]}분`}</small><span class="track"><i style="width:${Math.min(100, d[k] / (S.goal[k] * .6))}%"></i></span></button>`).join('')}</div>
      <div class="go more">${kid() ? `<button class="s-hg" data-a="start" data-s="hg">한글<small>익힌 낱말 ${Object.keys(HGW).filter(w => S.words[w]?.box >= 3).length}개</small></button>${window.Story?.count ? '<button class="s-story" data-a="story">동화<small>눌러서 들어요</small></button>' : ''}<button class="s-drive" data-dv="lobby">자동차<small>${Drive.label()}</small></button></div><div class="go more find"><button class="s-num" data-a="start" data-s="num">숫자<small>${NUM.label(S.topic)}</small></button>${Object.keys(LS).map(k => `<button class="s-${k}" data-a="start" data-s="${k}">${SN[k]}<small>${lsN(k)}/${LS[k].total} 찾음</small></button>`).join('')}` : `<button class="s-lib" data-b="shelf">도서관<small>읽은 이야기 ${LIB.count()}/${LIB.total}편</small></button><button class="s-words" data-wb="tab" data-v="met">영어 단어장<small>${WB.missed() ? `틀린 단어 ${WB.missed()}개` : `모은 단어 ${WB.met()}개`}</small></button>${ARENA.card()}`}</div>
      <div class="nav"><button class="ghost" data-a="map">도감·동료</button><button class="ghost" data-a="shop">보상 가게</button><button class="ghost" data-a="parent">보호자</button></div>`, 'home', bg(i));
    FX.mount($('.stage'), zone(i)); music('calm');
  }

  /* ---------- 도감 ---------- */
  function map() {
    show('map', head('몬스터 도감') + `<p class="dim">이긴 몬스터와 다시 싸우면 별을 5개까지 모아요. 3개면 각성, 5개면 전설이 돼요. 이긴 몬스터는 동료로 데려갈 수 있어요.</p>` + PLACE.map((p, z) => `<h2>${p}</h2><div class="map">${MON.slice(z * 4, z * 4 + 4).map((m, j) => { const i = z * 4 + j, open = i <= S.stage; return `<button class="${i > S.stage ? 'lock' : i === S.stage ? 'next' : ''}" data-a="mon" data-i="${i}" ${open ? '' : 'disabled'}><img class="${aura(i)}" src="${mimg(i)}" alt=""><span>${S.pet === i ? '♥ ' : ''}${open ? m[0] : '???'}</span><span class="gold">${'★'.repeat(S.stars[i])}${'☆'.repeat(5 - S.stars[i])}</span></button>`; }).join('')}</div>`).join('') + `<h2>최종대장</h2><button class="kingcard ${S.stage > 11 ? '' : 'lock'}" data-a="mon" data-i="${KING}" ${S.stage > 11 ? '' : 'disabled'}><img class="${aura(KING)}" src="${mimg(KING)}" alt=""><span><b>${S.pet === KING ? '♥ ' : ''}${S.stage > 11 ? mi(KING)[0] : '???'}</b><small>${S.stage > 11 ? mi(KING)[1] : '12마리를 모두 이기면 나타나요'}</small><span class="gold">${'★'.repeat(star(KING))}${'☆'.repeat(5 - star(KING))}</span></span></button>`, 'scroll');
  }
  function mon(i) { const own = star(i) > 0; modal(`<div style="text-align:center"><img class="${aura(i)}" src="${mimg(i)}" alt="" style="height:150px"><h2>${mi(i)[0]}</h2><p class="dim">${mi(i)[1]}</p><p><b class="gold">${pw(i)[0]} 동료</b> ${pw(i)[1]}</p></div>
    ${own ? (S.pet === i ? '<p class="gold" style="text-align:center">지금 함께 다니는 동료예요</p>' : '<button class="main" data-m="pet">동료로 데려가기</button>') : ''}${i === KING ? '<button class="main" data-m="king">3단계 결투 시작</button>' : `<div class="go">${SUBS.map(k => `<button class="s-${k}" data-m="${k}">${SN[k]}<small>${SM[k]}</small></button>`).join('')}</div>`}<button class="ghost" data-m="x">닫기</button>`,
    { ...Object.fromEntries(SUBS.map(k => [k, () => start(k, i)])), king: () => start('king'), pet: () => { S.pet = i; save(); sfx.win(); map(); toast(`${mi(i)[0]}와 함께 가요`.replace(/(.)와 /, (_, c) => c + ((c.charCodeAt(0) - 44032) % 28 ? '과 ' : '와 '))); } }); }

  /* ---------- 가게 ---------- */
  function shop() {
    const c = S.coupons.filter(x => !x.used);
    show('shop', head('보상 가게') + `<div class="panel">${S.shop.map((x, i) => `<div class="item"><b>${esc(x.n)}</b><button data-a="buy" data-i="${i}" ${S.pts < x.c ? 'disabled' : ''}>${x.c}점</button></div>`).join('')}</div>
      <h2>내 쿠폰 ${c.length}장</h2><div class="panel">${c.length ? c.map(x => `<div class="item"><b>${esc(x.n)}</b><button class="ghost" data-a="use" data-t="${x.t}">사용하기</button></div>`).join('') : '<p class="dim">아직 없어요. 몬스터를 이겨 점수를 모아 보세요.</p>'}</div>
      <p class="dim">쿠폰은 보호자가 비밀번호를 눌러야 쓸 수 있어요.</p>`, 'scroll');
  }
  function buy(i) { const x = S.shop[i]; modal(`<p><b>${esc(x.n)}</b> 쿠폰을 ${x.c}점으로 바꿀까요?</p><button class="main" data-m="y">바꾸기</button><button class="ghost" data-m="n">아니요</button>`, { y: () => { if (S.pts < x.c) return; S.pts -= x.c; S.coupons.push({ n: x.n, t: Date.now(), used: 0 }); save(); sfx.win(); shop(); } }); }
  let tries = 0, until = 0;
  function pin(ok) {
    modal(`<label>보호자 비밀번호<input id="pp" type="password" inputmode="numeric" maxlength="4" autocomplete="off"></label><button class="main" data-m="y">확인</button><button class="ghost" data-m="n">닫기</button>`, { y: () => {
      if (Date.now() < until) { toast('잠시 뒤에 다시 해 주세요'); return false; }
      if ($('#pp').value !== D.pin) { $('#pp').value = ''; if (++tries >= 5) { tries = 0; until = Date.now() + 60000; } toast('비밀번호가 달라요'); return false; }
      tries = 0; setTimeout(ok);
    } });
  }

  /* ---------- 보호자 ---------- */
  function parent() {
    const w = week(), tot = x => x ? [...SUBS, 'hg', 'num', 'read', ...Object.keys(LS)].reduce((a, k) => a + (x[k] || 0), 0) / 60 : 0, mx = Math.max(SUBS.reduce((a, k) => a + S.goal[k], 0), ...w.map(x => tot(x[2]))), done = w.filter(x => x[2]?.done).length, d = today();
    const names = { ...Object.fromEntries(Object.entries(M()).map(([k, v]) => [k, v.name])), eng: '영어 낱말', ...(kid() ? {} : { sent: '영어 문장' }), hz: '한자', ...(kid() ? { hg: '한글 낱말', ...NUM.names, ...Object.fromEntries(Object.keys(LS).map(k => [k, LS[k].label])) } : { kw: '낱말 뜻' }) };
    const weak = Object.entries(S.words).filter(([, v]) => v.no > 0 && v.box < 3).sort((a, b) => b[1].no - a[1].no).slice(0, 10);
    show('parent', head(`${esc(S.nick)} 기록`) + `<div class="panel"><h2>오늘</h2><p>${SUBS.map(k => `${SN[k]} ${Math.floor(d[k] / 60)}분`).join(', ')}, ${kid() ? ['hg', 'num', ...Object.keys(LS)].map(k => `${SN[k]} ${Math.floor((d[k] || 0) / 60)}분`).join(', ') : `독서 ${Math.floor((d.read || 0) / 60)}분`} · ${d.n}문제 중 ${d.ok}개 정답</p>${kid() ? `<p>${Drive.report(d)}</p>` : ''}</div>
      <div class="panel"><h2>이번 주 (목표 달성 ${done}일)</h2><div class="days">${w.map(([, n, x]) => { const t = Math.round(tot(x)); return `<div class="${x?.done ? 'done' : ''}"><span>${t || ''}</span><i style="height:${t / mx * 78}px"></i><span>${n}</span></div>`; }).join('')}</div><p class="dim">막대는 공부한 분입니다. 노란색은 목표를 채운 날입니다.${done >= 5 ? ` 5일을 채웠습니다. 큰 보상: ${esc(S.big)}` : ''}</p></div>
      <div class="panel"><h2>과목별 실력</h2><table><tr><th>내용</th><th>푼 문제</th><th>정답률</th><th>단계</th></tr>${Object.entries(names).map(([k, n]) => { const t = S.topic[k]; return `<tr><td>${n}</td><td>${t?.n || 0}</td><td>${t?.n ? Math.round(t.ok / t.n * 100) + '%' : '-'}</td><td>${kid() ? (NUM.names[k] ? NUM.range(t?.lv) : M()[k] ? t?.lv || 1 : '-') : stepOf(M()[k] ? 'math' : k === 'eng' || k === 'sent' ? 'eng' : 'kor')}</td></tr>`; }).join('')}</table></div>
      ${kid() ? '' : `<div class="panel"><h2>문제 난이도</h2><div class="steps">${SUBS.map(k => `<div><b>${SN[k]}</b><span>${Array.from({ length: STEP.TOP }, (_, i) => `<i class="${i < stepOf(k) ? 'on' : ''}"></i>`).join('')}</span>${stepOf(k)}단계</div>`).join('')}</div><p class="dim" style="margin-top:10px">최근 10문제 중 8개를 맞히면 한 단계 어려워지고, 최근 8문제 중 4개 이상 틀리면 한 단계 쉬워집니다.</p></div>`}
      <div class="panel"><h2>자주 틀린 낱말</h2><p>${weak.length ? weak.map(([k]) => k.includes(':') ? k.split(':')[1] : `${k}(${byW[k]?.k || H[k]?.n || KHB[k]?.n || HGW[k]?.e || KW[k]?.z || ''})`).join(', ') : '아직 없습니다.'}</p><p class="dim">익힌 낱말 ${Object.entries(S.words).filter(([k, x]) => !k.includes(':') && x.box >= 3).length}개 / 만난 낱말 ${Object.keys(S.words).filter(k => !k.includes(':')).length}개</p></div>
      <div class="panel" style="display:grid;gap:10px"><h2>목표와 보상 바꾸기</h2>${SUBS.map(k => `<div class="row"><label for="g_${k}">${SN[k]} 하루 몇 분</label><input class="n" id="g_${k}" inputmode="numeric" maxlength="2" value="${S.goal[k]}"></div>`).join('')}
      ${S.shop.map((x, i) => `<div class="row"><input id="sn${i}" maxlength="16" value="${esc(x.n)}" aria-label="보상 이름 ${i + 1}"><input class="n" id="sc${i}" inputmode="numeric" maxlength="5" value="${x.c}" aria-label="점수 ${i + 1}"></div>`).join('')}
      <label>일주일에 5일 채우면 줄 큰 보상<input id="big" maxlength="20" value="${esc(S.big)}"></label><button class="main" data-a="savep">저장</button></div>
      <div class="row"><button class="ghost" data-a="mus">배경 음악 ${D.mus ? '켜짐' : '꺼짐'}</button><button class="ghost" data-a="reset">이 아이 기록 지우기</button></div><p class="dim">버전 ${VER} · 그림${kid() && window.Story?.count ? '과 동화 목소리는' : '은'} AI로 만들었습니다.${voice ? '' : ' 이 기기에는 영어 음성이 없어 듣기 문제가 나오지 않습니다.'}</p>`, 'scroll');
  }
  function saveP() {
    const n = (id, a, b) => { const v = Number($(id).value); return Number.isInteger(v) && v >= a && v <= b ? v : null; };
    const gs = SUBS.map(k => [k, n('#g_' + k, 1, 60)]), sh = S.shop.map((x, i) => ({ n: $(`#sn${i}`).value.trim(), c: n(`#sc${i}`, 1, 99999) }));
    if (gs.some(x => !x[1])) return toast('시간은 1에서 60 사이 숫자로 적어 주세요');
    if (sh.some(x => !x.n || !x.c)) return toast('보상 이름과 점수를 확인해 주세요');
    S.goal = Object.fromEntries(gs); S.shop = sh; S.big = $('#big').value.trim() || '큰 보상'; save(); parent(); toast('저장했어요');
  }

  /* ---------- 문제 고르기 ---------- */
  const again = q => { const c = JSON.stringify(q); return { ...q, make: () => { const x = JSON.parse(c); if (x.opts) x.opts = shuffle(x.opts); return x; } }; };
  const more = (us, sub) => kid() ? [] : us.filter(u => u.lv <= stepOf(sub)); // 단계에 닿으면 열리는 묶음
  const units = sub => LS[sub] ? [LS[sub].keys(k => S.words[C.lsId(sub, k)]?.box || 0).map(k => C.lsId(sub, k))] : sub === 'hg' ? HG.map(u => u.list.map(x => x.w)) : sub === 'eng' ? [...WORDS, ...more(EW, 'eng')].map(t => t.list.map(x => x.w)) : kid() ? Array.from({ length: 12 }, (_, i) => KH.slice(i ? 1 + i * 2 : 0, 3 + i * 2).map(x => x.c)) : [...HZ, ...more(HU, 'kor')].map(u => u.keys);
  function build(sub, w) {
    const box = S.words[w]?.box || 0, can = voice && D.snd;
    if (LS[sub]) return C.lsQ(sub, w.split(':')[1], box, B.power, !S.words[w]?.n);
    if (sub === 'hg') return C.hg(w, C.hgKind(box, B.power, vko && D.snd));
    if (kid()) return sub === 'eng' ? C.keng(w, can ? 'hear' : 'read') : C.kkor(w, B.power ? pick(['n2c', 'c2n']) : box === 0 ? 'hint' : pick(['n2c', 'c2n']));
    return sub === 'eng' ? C.engAt(w, box, stepOf('eng'), can) : C.korAt(w, box, stepOf('kor'));
  }
  function nextQ() {
    const due = B.again.findIndex(x => x.at <= B.n);
    if (due >= 0) { const x = B.again.splice(due, 1)[0]; return { ...x.make(), re: true, make: x.make }; }
    if (B.sub === 'num') return again(NUM.next(B, S.topic, D.snd && NUM.ready()));
    if (B.sub === 'math') {
      const T = M(), ks = Object.keys(T).filter(k => T[k].from <= B.top && k !== B.last);
      const wt = ks.map(k => { const t = S.topic[k]; return !t || t.n < 4 ? 3 : 1 + 4 * (1 - t.rec.reduce((a, b) => a + b, 0) / t.rec.length); });
      const one = () => { let r = Math.random() * wt.reduce((a, b) => a + b, 0), k = ks[0]; for (let i = 0; i < ks.length; i++) if ((r -= wt[i]) <= 0) { k = ks[i]; break; }
        return T[k].gen(Math.min(kid() ? 3 : STEP.TOP, (kid() ? S.topic[k]?.lv || 1 : STEP.topic(S, k)) + (B.power ? 1 : 0))); };
      const q = C.freshQ(S, 'math', one); B.last = q.topic; return again(q);
    }
    const US = units(B.sub), mine = new Set(US.flat()), dn = dnum(), known = Object.entries(S.words).filter(([w]) => mine.has(w) && !B.recent.includes(w));
    // 이번 판에 낸 낱말(used)은 다시 내지 않는다. 틀린 낱말은 위의 again 이 두 문제 뒤에 한 번 더 낸다
    const used = B.used ||= new Set(), seenW = B.sub + '-w', left = known.filter(([w]) => !used.has(w)), old = a => C.oldest(S, seenW, a.map(x => x[0])), take = w => { used.add(w); B.recent = [w, ...B.recent].slice(0, 4); return w; };
    if (B.power && !kid()) { const c = left.filter(([w, v]) => v.box >= 1 && (B.sub === 'eng' ? w.length >= 3 && w.length <= 8 : KW[w])); if (c.length) { const w = take(old(c)); return again(B.sub === 'eng' ? C.eng(w, 'spell') : C.kor(w, 'make')); } }
    if (B.sub === 'eng' && !kid()) { const lv = stepOf('eng'), o = SENT.filter(x => x.from <= B.top && (x.lv || 1) <= lv && !(S.seen?.sent || []).slice(-4).includes(x.q)), h = o.filter(x => x.lv); if (B.n > 2 && o.length && Math.random() < (lv > 3 ? .3 : .2)) { const q = C.oldest(S, 'sent', (h.length && Math.random() < .7 ? h : o).map(x => x.q)), x = o.find(x => x.q === q); return { ...C.sent(x), make: () => C.sent(x) }; } }
    const rev = left.filter(([, v]) => v.due <= dn).sort((a, b) => a[1].box - b[1].box), base = US.slice(0, 12), hard = US.slice(12), open = base.findIndex((_, i) => i >= B.top && base.slice(0, i + 1).flat().length >= 16) + 1 || 12, news = (B.news % 2 ? [...hard, ...base.slice(0, open)] : [...base.slice(0, open), ...hard]).flat().filter(w => !S.words[w]), cap = LS[B.sub]?.news || (kid() ? 2 : 4), lately = (S.seen?.[seenW] || []).slice(-12), stale = left.every(([w]) => lately.includes(w)); let w;
    // 단계가 올라 열린 어려운 낱말(hard)은 기본 낱말과 번갈아 배운다
    // 남은 낱말이 모두 방금 전에 본 것이면 되풀이하는 대신 새 낱말을 두 개까지 더 배운다
    if (!B.king && !(B.power && LS[B.sub]) && news.length && (B.news < cap && (!rev.length || B.n % 3 === 0) || stale && B.news < cap + 2)) { w = news[0]; B.news++; S.words[w] = { box: 0, due: dn, n: 0, no: 0 }; B.intro = w; }
    else w = rev.length ? old(rev.slice(0, 5)) : left.length ? old(left) : known.length ? old(known) : pick(US[0]);
    take(w); const mk = () => build(B.sub, w); return { ...C.freshQ(S, B.sub, mk), make: mk };
  }

  /* ---------- 전투 ---------- */
  function start(sub, i = Math.min(S.stage, 11)) {
    if (LS[sub]) { if (!D.snd) return modal(`<h2>소리를 켜고 할까요?</h2><p>${SN[sub]}는 잘 듣고 찾는 놀이예요.</p><button class="main" data-m="y">🔊 소리 켜고 시작</button><button class="ghost" data-m="n">나중에 하기</button>`.replace('알파벳는', '알파벳은'), { y: () => { D.snd = D.mus = true; save(); start(sub, i); } }); Clip.load(sub); }
    if (sub === 'num') NUM.load();
    if (sub === 'king') { if (S.stage < 12) return home(); i = KING; sub = SUBS[0]; }
    const king = i === KING, bs = isBoss(i), hp = king ? (kid() ? 36 : 90) + star(i) * (kid() ? 3 : 6) : kid() ? 14 + i + S.stars[i] * 2 + (bs ? 4 : 0) : 24 + i * 2 + S.stars[i] * 3 + (bs ? 8 : 0);
    B = { sub, i, top: Math.min(S.stage, 11), hp, max: hp, heart: 5, combo: 0, best: 0, orb: 0, power: false, n: 0, ok: 0, again: [], recent: [], news: 0, miss: [], sec: 0, lock: true, id: Math.random(), pet: S.pet, pt: S.pet >= 0 ? S.pet % 4 : -1, l0: level(), king, ph: 0, st0: kid() ? {} : Object.fromEntries(SUBS.map(k => [k, stepOf(k)])) }; B.om = B.pt === 1 ? 3 : 4; B.guard = B.pt === 2; music(bs ? 'boss' : 'fight');
    show('battle', `<div class="row"><button class="ghost" data-a="quit" aria-label="그만하기">✕</button><span class="chip" id="ht"></span><span class="chip" id="cb"></span></div>
      <div class="hp"><div class="row" style="font-weight:800;margin-bottom:4px"><span>${mi(i)[0]} <span class="gold">${'★'.repeat(star(i))}</span></span><span id="hn"></span></div><div class="track ${king ? 'three3' : ''}"><i id="hb"></i></div></div>
      <div class="stage"><i class="shade"></i><img class="mon ${aura(i)}" id="mon" src="${mimg(i)}" alt="${mi(i)[0]}">${B.pet >= 0 ? `<img class="pet" id="pet" src="${mimg(B.pet)}" alt="동료">` : ''}<img class="hero" id="hero" src="img/hero_ready.webp" alt=""></div>
      ${king ? '<div class="phs" id="phs"></div>' : ''}<div class="q" id="q" aria-live="polite"></div><div class="ans" id="ans"></div>
      <div class="pow"><span class="orbs" id="orbs"></span><button id="pw" data-a="pow">필살기</button></div>`, `bt b-${sub}`, bg(i));
    FX.mount($('.stage'), zone(i)); const boss = bs, id = B.id; hud();
    $('.stage').insertAdjacentHTML('beforeend', `<div class="ban ${boss ? 'boss' : ''}">${boss ? `<small>${king ? '최종대장 등장!' : '대장 등장!'}</small>` : ''}${mi(i)[0]}</div>`); $('#mon').classList.add('enter'); if (boss) { sfx.pow(); FX.thunder($('#mon')); FX.shake($('.sc'), true); }
    setTimeout(() => { if (B?.id !== id || view !== 'battle') return; $('.ban')?.remove(); $('#mon').classList.remove('enter'); ask(); }, boss ? 1700 : 1000);
  }
  // 마왕전: 체력 3분의 1마다 과목이 바뀐다
  const floorHp = () => B.king && B.ph < 2 ? B.max / 3 * (2 - B.ph) : 0;
  function phase() {
    B.ph++; B.sub = SUBS[B.ph]; B.again = []; B.last = null; B.lock = true; const id = B.id, up = B.heart < 5, last = B.ph === 2; if (up) B.heart++;
    const sc = $('.sc'); SUBS.forEach(k => sc.classList.toggle('b-' + k, k === B.sub)); $('#q').innerHTML = ''; $('#ans').innerHTML = ''; hud();
    if (last) { B.rage = true; $('#mon').classList.add('rage'); sc.classList.add('raging'); }
    $('.stage').insertAdjacentHTML('beforeend', `<div class="ban boss"><small>${last ? '마지막 단계!' : `${B.ph + 1}단계!`}${up ? ' 하트 +1' : ''}</small>${SN[B.sub]} ${SM[B.sub]}</div>`); sfx.pow(); FX.thunder($('#mon')); FX.shake(sc, true);
    setTimeout(() => { if (B?.id !== id || view !== 'battle') return; $('.ban')?.remove(); ask(); }, 1700);
  }
  function hud() {
    if (B.king) $('#phs').innerHTML = SUBS.map((k, j) => `<span class="s-${k} ${j === B.ph ? 'now' : j < B.ph ? 'won' : ''}">${j < B.ph ? '✓ ' : ''}${SN[k]}</span>`).join('');
    $('#ht').innerHTML = `<span style="color:var(--bad)">${'♥'.repeat(B.heart)}</span><span class="dim">${'♡'.repeat(5 - B.heart)}</span>${B.guard ? ' 🛡️' : ''}`; $('#cb').textContent = B.combo > 1 ? `${B.combo}연속!` : `${B.ok}개 정답`;
    $('#hn').textContent = `${B.hp} / ${B.max}`; $('#hb').style.width = B.hp / B.max * 100 + '%'; $('#orbs').innerHTML = Array.from({ length: B.om }, (_, i) => `<i class="${i < B.orb ? 'on' : ''}"></i>`).join('');
    const p = $('#pw'); p.disabled = B.orb < B.om || B.power || B.lock; p.className = B.orb >= B.om && !B.power ? 'on' : ''; p.textContent = B.power ? '필살기 문제! 맞히면 큰 공격' : B.orb >= B.om ? '필살기 쓰기' : `필살기까지 ${B.om - B.orb}개`;
  }
  const btn = v => { const m = /^(\d+)\/(\d+)$/.exec(v); return `<button data-a="ans" data-v="${esc(v)}" class="${v.length > 7 ? 'long' : ''} ${/^[가-힣]{4,}$/.test(v) ? 'w4' : ''}">${m ? C.frac(m[1], m[2]) : esc(v)}</button>`; };
  function ask() {
    B.intro = null; const q = B.q = nextQ();
    if (B.intro) {
      const w = B.intro, l = LS[B.sub], lk = l && w.split(':')[1], e = !l && byW[w], z = H[w] || KHB[w], g = B.sub === 'hg' && HGW[w], k = KW[w]; B.lock = true; hud(); $('#q').innerHTML = '<small>새 주문을 배워요</small>'; $('#ans').innerHTML = '';
      const body = l ? l.show(lk) : g ? `<div class="em">${g.e}</div><div class="en">${w}</div>` : e ? `<div class="em">${e.e}</div><div class="en">${e.w}</div><p>${e.k}</p>` : z ? `<div class="hz">${w}</div><p class="em sm">${/^\d/.test(z.e) ? '' : z.e}</p><div class="en">${z.n}</div>${H[w] ? `<p class="dim">${H[w].words.join(', ')}</p>` : ''}` : `<div class="en">${k.k}</div><p class="gold" style="font-size:26px">${k.z}</p><p>${k.d}</p><p class="dim">${[...k.z].filter(c => H[c]).map(c => `${c} ${H[c].n}`).join(', ')}</p>`;
      const talk = () => l ? Clip.play(B.sub, l.intro(lk)) : e ? say(e.w) : say(g ? w : z ? z.n : `${k.k}. ${k.d}`, true);
      modal(`<div class="new"><p class="gold">새 마법 주문!</p>${body}</div>${(l || (e ? voice : vko)) && D.snd ? '<button data-m="t">🔊 다시 듣기</button>' : ''}<button class="main" data-m="y">기억했어요</button>`, { t: () => { talk(); return false; }, y: () => put(q) }); talk(); save(); return;
    }
    put(q);
  }
  function put(q) {
    B.lock = false; B.t0 = Date.now(); $('#q').innerHTML = q.q + (kid() && q.ask && vko && D.snd ? `<button class="spk ask" data-ko="${esc(q.ask)}" aria-label="문제 다시 듣기">🔊</button>` : ''); const a = $('#ans');
    if (q.kind === 'spell') { B.typed = []; a.className = 'ans spell'; a.innerHTML = `<div class="slots">${[...q.ans].map(() => '<i></i>').join('')}</div><div class="tiles">${q.tiles.map((c, i) => `<button data-a="tile" data-i="${i}">${c}</button>`).join('')}</div>`; }
    else { a.className = `ans ${q.word ? 'word' : ''} ${q.list ? 'list' : ''} ${q.hanja ? 'hanja' : ''} ${q.big ? 'bigo' : ''} ${q.opts.length === 3 ? 'three' : ''}`; a.innerHTML = q.opts.map(btn).join(''); }
    hud(); if (q.clip) Clip.play(q.clip[0], [q.clip[1], q.clip[1]], .7); else if (q.clips) { if (D.snd) NUM.say(ac, q.clips); } else if (q.say) say(q.say); else if (q.ask && kid()) say(q.ask, true);
  }
  function tile(b) {
    if (B.lock || b.disabled) return; B.typed.push(b.textContent); b.disabled = true; sfx.tap(); $('.slots').children[B.typed.length - 1].textContent = b.textContent;
    if (B.typed.length === B.q.ans.length) answer(B.typed.join(''));
  }
  function record(q, ok, sec) {
    const d = today(); d[q.sub] = (d[q.sub] || 0) + sec; d.n++; if (ok) d.ok++; if (B) B.sec += sec;
    if (ok && B && kid()) { const l = d.lq ||= {}; l[q.sub] = (l[q.sub] || 0) + 1; } // 자동차 게임의 오늘 공부: 전투에서 맞힌 문제 수
    const t = S.topic[q.topic] ||= { n: 0, ok: 0, rec: [], lv: 1, run: [] }; t.n++; if (ok) t.ok++; t.rec = [...t.rec, ok ? 1 : 0].slice(-10); t.run = [...t.run, ok ? 1 : 0].slice(-6);
    if (B && !kid() && !q.re && SUBS.includes(q.sub)) { const up = STEP.mark(S, q.sub, ok); if (up) { (B.up ||= {})[q.sub] = stepOf(q.sub); if (up > 0) toast(`${SN[q.sub]} ${stepOf(q.sub)}단계로 올라갔어요!`); } }
    const top = NUM.names[q.topic] ? NUM.max : kid() && M()[q.topic] ? 3 : 0; if (top) { const s = t.run.reduce((a, b) => a + b, 0); if (t.run.length >= 6 && s >= 5 && t.lv < top) { t.lv++; t.run = []; if (top === NUM.max) toast(`와! 이제 ${NUM.range(t.lv)}까지 나와요`); } else if (t.run.length >= 5 && s <= 2 && t.lv > 1) { t.lv--; t.run = []; } }
    if (q.w) { const w = S.words[q.w] ||= { box: 0, due: 0, n: 0, no: 0 }; w.n++; if (!ok) { w.no++; delete w.fix; w.box = 0; w.due = dnum(); } else if (!q.re && w.due <= dnum()) { w.box = Math.min(5, w.box + 1); w.due = dnum() + DAYBOX[w.box]; } }
    if (ok) S.xp += q.re ? 5 : 10; if (B && !kid()) globalThis.ARENA?.learn(q, ok);
    if (!d.done && SUBS.every(k => met(d, k))) { d.done = true; S.pts += 100; if (B) B.bonus = true; else toast('오늘 목표 완료! 보너스 +100점'); }
    save();
  }
  function answer(v, b) {
    if (B.lock) return; B.lock = true; const q = B.q, ok = v === q.ans, id = B.id, sec = Math.min(40, (Date.now() - B.t0) / 1000), st = $('.stage'); B.n++; const turn = B.n; record(q, ok, sec);
    const later = (f, ms) => setTimeout(() => { if (B && B.id === id && view === 'battle') f(); }, ms);
    if (q.kind !== 'spell') $('#ans').querySelectorAll('button').forEach(x => { if (x.dataset.v === q.ans) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
    if (ok) {
      B.ok++; B.combo++; B.best = Math.max(B.best, B.combo); const big = B.power, dm = (big ? 6 : B.combo >= 3 ? 3 : 2) + (B.pt === 3 ? 1 : 0) + Math.min(3, Math.floor((B.l0 - 1) / 5)); B.power = false; if (!big) B.orb = Math.min(B.om, B.orb + 1);
      const fl = floorHp(); B.hp = Math.max(fl, B.hp - dm); const turnPh = fl > 0 && B.hp === fl; if (B.pt === 0 && B.combo % 5 === 0 && B.heart < 5) { B.heart++; toast(`${mi(B.pet)[0]}의 회복! 하트 +1`); }
      const rage = !B.king && B.i % 4 === 3 && !B.rage && B.hp > 0 && B.hp <= B.max / 2; if (rage) B.rage = true; big ? sfx.pow() : sfx.ok(); if (q.done) $('#q').innerHTML = q.done; if (q.clip) Clip.play(q.clip[0], [q.clip[1]]); else if (q.clips) { if (D.snd) NUM.say(ac, [q.ans]); } else if (q.koAfter) say(q.koAfter, true); else if (q.after) say(q.after); else if (q.kind === 'spell') byW[q.w] ? say(q.w) : say(q.w, true);
      $('#hero').src = 'img/hero_cast.webp'; $('#hero').classList.add('cast'); if ($('#pet')) { $('#pet').classList.add('cast'); if (B.pt === 3) FX.cast($('#pet'), $('#mon'), 'pow', 0, () => {}); }
      if (big) { st.classList.add('dark'); FX.thunder($('#mon')); }
      FX.cast($('#hero'), $('#mon'), big ? 'pow' : q.sub, B.combo, () => { if (!B || B.id !== id || B.n !== turn || !B.lock || B.past === turn || view !== 'battle') return; const dead = !B.hp; $('#mon').classList.add(dead ? 'die' : 'hit'); FX.shake($('.sc'), big || dead); if (rage) { $('#mon').classList.add('rage'); $('.sc').classList.add('raging'); FX.thunder($('#mon')); toast(`${mi(B.i)[0]} 분노! 이기면 보너스 +10점`); } if (dead) { FX.slow(.35); FX.burst($('#mon'), 'pow', 140); }
        st.insertAdjacentHTML('beforeend', `<div class="dmg ${big ? 'huge' : ''}">${dm}${B.combo > 2 ? `<small>${B.combo}연속!</small>` : ''}</div>`); hud(); });
      later(() => { B.past = turn; document.querySelectorAll('.dmg').forEach(x => x.remove()); st.classList.remove('dark'); $('#mon').classList.remove('hit'); $('#hero').classList.remove('cast'); $('#pet')?.classList.remove('cast'); $('#hero').src = 'img/hero_ready.webp'; turnPh ? phase() : B.hp ? ask() : end(true); }, B.hp ? (big ? 1600 : 1150) : 1900);
    } else {
      const g = B.guard; if (g) { B.guard = false; toast(`${mi(B.pet)[0]}의 방어! 하트를 지켰어요`); } else B.heart--; B.combo = 0; B.power = false; sfx.no(); navigator.vibrate?.(120); $('#mon').classList.add('lunge'); setTimeout(() => { if (B?.id === id && view === 'battle') { FX.burst($('#hero'), 'hurt', 30); FX.shake($('.sc')); $('.sc').classList.add('hurt'); } }, 200); if (!B.miss.some(x => x.why === q.why)) B.miss.push(q); B.again.push({ at: B.n + 2, make: q.make }); hud();
      later(() => { $('.sc').classList.remove('hurt'); $('#mon').classList.remove('lunge'); $('.sc').insertAdjacentHTML('beforeend', `<div class="panel why" role="dialog"><h2>괜찮아요, 이렇게 풀어요</h2><p>${q.why}</p><button class="main" data-a="next">알겠어요</button></div>`); if (q.clip) Clip.play(q.clip[0], LS[q.sub].intro(q.clip[1])); else if (q.clips) { if (D.snd) NUM.say(ac, ['ans', q.ans]); } else if (byW[q.w]) say(q.w); else if (kid()) say(q.why.replace(/<br>/g, ', ').replace(/<[^>]+>|[^가-힣a-zA-Z0-9 .,!?+−×÷]/g, ''), true); }, 700);
    }
  }
  function next() { $('.why')?.remove(); B.heart > 0 ? ask() : end(false); }
  function usePow() { if (B.lock || B.orb < B.om || B.power) return; B.orb = 0; B.power = true; sfx.pow(); if (B.q.re) B.again.push({ at: B.n, make: B.q.make }); ask(); }
  function askQuit() { modal(`<p>전투를 그만할까요? 푼 문제 기록은 남아요.</p><button class="main" data-m="n">계속하기</button><button class="ghost" data-m="y">그만하기</button>`, { y: home }); }
  function end(win) {
    const d = today(), { i } = B, first = win && i === S.stage; let p = win ? (d.done && !B.bonus ? 5 : 20) : 5; if (win && B.heart === 5) p += 5; if (win && B.rage) p += 10; const joined = win && star(i) === 0, l1 = level(), awake = win && (star(i) === 2 || star(i) === 4), king = i === KING; if (king && joined) p += 100;
    if (win) { d.wins++; S.stars[i] = Math.min(5, star(i) + 1); if (first && !king) S.stage++; sfx.win(); } if (joined && S.pet < 0) S.pet = i; S.pts += p; save(); music('calm');
    const boss = first && !king && i % 4 === 3, b = B; view = 'result';
    show('result', `<h1>${win ? `${mi(i)[0]} 격파!` : '조금만 쉬고 다시 해요'}</h1><div class="duo"><img src="img/hero_${win ? 'win' : 'tired'}.webp" alt="">${joined ? `<img class="join" src="${mimg(i)}" alt="">` : ''}</div>
      <div class="panel"><p class="gold" style="font-size:24px;font-weight:900">+${p}점</p><p>${b.n}문제 중 ${b.ok}개 정답 · 최고 ${b.best}연속</p>${l1 > b.l0 ? `<p class="lvup">레벨 업! ${l1} <small>${title(l1)}</small></p>` : ''}${Object.entries(b.up || {}).filter(([k, v]) => v > b.st0[k]).map(([k, v]) => `<p class="gold"><b>${SN[k]} ${v}단계</b>로 올라갔어요! 이제 더 어려운 문제가 나와요</p>`).join('')}${joined ? `<p><b>${mi(i)[0]}</b>, 이제 우리 편! <span class="dim">(${pw(i)[0]} 동료)</span></p>` : ''}${awake ? `<p class="gold">${S.stars[i] === 5 ? `별 5개! 전설의 ${mi(i)[0]}!` : `별 3개! ${mi(i)[0]} 각성!`}</p>` : ''}${b.bonus ? '<p class="gold">오늘 목표 완료! 보너스 +100점</p>' : ''}${boss ? `<p>${i < 11 ? `${PLACE[(i + 1) / 4]}이(가) 열렸어요!`.replace(/(.)이\(가\)/, (_, c) => c + ((c.charCodeAt(0) - 44032) % 28 ? '이' : '가')) : iga(`하늘이 어두워졌어요. 최종대장 ${mi(KING)[0]}이(가) 깨어났어요!`)}</p>` : ''}${king && joined ? `<p class="gold"><b>최종대장까지 이겼어요!</b> 처음 이긴 보너스 +100점이 들어 있어요.</p>` : ''}</div>
      ${b.miss.length ? `<div class="panel" style="text-align:left"><h2>다시 볼 문제</h2>${b.miss.map(q => `<p style="margin-top:10px;line-height:1.5">${q.sub === 'math' ? `<b>${q.q.replace(/<span class="two">.*?<\/span><b>\+<\/b>.*?<\/span><\/span>|<span class="(bar|cnt)">.*?<\/span>/, '').replace(/<[^>]+>/g, ' ')}</b> <b class="gold">${q.ans}</b><br>` : ''}${q.why}</p>`).join('')}</div>` : ''}
      ${d.done ? '<p class="dim">오늘 공부는 다 했어요. 눈도 쉬게 해 주세요.</p>' : ''}${kid() ? Drive.after(b.sub) : ''}<button class="main" data-a="start" data-s="${king || boss && i === 11 ? 'king' : b.sub}">${boss && i === 11 ? '최종대장에게 도전' : win && !king ? '다음 전투' : '다시 도전'}</button><button class="ghost" data-a="home">처음으로</button>`, 'scroll res', bg(i));
    if (win) { FX.mount($('.sc'), zone(i)); FX.burst($('.duo'), 'pow', 120); }
    B = null;
  }

  /* ---------- 누르기 ---------- */
  document.addEventListener('click', e => {
    if (e.target.closest('[data-num]')) return B?.q?.clips && D.snd && NUM.say(ac, B.q.clips); const s = e.target.closest('[data-say]'); if (s) return say(s.dataset.say); const ko = e.target.closest('[data-ko]'); if (ko) return say(ko.dataset.ko, true);
    if (e.target.closest('[data-clip]')) { const c = B?.q?.clip; if (c && !B.lock) Clip.play(c[0], [c[1]]); return; }
    const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const a = b.dataset.a;
    ({ home, map, shop, story: () => Story.list(), next, ans: () => answer(b.dataset.v, b), tile: () => tile(b), start: () => { sfx.tap(); start(b.dataset.s); }, mon: () => mon(+b.dataset.i), buy: () => buy(+b.dataset.i), pow: usePow, quit: askQuit,
      use: () => pin(() => { const c = S.coupons.find(x => String(x.t) === b.dataset.t); if (c) c.used = Date.now(); save(); shop(); toast('쿠폰을 썼어요'); }), parent: () => pin(parent), savep: saveP, who, mute: () => { D.snd = !D.snd; D.mus = D.snd; save(); mode = ''; home(); }, mus: () => { D.mus = !D.mus; save(); mode = ''; clearInterval(mt); mt = 0; music('calm'); parent(); }, lv: () => { pickLv = b.dataset.l; document.querySelectorAll('[data-a=lv]').forEach(x => { x.classList.toggle('main', x === b); x.setAttribute('aria-pressed', x === b); }); },
      reset: () => modal(`<p><b>${esc(S.nick)}</b>의 점수, 도감, 공부 기록을 모두 지울까요? 되돌릴 수 없어요.</p><button class="main" data-m="n">그대로 두기</button><button class="ghost" data-m="y">모두 지우기</button>`, { y: () => { S = D.kids[D.cur] = fresh(S.nick, S.lv); save(); home(); toast('기록을 지웠어요'); } }),
      setup: () => { const n = $('#nick').value.trim(), p = $('#pin')?.value; if (!n) return toast('별명을 적어 주세요'); if (!pickLv) return toast('학습 수준을 골라 주세요'); if (!D.pin && !/^\d{4}$/.test(p)) return toast('비밀번호는 숫자 4자리로 정해 주세요'); if (!D.pin) D.pin = p; D.kids.push(fresh(n, pickLv)); D.cur = D.kids.length - 1; S = D.kids[D.cur]; save(); navigator.storage?.persist?.(); home(); } })[a]?.();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pp') $('#modal .main').click(); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  // 다른 파일(도서관 등)에서 쓰는 통로
  window.MW = { show, head, save, say, modal, closeM, toast, home, music, sfx, esc, today, dkey, dnum, record, beep, get voice() { return voice; }, get S() { return S; }, get D() { return D; }, get view() { return view; }, set view(v) { view = v; }, get ac() { return ac; } };
  home();
})();
