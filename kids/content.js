// 문제 내용: 초3 수학, 초등 영어
(function (root) {
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[R(0, a.length - 1)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const josa = (n, a, b) => '013678'.includes(String(n).slice(-1)) ? a : b; // 숫자 끝소리 받침 있음/없음

  const ro = n => '036'.includes(String(n).slice(-1)) ? '으로' : '로';

  // 정답과 겹치지 않는 그럴듯한 오답 3개
  function opts(ans, near, step = 1) {
    const s = new Set();
    for (const v of shuffle(near)) if (v !== ans && v >= 0 && Number.isInteger(v) && s.size < 3) s.add(v);
    for (let k = 1; s.size < 3; k++) for (const v of [ans + k * step, ans - k * step]) if (v >= 0 && v !== ans && s.size < 3) s.add(v);
    return shuffle([ans, ...s]);
  }
  const num = (topic, q, ans, near, why, unit = '', step = 1) => ({ topic, sub: 'math', q, ans: ans + unit, opts: opts(ans, near, step).map(v => v + unit), why });
  const frac = (n, d) => `<span class="fr"><i>${n}</i><i>${d}</i></span>`;

  const MATH = {
    add: { name: '덧셈', from: 0, gen(l) {
      const [a, b] = l === 1 ? [R(15, 69), R(12, 29)] : l === 2 ? [R(110, 480), R(105, 390)] : [R(265, 899), R(168, 789)];
      if (b % 10 === 0) return this.gen(l);
      const s = a + b, tb = Math.floor(b / 10) * 10;
      return num('add', `${a} + ${b} = ?`, s, [s + 10, s - 10, s + 1, s - 1, s + 100, s - 100], `${b}${josa(b, '을', '를')} ${tb}${josa(tb, '과', '와')} ${b - tb}${ro(b - tb)} 나눠요. ${a} + ${tb} = ${a + tb}, 거기에 ${b - tb}${josa(b - tb, '을', '를')} 더하면 ${s}!`);
    } },
    sub: { name: '뺄셈', from: 0, gen(l) {
      const b = l === 1 ? R(12, 38) : l === 2 ? R(105, 290) : R(168, 489), a = b + (l === 1 ? R(11, 49) : l === 2 ? R(105, 390) : R(127, 510));
      if (b % 10 === 0) return this.gen(l);
      const s = a - b, tb = Math.floor(b / 10) * 10;
      return num('sub', `${a} − ${b} = ?`, s, [s + 10, s - 10, s + 1, s - 1, s + 100, s - 100], `먼저 ${tb}${josa(tb, '을', '를')} 빼면 ${a - tb}, 거기서 ${b - tb}${josa(b - tb, '을', '를')} 더 빼면 ${s}! 거꾸로 ${s} + ${b} = ${a}인지 확인해요.`);
    } },
    mul: { name: '곱셈구구', from: 0, gen(l) {
      const a = l === 1 ? R(2, 5) : R(3, 9), b = l === 3 ? R(6, 9) : R(2, 9), s = a * b;
      return num('mul', `${a} × ${b} = ?`, s, [s + a, s - a, s + b, s - b, s + 1, s + 10], `${a} × ${b - 1} = ${a * (b - 1)}. 여기에 ${a}${josa(a, '을', '를')} 한 번 더 더하면 ${s}!`);
    } },
    div: { name: '나눗셈', from: 1, gen(l) {
      const b = l === 1 ? R(2, 5) : R(3, 9), s = l === 1 ? R(2, 6) : R(3, 9), a = b * s;
      return num('div', `${a} ÷ ${b} = ?`, s, [s + 1, s - 1, s + 2, b === s ? s + 3 : b], `${b} × ${s} = ${a}. 그래서 ${a}${josa(a, '을', '를')} ${b}${ro(b)} 나누면 ${s}!`);
    } },
    big: { name: '큰 곱셈', from: 3, gen(l) {
      const a = l === 1 ? R(1, 4) * 10 + R(1, 2) : l === 2 ? R(12, 49) : R(23, 89), b = l === 1 ? R(2, 4) : R(3, 9), s = a * b, t = Math.floor(a / 10) * 10, o = a - t;
      return num('big', `${a} × ${b} = ?`, s, [s + 10, s - 10, s + b, s - b, t * b + o], `${t} × ${b} = ${t * b}, ${o} × ${b} = ${o * b}. 두 수를 더하면 ${s}!`);
    } },
    time: { name: '시간', from: 2, gen(l) {
      const h = R(1, 9), m = l === 1 ? R(1, 5) * 5 : R(5, 10) * 5, p = l === 1 ? R(1, 5) * 5 : R(3, 9) * 5, f = t => `${Math.floor(t / 60)}시 ${t % 60 ? t % 60 + '분' : '정각'}`, s = h * 60 + m + p;
      const o = new Set([f(s)]); for (const d of shuffle([10, -10, 5, -5, 60, -60, 40])) if (o.size < 4 && s + d >= 60) o.add(f(s + d));
      return { topic: 'time', sub: 'math', q: `<small>지금은 ${f(h * 60 + m)}.</small>${p}분 뒤는?`, ans: f(s), opts: shuffle([...o]), why: m + p >= 60 ? `${m}분 + ${p}분 = ${m + p}분. 60분은 1시간이니까 ${f(s)}!` : `${m}분 + ${p}분 = ${m + p}분. 그래서 ${f(s)}!` };
    } },
    len: { name: '길이', from: 4, gen(l) {
      if (l < 3) { const c = R(2, 19), m = R(1, 9), s = c * 10 + m; return num('len', `${c} cm ${m} mm<br><small>모두 몇 mm일까요?</small>`, s, [c + m, c * 100 + m, s + 10, s - 10], `1 cm = 10 mm. ${c} cm는 ${c * 10} mm니까 ${m} mm를 더해 ${s} mm!`, ' mm'); }
      const k = R(1, 8), m = R(1, 9) * 50, s = k * 1000 + m; return num('len', `${k} km ${m} m<br><small>모두 몇 m일까요?</small>`, s, [k * 100 + m, k * 10000 + m, s + 100, s + 1000], `1 km = 1000 m. ${k} km는 ${k * 1000} m니까 ${m} m를 더해 ${s} m!`, ' m', 100);
    } },
    frac: { name: '분수', from: 5, gen(l) {
      const d = l === 1 ? R(3, 5) : R(4, 9);
      if (l < 3 || Math.random() < .4) {
        const n = R(1, d - 1), bar = `<span class="bar">${Array.from({ length: d }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
        const c = new Map([[`${n}/${d}`, 1]]); for (const [x, y] of shuffle([[d - n, d], [n, d + 1], [n + 1, d], [n, d - n], [d, n]])) if (c.size < 4 && x > 0 && y > 0 && x !== y && x / y !== n / d) c.set(`${x}/${y}`, 1);
        for (let k = 2; c.size < 4; k++) if (n / (d + k) !== n / d) c.set(`${n}/${d + k}`, 1);
        return { topic: 'frac', sub: 'math', q: `<small>색칠한 부분은 얼마?</small>${bar}`, ans: `${n}/${d}`, opts: shuffle([...c.keys()]), why: `똑같이 ${d}칸으로 나눈 것 중 ${n}칸이니까 ${n}/${d}!` };
      }
      const ns = shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, Math.min(4, d - 1)), g = Math.max(...ns);
      return { topic: 'frac', sub: 'math', q: '가장 큰 분수는?', ans: `${g}/${d}`, opts: ns.map(n => `${n}/${d}`), why: `아래 수가 모두 ${d}로 같아요. 그러면 위의 수가 큰 분수가 더 커요. 정답은 ${g}/${d}!` };
    } },
    word: { name: '문장 문제', from: 2, gen(l) {
      const a = R(3, 9), b = l === 1 ? R(2, 5) : R(4, 9);
      return pick([
        () => num('word', `<small>마법 물약이 한 상자에 ${a}병씩<br>${b}상자 있어요. 모두 몇 병?</small>`, a * b, [a + b, a * b + a, a * b - a, a * b + 1], `${a}병씩 ${b}묶음이니까 ${a} × ${b} = ${a * b}!`, '병'),
        () => num('word', `<small>별사탕 ${a * b}개를 친구 ${b}명이<br>똑같이 나눠요. 한 명은 몇 개?</small>`, a, [a + 1, a - 1, a * b - b, a + 2], `${b} × ${a} = ${a * b}니까 ${a * b} ÷ ${b} = ${a}!`, '개'),
        () => { const t = a * 10 + R(20, 60), u = b * 2 + 5; return num('word', `<small>책이 ${t}쪽이에요. 어제 ${u}쪽을<br>읽었어요. 남은 쪽수는?</small>`, t - u, [t + u, t - u + 10, t - u - 10, t - u + 1], `전체에서 읽은 만큼 빼요. ${t} − ${u} = ${t - u}!`, '쪽'); },
        () => { const x = a * 5, y = b * 5, z = R(2, 9); return num('word', `<small>포인트가 ${x}점 있었는데 ${y}점을 얻고<br>${z}점을 썼어요. 지금 몇 점?</small>`, x + y - z, [x + y + z, x + y, x + y - z + 10, x + y - z - 1], `${x} + ${y} = ${x + y}, 거기서 ${z}${josa(z, '을', '를')} 빼면 ${x + y - z}!`, '점'); }
      ])();
    } }
  };

  // 단계마다 단어 묶음 하나씩 열림
  const T = s => s.trim().split(/\s*\|\s*/).map(x => { const [w, k, e] = x.split(','); return { w, k, e }; });
  const WORDS = [
    ['동물', 'cat,고양이,🐱|dog,개,🐶|bird,새,🐦|fish,물고기,🐟|rabbit,토끼,🐰|tiger,호랑이,🐯|monkey,원숭이,🐵|bear,곰,🐻|horse,말,🐴|frog,개구리,🐸'],
    ['색깔', 'red,빨간색,🟥|blue,파란색,🟦|yellow,노란색,🟨|green,초록색,🟩|orange,주황색,🟧|purple,보라색,🟪|black,검은색,⬛|white,하얀색,⬜|brown,갈색,🟫'],
    ['음식', 'apple,사과,🍎|banana,바나나,🍌|bread,빵,🍞|milk,우유,🥛|egg,달걀,🥚|cheese,치즈,🧀|grape,포도,🍇|carrot,당근,🥕|cake,케이크,🍰|water,물,💧'],
    ['몸', 'eye,눈,👁️|ear,귀,👂|nose,코,👃|mouth,입,👄|hand,손,✋|foot,발,🦶|leg,다리,🦵|arm,팔,💪|tooth,이,🦷'],
    ['학교', 'book,책,📖|pencil,연필,✏️|bag,가방,🎒|ruler,자,📏|school,학교,🏫|teacher,선생님,🧑‍🏫|clock,시계,🕒|scissors,가위,✂️|desk,책상,🪑'],
    ['날씨', 'sun,해,☀️|rain,비,🌧️|snow,눈,❄️|wind,바람,🌬️|cloud,구름,☁️|rainbow,무지개,🌈|star,별,⭐|moon,달,🌙|umbrella,우산,☂️'],
    ['움직임', 'run,달리다,🏃|swim,수영하다,🏊|jump,뛰어오르다,🤾|sing,노래하다,🎤|dance,춤추다,💃|read,읽다,📚|sleep,자다,😴|eat,먹다,🍽️|walk,걷다,🚶|write,쓰다,✍️'],
    ['운동과 놀이', 'baseball,야구,⚾|soccer,축구,⚽|basketball,농구,🏀|ball,공,🔴|bike,자전거,🚲|kite,연,🪁|robot,로봇,🤖|game,게임,🎮|win,이기다,🏆'],
    ['탈것', 'car,자동차,🚗|bus,버스,🚌|train,기차,🚆|ship,배,🚢|airplane,비행기,✈️|rocket,로켓,🚀|truck,트럭,🚚|taxi,택시,🚕'],
    ['느낌', 'happy,행복한,😊|sad,슬픈,😢|angry,화난,😠|tired,피곤한,🥱|hungry,배고픈,😋|cold,추운,🥶|hot,더운,🥵|surprised,놀란,😲'],
    ['집과 가족', 'house,집,🏠|door,문,🚪|bed,침대,🛏️|key,열쇠,🔑|lamp,전등,💡|baby,아기,👶|king,왕,🤴|queen,여왕,👸|family,가족,👨‍👩‍👦'],
    ['모험', 'dragon,용,🐉|castle,성,🏰|treasure,보물,💎|map,지도,🗺️|fire,불,🔥|mountain,산,⛰️|island,섬,🏝️|bridge,다리,🌉|magic,마법,🪄|ghost,유령,👻']
  ].map(([name, s]) => ({ name, list: T(s) }));
  const SENT = [
    ['I ___ a book.', 'read', ['sleep', 'swim', 'sing'], '나는 책을 읽어요.', 6], ['A bird can ___.', 'fly', ['read', 'write', 'cook'], '새는 날 수 있어요.', 0],
    ['The sun is ___.', 'hot', ['cold', 'sad', 'green'], '해는 뜨거워요.', 5], ['I am ten ___ old.', 'years', ['days', 'cats', 'books'], '나는 열 살이에요.', 3],
    ['She ___ happy.', 'is', ['am', 'are', 'be'], '그녀는 행복해요.', 4], ['They ___ my friends.', 'are', ['is', 'am', 'be'], '그들은 내 친구예요.', 4],
    ['I ___ a student.', 'am', ['is', 'are', 'be'], '나는 학생이에요.', 1], ['Can you ___?', 'swim', ['swims', 'happy', 'water'], '너는 수영할 수 있니?', 6],
    ['Thank you. — You\'re ___.', 'welcome', ['sorry', 'fine', 'happy'], '고마워. — 천만에.', 2], ['How ___ you? — I\'m fine.', 'are', ['is', 'am', 'do'], '어떻게 지내? — 잘 지내.', 1],
    ['I like ___. They are red.', 'apples', ['bananas', 'milk', 'snow'], '나는 사과를 좋아해요. 빨간색이에요.', 2], ['What ___ is it? — It\'s blue.', 'color', ['time', 'day', 'name'], '무슨 색이니? — 파란색이야.', 1],
    ['Open the ___, please.', 'door', ['rain', 'dog', 'nose'], '문을 열어 주세요.', 10], ['I play ___ with a bat.', 'baseball', ['soccer', 'basketball', 'swimming'], '나는 방망이로 야구를 해요.', 7],
    ['It is cold. ___ a coat.', 'Wear', ['Eat', 'Read', 'Sing'], '추워요. 외투를 입으세요.', 5], ['We go to school by ___.', 'bus', ['bed', 'desk', 'book'], '우리는 버스로 학교에 가요.', 8],
    ['I have two ___.', 'dogs', ['dog', 'doges', 'a dog'], '나는 개 두 마리가 있어요.', 0], ['The dragon lives in a ___.', 'castle', ['pencil', 'banana', 'nose'], '용은 성에 살아요.', 11]
  ].map(([q, a, o, k, from]) => ({ q, a, o, k, from }));

  const all = WORDS.flatMap((t, i) => t.list.map(x => ({ ...x, t: i })));
  const byW = Object.fromEntries(all.map(x => [x.w, x]));
  // 뜻이 같거나(눈, 다리) 그림이 헷갈리는 낱말은 보기에서 뺌
  function others(x, n, same = true) {
    const c = shuffle(all.filter(y => y.w !== x.w && y.k !== x.k)), near = c.filter(y => y.t === x.t), out = [], ks = new Set([x.k]);
    for (const y of same ? [...near, ...c] : c) if (out.length < n && !ks.has(y.k)) { out.push(y); ks.add(y.k); }
    return out;
  }
  function eng(w, kind) {
    const x = byW[w], o = others(x, 3), base = { topic: 'eng', sub: 'eng', w, why: `${x.e} <b>${x.w}</b> = ${x.k}` };
    if (kind === 'pic') return { ...base, q: `<span class="em">${x.e}</span><small>${x.k}</small>`, ans: x.w, opts: shuffle([x.w, ...o.map(y => y.w)]) };
    if (kind === 'mean') return { ...base, q: `<span class="en">${x.w}</span>`, say: x.w, ans: x.k, opts: shuffle([x.k, ...o.map(y => y.k)]) };
    if (kind === 'hear') return { ...base, q: `<button class="spk" data-say="${x.w}" aria-label="다시 듣기">🔊</button><small>잘 듣고 고르세요</small>`, say: x.w, ans: x.w, opts: shuffle([x.w, ...o.map(y => y.w)]) };
    if (kind === 'miss') {
      const i = R(0, x.w.length - 1), c = x.w[i], bad = shuffle('abcdefghijklmnoprstuwy'.split('')).filter(l => l !== c && !byW[x.w.slice(0, i) + l + x.w.slice(i + 1)]).slice(0, 3);
      return { ...base, q: `<span class="em sm">${x.e}</span><span class="en">${x.w.slice(0, i)}<u>?</u>${x.w.slice(i + 1)}</span><small>${x.k}</small>`, ans: c, opts: shuffle([c, ...bad]) };
    }
    return { ...base, kind: 'spell', q: `<span class="em sm">${x.e}</span><small>${x.k} · 글자를 차례로 누르세요</small>`, ans: x.w, tiles: shuffle(x.w.split('')) };
  }
  const sent = s => ({ topic: 'sent', sub: 'eng', q: `<span class="se">${s.q.replace('___', '<u>&nbsp;?&nbsp;</u>')}</span>`, ans: s.a, opts: shuffle([s.a, ...s.o]), why: `${s.q.replace('___', `<b>${s.a}</b>`)}<br>${s.k}`, after: s.q.replace('___', s.a).replace('—', '.') });

  root.C = { R, pick, shuffle, MATH, WORDS, SENT, all, byW, eng, sent, frac, num, josa, ro };
})(typeof window === 'undefined' ? globalThis : window);
