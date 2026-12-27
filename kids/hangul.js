// 유치원 한글 낱말: 받침 없는 쉬운 글자부터 차례로
(root => {
  const { pick, shuffle } = root.C;
  const HG = `쉬운 글자|나비🦋 오리🦆 사자🦁 포도🍇 기차🚂 모자🧢
맛있는 것|바나나🍌 우유🥛 치즈🧀 고구마🍠 피자🍕 토마토🍅
동물 친구|토끼🐰 고래🐳 여우🦊 거미🕷️ 돼지🐷 하마🦛
탈것|버스🚌 자전거🚲 택시🚕 소방차🚒 비행기✈️ 로켓🚀
하늘과 날씨|구름☁️ 우산☂️ 번개⚡ 무지개🌈 눈사람⛄ 별⭐
몸에 걸치는 것|가방🎒 양말🧦 장갑🧤 신발👟 안경👓 왕관👑
과일과 채소|사과🍎 딸기🍓 수박🍉 당근🥕 레몬🍋 옥수수🌽
숲과 바다|상어🦈 문어🐙 펭귄🐧 거북이🐢 호랑이🐯 다람쥐🐿️
집 안 물건|의자🪑 시계⏰ 침대🛏️ 열쇠🔑 촛불🕯️ 빗자루🧹
놀이|풍선🎈 연필✏️ 로봇🤖 선물🎁 축구공⚽ 피아노🎹
간식|빵🍞 사탕🍬 달걀🥚 햄버거🍔 초콜릿🍫 아이스크림🍦
이야기 나라|유령👻 요정🧚 공룡🦖 보석💎 마법사🧙 외계인👽`.split('\n').map(l => {
    const [name, ws] = l.split('|');
    return { name, list: ws.split(' ').map(x => { const w = x.match(/^[가-힣]+/)[0]; return { w, e: x.slice(w.length) }; }) };
  });
  const all = HG.flatMap(u => u.list), HGW = Object.fromEntries(all.map(x => [x.w, x])), syl = [...new Set(all.flatMap(x => [...x.w]))];
  const others = (ok, n) => shuffle(all).filter(ok).slice(0, n);

  function hg(w, kind) {
    const x = HGW[w], b = { topic: 'hg', sub: 'hg', w, big: 1, koAfter: w, why: `${x.e} <b>${w}</b>` }, o = others(y => y.w !== w, 2);
    // 글자를 읽는 문제에서는 낱말을 소리로 들려주지 않는다. 들려주면 읽지 않고도 맞힌다
    if (kind === 'read') return { ...b, q: `<span class="en">${w}</span>`, ask: '글자를 읽고 그림을 찾아요', ans: x.e, opts: shuffle([x.e, ...o.map(y => y.e)]) };
    if (kind === 'name') return { ...b, word: 1, q: `<span class="em">${x.e}</span>`, ask: '이름을 찾아요', ans: w, opts: shuffle([w, ...o.map(y => y.w)]) };
    if (kind === 'hear') return { ...b, word: 1, q: '<small>잘 듣고 글자를 찾아요</small>', ask: w, ans: w, opts: shuffle([w, ...o.map(y => y.w)]) };
    if (kind === 'first') { const f = w[0], p = others(y => y.w[0] !== f, 2); return { ...b, q: `<span class="en">${f}</span><small>이 글자로 시작하는 것은?</small>`, ask: `${f}. ${f}로 시작하는 것은 무엇일까요?`, ans: x.e, opts: shuffle([x.e, ...p.map(y => y.e)]) }; }
    if (kind === 'miss') {
      const i = w.length - 1 - Math.floor(Math.random() * w.length), c = w[i], bad = shuffle(syl).filter(s => s !== c && !HGW[w.slice(0, i) + s + w.slice(i + 1)]).slice(0, 2);
      return { ...b, q: `<span class="em sm">${x.e}</span><span class="en">${w.slice(0, i)}<u>?</u>${w.slice(i + 1)}</span>`, ask: `${w}, 빈칸에 어떤 글자가 들어갈까요?`, ans: c, opts: shuffle([c, ...bad]) };
    }
    const dec = shuffle(syl).filter(s => !w.includes(s)).slice(0, w.length > 3 ? 1 : 2);
    return { ...b, kind: 'spell', q: `<span class="em sm">${x.e}</span><small>글자를 차례로 눌러 이름을 만들어요</small>`, ask: `${w}. 글자를 차례로 눌러 보세요`, ans: w, tiles: shuffle([...w, ...dec]) };
  }
  // 처음 만난 낱말은 읽기만, 익숙해지면 빈칸과 글자 만들기까지
  function hgKind(box, power, can) {
    if (power) return 'make';
    return pick(box === 0 ? ['read', 'name'] : box === 1 ? ['read', 'name', 'first', ...(can ? ['hear'] : [])] : ['read', 'name', 'first', 'miss', 'make', ...(can ? ['hear'] : [])]);
  }
  Object.assign(root.C, { HG, HGW, hg, hgKind });
})(typeof window === 'undefined' ? globalThis : window);
