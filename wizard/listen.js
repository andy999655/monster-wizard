// 잘 듣고 찾기 (둘째 앱): 알파벳(abc)과 받침 없는 글자·낱말(ga). 소리는 listen/abc.mp3, ga.mp3, 자르는 시간은 listen-data.js
(root => {
  const { pick, shuffle } = root.C;
  /* ---------- 알파벳 ---------- */
  const AW = `apple🍎 bear🐻 cat🐱 dog🐶 egg🥚 fish🐟 grapes🍇 hat🎩 ice🧊 juice🧃 key🔑 lion🦁 moon🌙 nose👃 octopus🐙 pig🐷 queen👸 rabbit🐰 sun☀️ tiger🐯 umbrella☂️ violin🎻 watch⌚ fox🦊 yoyo🪀 zebra🦓`.split(' ')
    .map((x, i) => { const w = x.match(/^[a-z]+/)[0]; return { k: String.fromCharCode(65 + i), w, e: x.slice(w.length) }; }), AB = Object.fromEntries(AW.map(x => [x.k, x]));
  // 소리가 비슷한 것과 모양이 비슷한 것. 처음에는 함께 내지 않고, 익숙해지면 일부러 함께 낸다
  const NEAR = ['BVPDTEGCZ', 'MN', 'AKJH', 'FSX', 'IY', 'QU', 'LR', 'OQ'], LOOK = ['BDPQ', 'MNUW', 'IJL', 'VWY', 'CEO', 'FT', 'HN', 'GQ'];
  const has = (g, a, b) => g.some(s => s.includes(a) && s.includes(b));
  /* ---------- 받침 없는 글자 ---------- */
  const CON = [0, 2, 3, 5, 6, 7, 9, 11, 12, 14, 15, 16, 17, 18], row = v => CON.map(c => String.fromCharCode(44032 + c * 588 + v * 28)), half = a => [a.slice(0, 7), a.slice(7)];
  const GL = [...[0, 20, 8, 13, 4].flatMap(v => half(row(v))), [...'야여요유'], [...'그드스으크트']], LET = GL.flat(), isL = new Set(LET); // ㅏ ㅣ ㅗ ㅜ ㅓ ㅡ 차례. 느, 므처럼 낱말에 드물고 혼자 들으면 흐린 글자는 뺐다
  const GW = `바다🌊 사자🦁 나비🦋 다리🦵 바지👖 가지🍆 기차🚂 치마👗 모자🧢 오리🦆 포도🍇 고기🥩 하마🦛 기타🎸 파티🎉 지도🗺️ 도토리🌰 모기🦟 바나나🍌 피자🍕 토마토🍅 나무🌳 구두👞 고추🌶️ 오이🥒 우주🌌 지구🌍 주사💉 나사🔩 아기👶 쿠키🍪 카누🛶 고구마🍠 피아노🎹 소나무🌲 거미🕷️ 버터🧈 커피☕ 너구리🦝 어머니👩 아버지👨 여우🦊 우유🥛 요리사👨‍🍳 야자나무🌴 버스🚌 주스🧃 카드🃏 포크🍴 하트❤️ 스키🎿 마스크😷 라디오📻 트로피🏆 오토바이🏍️`.split(' ')
    .map(x => { const w = x.match(/^[가-힣]+/)[0]; return { w, e: x.slice(w.length) }; }), GB = Object.fromEntries(GW.map(x => [x.w, x]));
  const cut = s => { const n = s.charCodeAt(0) - 44032; return [Math.floor(n / 588), Math.floor(n % 588 / 28)]; };
  const TWIN = [[0, 15], [3, 16], [7, 17], [12, 14], [14, 9], [2, 6], [11, 18]], VT = [[0, 4], [8, 13], [13, 18], [4, 8], [4, 18], [2, 0], [6, 4], [12, 8], [17, 13]], two = (T, a, b) => T.some(t => t.includes(a) && t.includes(b));
  // 귀로 듣고 헷갈리기 쉬운 글자(가와 카, 고와 구)는 한 문제에 함께 내지 않는다
  const close = (a, b) => { const [c, v] = cut(a), [d, w] = cut(b); return (c === d || two(TWIN, c, d)) && (v === w || two(VT, v, w)); };

  const spk = '<button class="spk lsn" data-clip aria-label="다시 듣기">🔊</button>', id = (s, k) => `${s}:${k}`;
  const LS = {
    abc: {
      name: '알파벳', label: '알파벳 듣기', magic: '별빛 마법', keys: () => AW.map(x => x.k), total: 26, news: 4,
      show: k => `<div class="em">${AB[k].e}</div><div class="en abc">${k} ${k.toLowerCase()}</div><p class="dim">${AB[k].w}</p>`, intro: k => [k, AB[k].w],
      q(k, box, hard, first) {
        const low = !first && Math.random() < .5, all = AW.map(x => x.k).filter(x => x !== k), tough = hard || box >= 2, f = c => low ? c.toLowerCase() : c;
        const o = tough ? [...shuffle(all.filter(x => has(low ? LOOK : NEAR, x, k))).slice(0, 1), ...shuffle(all)] : shuffle(all.filter(x => !has(NEAR, x, k) && !has(LOOK, x, k)));
        return { q: `${spk}<small>${low ? '소문자' : '대문자'}를 찾아요</small>`, ans: f(k), opts: shuffle([k, ...[...new Set(o)].slice(0, 2)]).map(f), done: `<span class="en abc">${k} ${k.toLowerCase()}</span><small>${AB[k].e} ${AB[k].w}</small>`, why: `<b class="abc">${k} ${k.toLowerCase()}</b> ${AB[k].e} ${AB[k].w}<br>큰 글자는 ${k}, 작은 글자는 ${k.toLowerCase()}예요.` };
      }
    },
    ga: {
      name: '가나다', label: '받침 없는 글자 듣기', magic: '꽃잎 마법', total: LET.length + GW.length, news: 4,
      // 글자를 하나씩 배우고, 낱말에 든 글자를 모두 맞혀 본 다음에 그 낱말이 나온다
      keys: box => { const ok = c => !isL.has(c) || box(c) >= 1; return [...GW.filter(x => [...x.w].every(ok)).map(x => x.w), ...LET]; },
      show: k => GB[k] ? `<div class="em">${GB[k].e}</div><div class="en">${k}</div>` : `<div class="hz ga">${k}</div>`, intro: k => [k, k],
      q(k, box, hard) {
        const w = GB[k], tough = hard || box >= 2; let o;
        if (w) { const s = shuffle(GW).map(x => x.w).filter(x => x !== k), like = s.filter(x => [...x].some(c => k.includes(c))), len = s.filter(x => x.length === k.length); o = tough ? [...like.slice(0, 1), ...len, ...s] : [...len.filter(x => !like.includes(x)), ...s]; }
        else { const [c, v] = cut(k), s = shuffle(LET).filter(x => x !== k), far = s.filter(x => !close(x, k)), same = far.filter(x => cut(x)[1] === v), con = far.filter(x => cut(x)[0] === c); o = tough ? [...con.slice(0, 1), ...same, ...far] : [...same, ...far]; }
        return { word: w ? 1 : 0, q: `${spk}<small>${w ? '낱말을' : '글자를'} 찾아요</small>`, ans: k, opts: shuffle([k, ...[...new Set(o)].slice(0, 2)]), done: w ? `<span class="em sm">${w.e}</span><span class="en">${k}</span>` : `<span class="en">${k}</span>`, why: w ? `${w.e} <b>${k}</b>` : `이 글자는 <b>${k}</b>예요. 다시 들어 봐요.` };
      }
    }
  };
  // 기록 이름 앞에 과목을 붙여 다른 과목의 같은 낱말(나비 등)과 섞이지 않게 한다
  const lsQ = (s, k, box, hard, first) => ({ topic: s, sub: s, w: id(s, k), big: 1, clip: [s, k], ...LS[s].q(k, box, hard, first) });
  Object.assign(root.C, { LS, lsQ, lsId: id, LSD: { AW, LET, GW, close } });

  /* ---------- 소리 ---------- */
  if (typeof window === 'undefined') return;
  let ctx = null, have = '', buf = null, src = null, job = 0;
  const load = async s => { if (have === s && buf) return buf; const r = await fetch(`listen/${s}.mp3?v=${CLIPS[s].v}`); if (!r.ok) throw 0; const b = await ctx.decodeAudioData(await r.arrayBuffer()); have = s; return buf = b; };
  const stop = () => { job++; try { src?.stop(); } catch {} src = null; };
  // 이름들을 차례로 들려준다. gap 은 사이에 쉬는 초
  async function play(s, names, gap = .45) {
    stop(); const me = job; ctx ||= new (window.AudioContext || webkitAudioContext)(); ctx.resume().catch(() => {});
    try { const b = await load(s); for (const n of names) { if (me !== job) return; const [a, d] = CLIPS[s].at[n]; await new Promise(ok => { src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.onended = ok; src.start(0, a, d); }); if (me === job) await new Promise(ok => setTimeout(ok, gap * 1000)); } return true; }
    catch { if (me === job) window.MW?.toast('소리를 불러오지 못했어요'); return false; }
  }
  window.Clip = { play, stop, load: s => { ctx ||= new (window.AudioContext || webkitAudioContext)(); return load(s).catch(() => {}); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
})(typeof window === 'undefined' ? globalThis : window);
