// 같은 문제 되풀이 막기. 문제를 내는 모든 놀이가 함께 쓴다.
// seen 은 최근에 낸 것의 목록(뒤가 최근)이고 S.seen[이름] 에 저장해 다음 판, 다음 날에도 이어진다. 없으면 빈 목록에서 시작한다.
//   C.freshQ(S, 'math', () => 문제)   새 문제가 나올 때까지 다시 만들고, 다 본 것뿐이면 가장 오래전에 본 것을 낸다
//   C.oldest(S, 'eng-w', 목록)         목록에서 가장 오래전에 낸 것을 고른다 (안 낸 것이 먼저)
(root => {
  const { shuffle } = root.C, KEEP = 80, TRY = 40;
  const list = (S, name) => (S.seen ||= {})[name] ||= [];
  const mark = (a, k) => { const i = a.indexOf(k); if (i >= 0) a.splice(i, 1); a.push(k); if (a.length > KEEP) a.shift(); };
  // 그림만 바뀐 같은 문제는 같은 것으로 본다. 물음이 늘 같은 '가장 큰 수'는 보기까지 견준다
  function qkey(q) {
    const t = q.q.replace(/<i>[^<]*<\/i>/g, '#').replace(/<i class="(\w*)">[^<]*<\/i>/g, '$1.').replace(/data-say="([^"]*)"[^>]*>/g, '>$1').replace(/<[^>]+>/g, ' ');
    const s = [q.topic, q.kind || '', t, q.ans, /가장 큰/.test(t) ? q.opts.slice().sort() : ''].join('|');
    let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36);
  }
  function freshQ(S, name, make) {
    const a = list(S, name); let best, bk, bi = Infinity;
    for (let n = 0; n < TRY && bi >= 0; n++) { const q = make(), k = qkey(q), i = a.indexOf(k); if (i < bi) { best = q; bk = k; bi = i; } }
    mark(a, bk); return best;
  }
  function oldest(S, name, items) {
    const a = list(S, name), w = shuffle(items).reduce((x, y) => a.indexOf(y) < a.indexOf(x) ? y : x); mark(a, w); return w;
  }
  Object.assign(root.C, { qkey, freshQ, oldest });
})(typeof window === 'undefined' ? globalThis : window);
