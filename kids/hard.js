// 큰아이용 난이도 3~5단계: 더 어려운 수학, 영어, 한자. 단계가 오르내리는 규칙은 맨 아래 STEP
(root => {
  const { R, pick, shuffle, MATH, SENT, all, byW, H, KW, num, josa, ro, eng, kor } = root.C, TOP = 5;

  /* ---------- 수학 4, 5단계 ---------- */
  const near = s => [s + 10, s - 10, s + 1, s - 1, s + 100, s - 100], BOX = '<u>□</u>', ex = s => `<span class="ex">${s}</span>`, eul = n => josa(n, '을', '를');
  const clock = t => `${Math.floor(t / 60)}시 ${t % 60 ? t % 60 + '분' : '정각'}`, span = t => [Math.floor(t / 60) ? `${Math.floor(t / 60)}시간` : '', t % 60 ? `${t % 60}분` : ''].filter(Boolean).join(' ');
  const cm = t => `${Math.floor(t / 10)} cm ${t % 10} mm`, km = t => `${Math.floor(t / 1000)} km ${t % 1000} m`;
  // 숫자가 아닌 답(시각, 길이, 분수): 값으로 오답을 만들고 모양을 바꿔 보여 준다
  const text = (topic, q, v, ds, f, why, lo = 1) => { const s = new Set([f(v)]); for (const d of shuffle(ds)) if (s.size < 4 && v + d >= lo) s.add(f(v + d)); return { topic, sub: 'math', q, ans: f(v), opts: shuffle([...s]), why }; };
  const HARD = {
    add(l) {
      if (l === 4) { const a = R(125, 578), b = R(146, 389), s = a + b; return num('add', ex(`${BOX} + ${b} = ${s}`), a, near(a), `거꾸로 빼면 □를 찾아요. ${s} − ${b} = ${a}. ${a} + ${b} = ${s}, 맞아요!`); }
      const a = R(1250, 6890), b = R(365, 2790), s = a + b, h = Math.floor(b / 100) * 100;
      return num('add', `${a} + ${b} = ?`, s, near(s), `${b}${eul(b)} ${h}${josa(h, '과', '와')} ${b - h}${ro(b - h)} 나눠요. ${a} + ${h} = ${a + h}, 거기에 ${b - h}${eul(b - h)} 더하면 ${s}!`);
    },
    sub(l) {
      if (l === 4) { const b = R(146, 489), s = R(125, 478), a = b + s; return num('sub', ex(`${a} − ${BOX} = ${s}`), b, near(b), `전체에서 남은 수를 빼면 □예요. ${a} − ${s} = ${b}. ${a} − ${b} = ${s}, 맞아요!`); }
      const a = R(3, 9) * 1000 + R(0, 9) * 10 + R(0, 5), b = R(1265, 2890), s = a - b, h = Math.floor(b / 100) * 100;
      return num('sub', `${a} − ${b} = ?`, s, near(s), `먼저 ${h}${eul(h)} 빼면 ${a - h}, 거기서 ${b - h}${eul(b - h)} 더 빼면 ${s}!`);
    },
    mul(l) {
      const a = R(3, 9), b = R(4, 9), s = a * b;
      if (l === 4) return num('mul', ex(`${a} × ${BOX} = ${s}`), b, [b + 1, b - 1, b + 2, b - 2], `${a}의 단을 외워 봐요. ${a} × ${b} = ${s}이니까 □는 ${b}!`);
      const c = R(2, 4), x = R(2, 4), t = c * x * b; return num('mul', `${c} × ${x} × ${b} = ?`, t, [t + b, t - b, t + c, t + 10, (c + x) * b], `앞에서부터 차례로! ${c} × ${x} = ${c * x}, ${c * x} × ${b} = ${t}.`);
    },
    div(l) {
      if (l === 4) { const b = R(4, 9), s = R(3, 9), r = R(1, b - 1), a = b * s + r; return num('div', `${a} ÷ ${b}<small>나머지는 얼마일까요?</small>`, r, [r + 1, r - 1, s, r + 2, b], `${b} × ${s} = ${b * s}. ${a}에서 ${b * s}${eul(b * s)} 빼면 ${r}${josa(r, '이', '가')} 남아요. 나머지는 ${b}보다 작아야 해요!`); }
      const b = R(3, 7), s = R(12, Math.floor(98 / b)), a = b * s, t = Math.floor(s / 10) * 10, o = s - t;
      return num('div', `${a} ÷ ${b} = ?`, s, [s + 1, s - 1, s + 10, s - 10, s + 2], o ? `${b} × ${t} = ${b * t}, 남은 ${a - b * t}${josa(a - b * t, '은', '는')} ${b} × ${o}. 그래서 ${t} + ${o} = ${s}!` : `${b} × ${s} = ${a}. 그래서 ${s}!`);
    },
    big(l) {
      if (l === 4) { const a = R(112, 389), b = R(3, 8), s = a * b, h = Math.floor(a / 100) * 100; return num('big', `${a} × ${b} = ?`, s, [s + 10, s - 10, s + b, s - b, s + 100, s - 100], `${h} × ${b} = ${h * b}, ${a - h} × ${b} = ${(a - h) * b}. 두 수를 더하면 ${s}!`); }
      const a = R(13, 48), t = R(1, 4) * 10, o = R(2, 9), b = t + o, s = a * b;
      return num('big', `${a} × ${b} = ?`, s, [s + 10, s - 10, s + a, s - a, a * t / 10 + a * o, s + 100], `${a} × ${t} = ${a * t}, ${a} × ${o} = ${a * o}. 두 수를 더하면 ${s}!`);
    },
    time(l) {
      const h = R(2, 9), m = R(1, 11) * 5, t = h * 60 + m;
      if (l === 4) { const p = Math.min(t - 60, m + R(1, 8) * 5), s = t - p; return text('time', `<small>지금은 ${clock(t)}.</small>${p}분 전은?`, s, [10, -10, 5, -5, 60, 20], clock, p === m ? `${m}분을 되돌리면 딱 ${clock(s)}!` : `먼저 ${m}분을 되돌리면 ${clock(h * 60)}, ${p - m}분을 더 되돌리면 ${clock(s)}!`, 60); }
      const p = R(14, 38) * 5; return text('time', `<small>${clock(t)}에 시작해서<br>${clock(t + p)}에 끝났어요. 걸린 시간은?</small>`, p, [10, -10, 30, -30, 60, -60], span, `${clock(t)}에서 ${span(Math.floor(p / 60) * 60)}이 지나면 ${clock(t + Math.floor(p / 60) * 60)}.${p % 60 ? ` 거기서 ${p % 60}분 더 지났으니까` : ' 그래서'} ${span(p)}!`);
    },
    len(l) {
      if (l === 4) { const a = R(2, 8) * 10 + R(4, 9), b = R(1, 6) * 10 + R(4, 9), s = a + b; return text('len', `<small>${cm(a)}와<br>${cm(b)}를 더하면?</small>`, s, [10, -10, 1, -1, 20], cm, `mm끼리 더하면 ${a % 10 + b % 10} mm예요. 10 mm는 1 cm로 올려요. 그래서 ${cm(s)}!`); }
      const a = R(5, 9) * 1000 + R(1, 4) * 100, b = R(1, 3) * 1000 + R(6, 9) * 100, s = a - b;
      return text('len', `<small>${km(a)} 길에서<br>${km(b)}를 걸었어요. 남은 길은?</small>`, s, [1000, -1000, 100, -100, 200, 2000], km, `${a % 1000} m에서 ${b % 1000} m를 뺄 수 없으니 1 km를 1000 m로 바꿔요. 그래서 ${km(s)}!`, 1000);
    },
    frac(l) {
      if (l === 4) { const d = R(3, 8), n = R(2, d - 1), g = R(2, 6), t = d * g, s = n * g; return num('frac', ex(`${t}의 ${root.C.frac(n, d)}은?`), s, [g, s + 1, s - 1, t - s, s + g], `${t}${eul(t)} 똑같이 ${d}묶음으로 나누면 한 묶음은 ${g}. ${n}묶음이니까 ${g} × ${n} = ${s}!`); }
      const d = R(6, 11), plus = Math.random() < .5, a = plus ? R(1, d - 3) : R(4, d - 1), b = plus ? R(1, d - 1 - a) : R(1, a - 1), v = plus ? a + b : a - b, s = new Set([v]);
      for (const x of shuffle([v + 1, v - 1, v + 2, v - 2, v + 3, v - 3])) if (s.size < 4 && x > 0 && x < d) s.add(x);
      return { topic: 'frac', sub: 'math', q: ex(`${root.C.frac(a, d)} ${plus ? '+' : '−'} ${root.C.frac(b, d)} = ?`), ans: `${v}/${d}`, opts: shuffle([...s]).map(x => `${x}/${d}`), why: `아래 수가 같으니 위의 수끼리만 계산해요. ${a} ${plus ? '+' : '−'} ${b} = ${v}. 아래 수 ${d}${josa(d, '은', '는')} 그대로!` };
    },
    word(l) {
      const a = R(4, 9), b = R(4, 9), c = R(2, 6) + 6, z = R(3, 9);
      return pick(l === 4 ? [
        () => num('word', `<small>쿠키가 한 상자에 ${a}개씩 ${b}상자 있어요.<br>${z}개를 먹으면 몇 개가 남을까요?</small>`, a * b - z, [a * b, a * b + z, a * b - z + 1, a * b - z - 1, a * b - z + 10], `먼저 곱해요. ${a} × ${b} = ${a * b}. 거기서 ${z}${eul(z)} 빼면 ${a * b - z}!`, '개'),
        () => num('word', `<small>빨간 구슬 ${a * 10}개, 파란 구슬 ${b * a}개를<br>${a}명이 똑같이 나누면 한 명은 몇 개?</small>`, 10 + b, [9 + b, 11 + b, 10, 20 + b], `모두 더하면 ${a * 10} + ${b * a} = ${a * 10 + b * a}. ${a}명이 나누면 ${a * 10 + b * a} ÷ ${a} = ${10 + b}!`, '개'),
        () => { const x = R(125, 280), y = R(35, 95), t = x + y; return num('word', `<small>형은 딱지를 ${x}장 모았고 나는<br>형보다 ${y}장 더 많아요. 나는 몇 장?</small>`, t, near(t), `형보다 많으니까 더해요. ${x} + ${y} = ${t}!`, '장'); }
      ] : [
        () => { const r = R(1, a - 1), t = a * c + r; return num('word', `<small>보트 한 대에 ${a}명씩 탈 수 있어요.<br>${t}명이 모두 타려면 적어도 몇 대?</small>`, c + 1, [c, c + 2, c - 1, r], `${t} ÷ ${a} = ${c}, 나머지 ${r}. 남은 ${r}명도 타야 하니 한 대 더! ${c + 1}대.`, '대'); },
        () => { const x = R(12, 28), y = R(4, 9), g = R(105, 180), t = x * y + g; return num('word', `<small>하루에 ${x}쪽씩 ${y}일 동안 읽었더니<br>${g}쪽이 남았어요. 이 책은 모두 몇 쪽?</small>`, t, [x * y, ...near(t)], `읽은 쪽수는 ${x} × ${y} = ${x * y}. 남은 ${g}쪽을 더하면 ${t}!`, '쪽'); },
        () => { const p = R(3, 8) * 100, n = R(2, 4), t = 5000 - p * n; return num('word', `<small>${p}원짜리 공책 ${n}권을 사고<br>5000원을 냈어요. 거스름돈은?</small>`, t, [t + 100, t - 100, t + 1000, 5000 - p, p * n], `공책값은 ${p} × ${n} = ${p * n}. 5000 − ${p * n} = ${t}!`, '원', 100); },
        () => num('word', `<small>어떤 수에 ${a}${eul(a)} 곱했더니 ${a * c}${josa(a * c, '이', '가')} 됐어요.<br>어떤 수에 ${b}${eul(b)} 곱하면?</small>`, c * b, [c, c * b + b, c * b - b, c + b, c * b + 1], `거꾸로 나누면 어떤 수는 ${a * c} ÷ ${a} = ${c}. ${c} × ${b} = ${c * b}!`)
      ])();
    }
  };
  for (const k in HARD) { const old = MATH[k].gen; MATH[k].gen = l => l > 3 ? HARD[k](l) : old.call(MATH[k], l); }

  /* ---------- 영어: 단계에 닿으면 열리는 낱말과 문장 ---------- */
  const EW = [
    [3, '계절과 하루', 'spring,봄,🌸|summer,여름,🌞|autumn,가을,🍁|winter,겨울,☃️|morning,아침,🌅|night,밤,🌃|birthday,생일,🎂|calendar,달력,📅'],
    [3, '하는 일', 'doctor,의사,🧑‍⚕️|farmer,농부,🧑‍🌾|singer,가수,🧑‍🎤|scientist,과학자,🧑‍🔬|pilot,조종사,🧑‍✈️|cook,요리사,🧑‍🍳|artist,화가,🧑‍🎨|firefighter,소방관,🧑‍🚒'],
    [4, '장소', 'library,도서관,🏤|hospital,병원,🏥|museum,박물관,🏛️|bakery,빵집,🥐|airport,공항,🛫|station,역,🚉|forest,숲,🌲|desert,사막,🏜️'],
    [4, '여러 가지 동작', 'climb,오르다,🧗|build,짓다,🏗️|draw,그리다,🖍️|think,생각하다,🤔|listen,듣다,🎧|wash,씻다,🧼|laugh,웃다,😂|cry,울다,😭'],
    [5, '어떤 모습', 'brave,용감한,🦸|strong,힘센,🏋️|dangerous,위험한,⚠️|quiet,조용한,🤫|expensive,비싼,💰|sick,아픈,🤒|delicious,맛있는,🤤|smart,똑똑한,🤓'],
    [5, '과학 탐험', 'planet,행성,🪐|earth,지구,🌍|volcano,화산,🌋|ocean,바다,🌊|dinosaur,공룡,🦕|telescope,망원경,🔭|magnet,자석,🧲|experiment,실험,🧪']
  ].map(([lv, name, s], i) => ({ lv, name, list: s.split('|').map(x => { const [w, k, e] = x.split(','); return { w, k, e, t: 12 + i }; }) }));
  for (const u of EW) for (const x of u.list) { all.push(x); byW[x.w] = x; }
  SENT.push(...[
    [3, 'He ___ to school every day.', 'goes', ['go', 'going', 'gone'], '그는 매일 학교에 가요.'],
    [3, '___ are you from? — I\'m from Korea.', 'Where', ['Who', 'When', 'What'], '어디에서 왔니? — 한국에서 왔어.'],
    [3, 'There ___ three birds in the tree.', 'are', ['is', 'am', 'be'], '나무에 새가 세 마리 있어요.'],
    [3, 'She is ___ a book now.', 'reading', ['reads', 'read', 'to read'], '그녀는 지금 책을 읽고 있어요.'],
    [3, 'My father is a ___. He works in a hospital.', 'doctor', ['farmer', 'pilot', 'singer'], '우리 아버지는 의사예요. 병원에서 일해요.'],
    [4, 'I ___ pizza yesterday.', 'ate', ['eat', 'eats', 'eating'], '나는 어제 피자를 먹었어요.'],
    [4, 'We ___ to the beach last summer.', 'went', ['go', 'goes', 'going'], '우리는 지난여름에 바닷가에 갔어요.'],
    [4, 'An elephant is ___ than a dog.', 'bigger', ['big', 'biggest', 'small'], '코끼리는 개보다 더 커요.'],
    [4, '___ book is this? — It\'s mine.', 'Whose', ['Who', 'Where', 'When'], '이건 누구 책이니? — 내 거야.'],
    [4, 'Please be quiet in the ___.', 'library', ['banana', 'cloud', 'pencil'], '도서관에서는 조용히 해 주세요.'],
    [5, 'Mt. Everest is the ___ mountain in the world.', 'highest', ['high', 'higher', 'highly'], '에베레스트산은 세계에서 가장 높은 산이에요.'],
    [5, 'I was tired, ___ I went to bed early.', 'so', ['but', 'or', 'because'], '나는 피곤해서 일찍 잠자리에 들었어요.'],
    [5, 'If it rains, I will ___ at home.', 'stay', ['stays', 'stayed', 'staying'], '비가 오면 나는 집에 있을 거예요.'],
    [5, 'He has ___ finished his homework.', 'already', ['tomorrow', 'yet', 'ago'], '그는 벌써 숙제를 끝냈어요.'],
    [5, 'I like science ___ it is fun.', 'because', ['but', 'so', 'or'], '나는 과학이 재미있어서 좋아해요.']
  ].map(([lv, q, a, o, k]) => ({ lv, q, a, o, k, from: 0 })));

  const alike = (a, b) => [...new Set(a)].filter(c => b.includes(c)).length * 2 + (a[0] === b[0] ? 3 : 0) - Math.abs(a.length - b.length);
  function engHard(w, kind) {
    // 뜻이 둘인 말(눈: eye와 snow, 다리: leg와 bridge)은 그림을 함께 보여 준다
    const x = byW[w], ko = `${all.some(y => y.w !== w && y.k === byW[w].k) ? `<span class="em sm">${byW[w].e}</span>` : ''}<span class="en">${byW[w].k}</span>`, base = { topic: 'eng', sub: 'eng', w, why: `${x.e} <b>${x.w}</b> = ${x.k}` };
    if (kind === 'near' || kind === 'hear2') { // 생김새가 비슷한 낱말끼리 섞는다
      const o = shuffle(all.filter(y => y.w !== w && y.k !== x.k).sort((a, b) => alike(w, b.w) - alike(w, a.w)).slice(0, 6)).slice(0, 3), opts = shuffle([w, ...o.map(y => y.w)]);
      return kind === 'near' ? { ...base, q: `${ko}<small>영어로는?</small>`, ans: w, opts } : { ...base, q: `<button class="spk" data-say="${w}" aria-label="다시 듣기">🔊</button><small>비슷한 낱말이 있어요. 잘 듣고 고르세요</small>`, say: w, ans: w, opts };
    }
    const more = shuffle([...'abcdefghiklmnoprstuwy'].filter(c => !w.includes(c))).slice(0, 2), hear = kind === 'hspell';
    return { ...base, kind: 'spell', ...(hear ? { say: w } : {}), q: `${hear ? `<button class="spk" data-say="${w}" aria-label="다시 듣기">🔊</button>` : ko}<small>필요 없는 글자가 2개 섞여 있어요</small>`, ans: w, tiles: shuffle([...w, ...more]) };
  }
  // 단계마다 나오는 문제 종류. box 0은 아직 못 익힌 낱말이라 쉬운 종류만 낸다
  function engAt(w, box, step, can) {
    const spell = w.length >= 3 && w.length <= 8, ks = box === 0 ? ['pic', 'mean'] : [['pic', 'mean', 'hear'], ['pic', 'mean', 'hear', 'miss'].slice(box >= 3 ? 1 : 0), ['mean', 'hear', 'miss', 'near', 'spell'], ['hear2', 'miss', 'near', 'spell2'], ['hear2', 'near', 'spell2', 'hspell']][step - 1];
    const k = pick(ks.filter(k => (can || !k.startsWith('h')) && (spell || !k.includes('spell')))); return ['near', 'hear2', 'spell2', 'hspell'].includes(k) ? engHard(w, k) : eng(w, k);
  }

  /* ---------- 한자: 단계에 닿으면 열리는 한자와 낱말 ---------- */
  const KU = `3 계절과 바다
春,봄,춘,🌸|입춘:立春:봄이 시작된다는 날|청춘:靑春:봄처럼 푸르고 젊은 때
秋,가을,추,🍁|추수:秋收:가을에 익은 곡식을 거둠|추석:秋夕:음력 8월 보름에 지내는 명절
海,바다,해,🌊|해양:海洋:넓고 큰 바다|해변:海邊:바다와 땅이 맞닿은 곳|해외:海外:바다 건너 다른 나라
風,바람,풍,🌬️|태풍:颱風:큰비를 몰고 오는 아주 센 바람|풍차:風車:바람의 힘으로 날개를 돌리는 장치|풍선:風船:공기를 넣어 부풀리는 얇은 주머니
3 묻고 답하기
問,물을,문,❓|질문:質問:모르는 것을 물어봄|문제:問題:답을 찾아야 하는 물음
答,대답,답,💬|정답:正答:옳은 답|답장:答狀:답으로 보내는 편지
語,말씀,어,🗣️|국어:國語:우리나라 사람들이 쓰는 말|언어:言語:생각을 나타내는 말과 글
感,느낄,감,💓|감동:感動:크게 느끼어 마음이 움직임|감사:感謝:고맙게 여기는 마음|감정:感情:기쁨이나 슬픔 같은 느낌
4 함께 사는 곳
市,저자,시,🏪|시장:市場:여러 가지 물건을 사고파는 곳|도시:都市:사람과 건물이 많은 큰 고장|시민:市民:그 시에 사는 사람
場,마당,장,🏟️|농장:農場:농사를 짓거나 가축을 기르는 곳|광장:廣場:많은 사람이 모일 수 있는 넓은 빈터
會,모일,회,👥|회의:會議:여럿이 모여 의논함|사회:社會:함께 살아가는 사람들의 모임
車,수레,차,🚗|기차:汽車:철길 위를 달리는 긴 탈것|주차:駐車:탈것을 일정한 곳에 세워 둠|마차:馬車:말이 끄는 수레
4 오가고 믿기
通,통할,통,🔁|교통:交通:탈것이 오고 가는 일|통화:通話:전화로 말을 주고받음|통로:通路:지나다니는 길
信,믿을,신,🤝|신호:信號:소리나 빛으로 뜻을 알리는 표시|자신감:自信感:스스로 해낼 수 있다고 믿는 느낌
重,무거울,중,🏋️|체중:體重:몸의 무게|중요:重要:귀하고 꼭 필요함|존중:尊重:높이고 귀하게 대함
高,높을,고,🏔️|최고:最高:가장 높거나 으뜸인 것|고속:高速:매우 빠른 속도|고층:高層:건물의 층수가 많음
5 생각하는 힘
意,뜻,의,💭|의견:意見:어떤 일에 대해 가지는 생각|주의:注意:조심하도록 마음을 씀|동의:同意:다른 사람과 생각이 같음
果,열매,과,🍎|결과:結果:어떤 일 때문에 생긴 마지막 상태|효과:效果:어떤 일을 해서 나타난 좋은 결과|과수원:果樹園:과일나무를 많이 기르는 밭
因,인할,인,🔗|원인:原因:어떤 일을 일어나게 한 까닭|요인:要因:일이 이루어지는 중요한 까닭
比,견줄,비,⚖️|비교:比較:둘의 같은 점과 다른 점을 살핌|비율:比率:한 수가 다른 수의 얼마인지 견준 값
5 과학자의 눈
溫,따뜻할,온,🌡️|온도:溫度:차고 뜨거운 정도|온천:溫泉:땅속에서 더운물이 솟는 샘|기온:氣溫:공기의 차고 더운 정도
氣,기운,기,💨|공기:空氣:숨 쉴 때 들이마시는 것|용기:勇氣:겁내지 않는 씩씩한 마음|기체:氣體:김처럼 모양이 정해지지 않은 물질
速,빠를,속,💨|속도:速度:빠르고 느린 정도|과속:過速:정해진 빠르기보다 더 빨리 달림
觀,볼,관,👀|관찰:觀察:주의 깊게 자세히 살펴봄|관객:觀客:공연이나 경기를 보는 사람`;
  const HU = [];
  for (const l of KU.split('\n')) {
    if (!l.includes('|')) { HU.push({ lv: +l[0], name: l.slice(2), keys: [] }); continue; }
    const [a, ...ws] = l.split('|'), [c, h, s, e] = a.split(','), u = HU.at(-1); H[c] = { c, h, s, e, n: `${h} ${s}`, words: [] }; u.keys.push(c);
    for (const w of ws) { const [k, z, d] = w.split(':'); KW[k] = { k, z, d, c }; H[c].words.push(k); u.keys.push(k); }
  }
  const mark = w => `<b>${w.k}</b>(${w.z}) = ${w.d}<br><span class="dim">${[...w.z].filter(c => H[c]).map(c => `${c} ${H[c].n}`).join(', ')}</span>`;
  const rank = (a, f, n) => shuffle(a).sort((x, y) => f(y) - f(x)).slice(0, n);
  function korHard(key, kind) {
    if (kind === 'fill') { // 낱말 속 빠진 한자 찾기: 소리가 같은 한자를 먼저 섞는다
      const x = H[key], w = KW[pick(x.words)], o = rank(Object.values(H).filter(y => y.c !== key && !w.z.includes(y.c)), y => y.s === x.s, 3);
      return { topic: 'hz', sub: 'kor', w: key, hanja: 1, q: `<span class="hz md">${w.z.replace(key, '□')}</span><span class="en sm">${w.k}</span><small>${w.d}</small>`, ans: key, opts: shuffle([key, ...o.map(y => y.c)]), why: mark(w) };
    }
    const w = KW[key], pool = Object.values(KW).filter(y => y.k !== key && y.z.length === w.z.length), b = { topic: 'kw', sub: 'kor', w: key, why: mark(w) };
    const same = y => [...y.z].filter(c => w.z.includes(c)).length * 2 + [...y.k].filter(c => key.includes(c)).length;
    if (kind === 'read') return { ...b, q: `<span class="hz md">${w.z}</span><small>어떻게 읽을까요?</small>`, ans: key, opts: shuffle([key, ...rank(pool, same, 3).map(y => y.k)]) };
    return { ...b, hanja: 1, q: `<span class="en">${key}</span><small>${w.d}</small>`, ans: w.z, opts: shuffle([w.z, ...rank(pool, same, 3).map(y => y.z)]) };
  }
  function korAt(key, box, step) {
    const hz = !!H[key]; let ks;
    if (hz) ks = box === 0 ? ['c2n', 'n2c'] : [['c2n', 'n2c'], ['c2n', 'n2c', 'has', 'has'], ['c2n', 'has', 'has', 'fill'], ['has', 'fill'], ['has', 'fill', 'fill']][step - 1];
    else ks = box === 0 ? ['mean', 'which'] : [['mean', 'which'], ['mean', 'mean', 'which'], ['mean', 'which', 'read'], ['which', 'read', 'make'], ['read', 'write', 'write', 'make']][step - 1];
    const k = pick(ks); return ['fill', 'read', 'write'].includes(k) ? korHard(key, k) : kor(key, k);
  }

  /* ---------- 단계 규칙 ----------
     과목마다 1~5단계. 처음 나온 문제만 센다(틀려서 다시 나온 문제는 빼고).
     최근 10문제 중 8개 이상 맞히면 한 단계 위, 최근 8문제 중 4개 이하면 한 단계 아래. 바뀌면 새로 센다. */
  const sum = a => a.reduce((x, y) => x + y, 0);
  const STEP = {
    TOP,
    // 옛 기록에서 시작 단계를 정한다. 수학은 유형별 단계의 평균, 영어와 한자는 풀어 본 적이 있으면 지금 수준인 2단계
    first(S, sub) {
      const n = k => S.topic[k]?.n || 0;
      if (sub === 'math') { const t = Object.keys(MATH).filter(n).map(k => S.topic[k].lv || 1); return t.length ? Math.max(1, Math.min(3, Math.round(sum(t) / t.length))) : 1; }
      return (sub === 'eng' ? n('eng') + n('sent') : n('hz') + n('kw')) >= 10 ? 2 : 1;
    },
    of(S, sub) { S.step ||= {}; return S.step[sub] ||= { lv: this.first(S, sub), run: [] }; },
    // 바뀐 만큼(+1, -1, 0)을 돌려준다
    mark(S, sub, ok) {
      const t = this.of(S, sub); t.run = [...t.run, ok ? 1 : 0].slice(-10); const last = t.run.slice(-8);
      const d = t.run.length >= 10 && sum(t.run) >= 8 && t.lv < TOP ? 1 : last.length >= 8 && sum(last) <= 4 && t.lv > 1 ? -1 : 0;
      if (d) { t.lv += d; t.run = []; } return d;
    },
    // 수학 유형: 처음 보는 유형은 2단계까지만, 자주 틀리는 유형은 한 단계 쉽게
    topic(S, k) {
      const lv = this.of(S, 'math').lv, t = S.topic[k]; if (!t || t.n < 3) return Math.min(2, lv);
      const r = t.rec.slice(-5); return r.length >= 4 && sum(r) / r.length < .5 ? Math.max(1, lv - 1) : lv;
    }
  };
  Object.assign(root.C, { EW, HU, engHard, engAt, korHard, korAt, STEP });
})(typeof window === 'undefined' ? globalThis : window);
