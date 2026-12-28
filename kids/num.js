// 숫자 놀이 (둘째 앱): 다음 수 맞히기와 듣고 숫자 찾기. 잘 맞히면 1~10, 1~20, 1~50, 1~100 으로 넓어진다
(root => {
  const { R, pick, shuffle } = root.C, MAX = [10, 20, 50, 100], top = lv => MAX[Math.min(MAX.length, lv || 1) - 1], D = ' 일이삼사오육칠팔구';
  const kr = n => n === 100 ? '백' : (n > 19 ? D[Math.floor(n / 10)] : '') + (n > 9 ? '십' : '') + (n % 10 ? D[n % 10] : '');
  const names = { numseq: '다음 숫자', numfind: '듣고 숫자 찾기' };
  // 새로 열린 범위의 수가 더 자주 나온다
  const draw = (lv, lo, hi) => { const old = lv > 1 ? top(lv - 1) : 0; return Math.random() < .7 && old + 1 <= hi ? R(Math.max(lo, old + 1), hi) : R(lo, hi); };
  function three(a, max, ds) {
    const s = new Set([a]), add = d => { if (s.size < 3 && d >= 1 && d <= max) s.add(d); };
    ds.forEach(add); shuffle([1, -1, 2, -2, 3, -3]).forEach(d => add(a + d)); return shuffle([...s]).map(String);
  }
  const strip = a => { const s = Math.floor((a - 1) / 10) * 10; return `<span class="n-strip">${Array.from({ length: 10 }, (_, i) => `<i class="${s + i + 1 === a ? 'on' : ''}">${s + i + 1}</i>`).join('')}</span>`; };
  const swap = n => n > 9 && n < 100 ? (n % 10) * 10 + Math.floor(n / 10) : 0;
  const base = { sub: 'num', big: 1 };

  function seq(lv, power) {
    const max = top(lv); let a = draw(lv, 4, max);
    if (power && max > 10) { a = R(1, max / 10 - 1) * 10 + R(0, 2); if (a < 4) a = 11; } // 필살기는 십의 자리가 바뀌는 곳
    const p = [a - 3, a - 2, a - 1], far = a > 10 ? shuffle([a + 10, a - 10]) : [];
    return { ...base, topic: 'numseq', q: `<span class="n-top"><small>다음에 올 숫자는?</small><button class="spk" data-num aria-label="문제 다시 듣기">🔊</button></span><span class="n-row">${p.map(x => `<b>${x}</b>`).join('')}<b class="hole">?</b></span>`,
      clips: [...p.map(String), 'next'], ans: String(a), opts: three(a, max, shuffle([a + 1, ...far.slice(0, 1), a + 2])), why: `${strip(a)}하나씩 커져요. <b>${a - 1}</b> 다음은 <b class="gold">${a}</b>(${kr(a)})!` };
  }
  function find(lv) {
    const max = top(lv), a = draw(lv, 1, max), w = swap(a), near = shuffle([a + 1, a - 1, a + 10, a - 10]);
    return { ...base, topic: 'numfind', q: `<button class="spk n-ear" data-num aria-label="숫자 다시 듣기">🔊</button><small>잘 듣고 숫자를 찾아요</small>`,
      clips: ['find', String(a), String(a)], ans: String(a), opts: three(a, max, w && w !== a && w <= max ? [w, ...near] : near), why: `${strip(a)}이 숫자가 <b class="gold">${a}</b>(${kr(a)})예요.` };
  }
  // 두 놀이를 번갈아 낸다. 소리를 못 내면 다음 수 맞히기만 낸다
  function next(B, topic, can) {
    const kind = B.power ? 'numseq' : can && B.last !== 'numfind' ? 'numfind' : 'numseq', lv = topic[kind]?.lv || 1; B.last = kind; let q;
    for (let i = 0; i < 12; i++) { q = kind === 'numseq' ? seq(B.power && lv < MAX.length ? Math.max(2, lv) : lv, B.power) : find(lv); if (!B.recent.includes(q.ans)) break; }
    B.recent = [q.ans, ...B.recent].slice(0, 4); return q;
  }

  /* ---------- 목소리: 짧은 mp3 묶음에서 필요한 것만 꺼내 이어 들려준다 ---------- */
  let data = null, job = null, on = [], turn = 0, free = 0; const made = {};
  const load = () => job ||= fetch('num/voice.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { data = b; }).catch(() => { job = null; });
  const hush = () => { turn++; free = 0; on.forEach(s => { try { s.stop(); } catch {} }); on = []; };
  async function say(ac, list) {
    if (!ac || !data) return; const one = list.length === 1, wait = free > ac.currentTime ? free : 0; if (one || !wait) hush(); const me = ++turn; // 정답 소리는 끊지 않고 다음 문제를 잇는다
    let bufs; try { bufs = await Promise.all(list.map(k => made[k] ||= ac.decodeAudioData(data.slice(root.NUMV[k][0], root.NUMV[k][0] + root.NUMV[k][1])))); } catch { return; }
    if (me !== turn) return; let t = Math.max(ac.currentTime + .05, one ? 0 : Math.min(wait, ac.currentTime + 1));
    bufs.forEach((b, i) => { const s = ac.createBufferSource(); s.buffer = b; s.connect(ac.destination); s.start(t); on.push(s); t += b.duration + (list[i] === 'find' ? .15 : list[i] === 'ans' ? 0 : .22); });
    free = one ? t : 0;
  }
  const range = lv => `1~${top(lv)}`, label = t => `${range(Math.max(t.numseq?.lv || 1, t.numfind?.lv || 1))} 놀이`;
  root.NUM = { max: MAX.length, names, range, label, next, seq, find, kr, load, ready: () => !!data, say, hush };
})(typeof window === 'undefined' ? globalThis : window);
