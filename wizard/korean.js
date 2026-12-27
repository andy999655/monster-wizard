// 한자와 낱말 뜻(초3), 유치원 내용
(root => {
  const { R, pick, shuffle, byW, WORDS } = root.C;
  const U = `자연
火,불,화,🔥|화산:火山:땅속의 뜨거운 마그마가 솟아 나와 생긴 산|화재:火災:불이 나서 생긴 큰 피해|소화기:消火器:불을 끄는 기구
水,물,수,💧|수영:水泳:물에서 헤엄치는 일|홍수:洪水:비가 많이 와서 강물이 크게 넘치는 일|수족관:水族館:물에 사는 생물을 길러 보여 주는 곳
山,메,산,⛰️|등산:登山:산에 오르는 일|산림:山林:산과 숲
木,나무,목,🌳|식목일:植木日:나무를 심는 날|목수:木手:나무를 다루어 물건을 만드는 사람|목마:木馬:나무로 만든 말
하늘과 땅
日,날,일,☀️|일기:日記:그날 겪은 일과 생각을 적는 글|생일:生日:세상에 태어난 날|휴일:休日:일을 하지 않고 쉬는 날
月,달,월,🌙|월급:月給:한 달 동안 일한 값으로 받는 돈|매월:每月:달마다
天,하늘,천,🌌|천재:天才:태어날 때부터 재주가 뛰어난 사람|천사:天使:하늘나라의 심부름꾼
地,땅,지,🌍|지구:地球:우리가 사는 둥근 행성|지도:地圖:땅의 모습을 줄여서 나타낸 그림|지진:地震:땅이 흔들리고 갈라지는 일
사람
人,사람,인,🧍|인구:人口:한곳에 사는 사람의 수|인형:人形:사람이나 동물 모양으로 만든 장난감|주인:主人:물건이나 집을 가진 사람
手,손,수,✋|박수:拍手:기쁘거나 칭찬할 때 두 손뼉을 치는 일|악수:握手:인사로 서로 손을 마주 잡는 일|세수:洗手:손과 얼굴을 씻는 일
口,입,구,👄|입구:入口:안으로 들어가는 곳|출구:出口:밖으로 나가는 곳|항구:港口:배가 드나드는 곳
心,마음,심,❤️|관심:關心:마음이 끌려서 살펴보는 것|결심:決心:어떻게 하기로 마음을 굳게 정함|안심:安心:걱정 없이 마음을 편히 놓음
크기와 방향
大,큰,대,🐘|대회:大會:많은 사람이 모여 실력을 겨루는 큰 행사|확대:擴大:모양이나 크기를 더 크게 함|최대:最大:여럿 가운데 가장 큼
小,작을,소,🐜|축소:縮小:모양이나 크기를 더 작게 함|최소:最小:여럿 가운데 가장 작음
上,윗,상,⬆️|정상:頂上:산의 맨 꼭대기|옥상:屋上:건물의 맨 위 지붕 바닥|상의:上衣:몸의 위쪽에 입는 옷
下,아래,하,⬇️|하의:下衣:몸의 아래쪽에 입는 옷|지하:地下:땅의 아래|하교:下校:공부를 마치고 학교에서 돌아옴
학교
學,배울,학,🎓|학생:學生:학교에 다니며 배우는 사람|학습:學習:배우고 익힘|방학:放學:학기가 끝나고 한동안 수업을 쉬는 일
校,학교,교,🏫|등교:登校:공부하러 학교에 감|교문:校門:학교의 문|교가:校歌:학교를 대표하는 노래
文,글월,문,📝|문장:文章:생각을 글로 나타낸 한 토막의 글|문구점:文具店:공책과 연필 같은 것을 파는 가게
書,글,서,📖|독서:讀書:책을 읽음|서점:書店:책을 파는 가게|도서관:圖書館:책을 모아 두고 빌려주는 곳
움직임
入,들,입,🚪|입학:入學:학생이 되어 학교에 처음 들어감|입장:入場:행사장이나 경기장 안으로 들어감
出,날,출,🏃|출발:出發:목적지를 향해 길을 떠남|외출:外出:집에서 나와 잠시 밖에 감|일출:日出:해가 떠오름
行,다닐,행,🚶|여행:旅行:다른 고장이나 나라를 두루 구경하며 다니는 일|비행기:飛行機:하늘을 날아다니는 탈것|행동:行動:몸을 움직여 어떤 일을 함
動,움직일,동,🐾|동물:動物:스스로 움직이며 먹이를 먹고 사는 생물|운동:運動:건강을 위해 몸을 움직이는 일|자동:自動:기계가 스스로 움직임
수와 셈
數,셈,수,🔢|점수:點數:시험이나 경기 결과를 나타내는 숫자|분수:分數:전체를 똑같이 나눈 것 중 얼마인지 나타내는 수
分,나눌,분,🍕|부분:部分:전체를 이루는 것 가운데 한쪽|분류:分類:종류에 따라 나눔
合,합할,합,➕|합계:合計:모두 더한 수|합창:合唱:여러 사람이 함께 노래함|합격:合格:시험에 붙음
半,반,반,🌓|반원:半圓:원을 절반으로 나눈 모양|절반:折半:하나를 둘로 똑같이 나눈 것 중 하나
도형
直,곧을,직,📏|직선:直線:끝없이 곧게 뻗은 선|직각:直角:색종이 모서리처럼 반듯한 90도 각|직접:直接:남을 거치지 않고 바로
角,뿔,각,📐|삼각형:三角形:선분 세 개로 둘러싸인 도형|각도:角度:각이 벌어진 크기
線,줄,선,〰️|곡선:曲線:부드럽게 굽은 선|점선:點線:점을 줄지어 찍어 나타낸 선
圓,둥글,원,⭕|원형:圓形:동그란 모양|원탁:圓卓:둥근 탁자
시간
時,때,시,🕒|시계:時計:때를 알려 주는 기계|동시:同時:똑같은 때|시간표:時間表:무엇을 언제 할지 적어 놓은 표
年,해,년,📅|학년:學年:한 해씩 나눈 학교 공부의 단계|매년:每年:해마다|소년:少年:어린 남자아이
前,앞,전,👉|오전:午前:밤 12시부터 낮 12시까지|식전:食前:밥을 먹기 전|전진:前進:앞으로 나아감
後,뒤,후,👈|오후:午後:낮 12시부터 밤 12시까지|식후:食後:밥을 먹은 뒤|후회:後悔:지난 일을 뒤늦게 뉘우침|후진:後進:뒤쪽으로 나아감
생물
生,날,생,🌱|생물:生物:살아 있는 모든 것|생명:生命:살아 숨 쉬게 하는 힘|탄생:誕生:사람이 태어남
植,심을,식,🪴|식물:植物:풀과 나무처럼 뿌리를 내리고 사는 생물
食,먹을,식,🍚|음식:飮食:먹고 마시는 것|식당:食堂:밥을 사 먹거나 먹는 곳|급식:給食:학교에서 학생에게 밥을 주는 일
石,돌,석,🪨|화석:化石:아주 옛날 생물의 흔적이 돌에 남은 것|보석:寶石:빛깔이 곱고 귀한 돌|석탄:石炭:땅에서 캐내어 불을 때는 검은 돌
나라와 집
國,나라,국,🏳️|국민:國民:한 나라에 속한 사람들|외국:外國:우리나라가 아닌 다른 나라
民,백성,민,👥|주민:住民:그 동네에 사는 사람|민요:民謠:옛날부터 백성들 사이에 불려 온 노래
家,집,가,🏠|가족:家族:부모와 자식처럼 한집안을 이루는 사람들|가구:家具:집에서 쓰는 책상, 침대 같은 물건
道,길,도,🛣️|도로:道路:차와 사람이 다니도록 만든 넓은 길|수도:水道:물을 관으로 보내 주는 시설
힘과 빛
力,힘,력,💪|체력:體力:몸을 움직이는 힘|노력:努力:목표를 이루려고 애를 씀|협력:協力:힘을 합해 서로 도움
光,빛,광,💡|야광:夜光:어두운 곳에서 빛을 냄|관광:觀光:이름난 곳을 찾아가 구경함
電,번개,전,⚡|전화:電話:멀리 있는 사람과 말을 주고받는 기계|충전:充電:배터리에 전기를 채움
發,필,발,🚀|발명:發明:세상에 없던 것을 새로 만들어 냄|발견:發見:아직 몰랐던 것을 처음 찾아냄|발표:發表:생각이나 결과를 여러 사람에게 알림`;
  const HZ = [], H = {}, KW = {};
  for (const l of U.split('\n')) {
    if (!l.includes('|')) { HZ.push({ name: l, keys: [] }); continue; }
    const [a, ...ws] = l.split('|'), [c, h, s, e] = a.split(','), u = HZ.at(-1); H[c] = { c, h, s, e, n: `${h} ${s}`, words: [] }; u.keys.push(c);
    for (const w of ws) { const [k, z, d] = w.split(':'); KW[k] = { k, z, d, c }; H[c].words.push(k); u.keys.push(k); }
  }
  const KH = [['一', '한', '일', '1'], ['二', '두', '이', '2'], ['三', '석', '삼', '3'], ['山', '메', '산', '⛰️'], ['水', '물', '수', '💧'], ['火', '불', '화', '🔥'], ['木', '나무', '목', '🌳'], ['日', '날', '일', '☀️'], ['月', '달', '월', '🌙'], ['人', '사람', '인', '🧍'], ['口', '입', '구', '👄'], ['手', '손', '수', '✋'],
    ['四', '넉', '사', '4'], ['五', '다섯', '오', '5'], ['六', '여섯', '육', '6'], ['大', '큰', '대', '🐘'], ['小', '작을', '소', '🐜'], ['上', '윗', '상', '⬆️'], ['下', '아래', '하', '⬇️'], ['土', '흙', '토', '🪴'], ['金', '쇠', '금', '🪙'], ['七', '일곱', '칠', '7'], ['八', '여덟', '팔', '8'], ['九', '아홉', '구', '9'], ['十', '열', '십', '10']].map(([c, h, s, e]) => ({ c, h, s, e, n: `${h} ${s}` }));
  const KHB = Object.fromEntries(KH.map(x => [x.c, x])), some = (a, ok, n) => shuffle(a).filter(ok).slice(0, n);
  const parts = z => [...z].filter(c => H[c]).map(c => `${c} ${H[c].n}`).join(', ');
  const full = w => `<b>${w.k}</b>(${w.z}) = ${w.d}<br><span class="dim">${parts(w.z)}</span>`;

  function kor(key, kind) {
    const base = { topic: H[key] ? 'hz' : 'kw', sub: 'kor', w: key };
    if (H[key]) {
      const x = H[key], b = { ...base, why: `<b>${x.c}</b>는 <b>${x.n}</b>. ${x.words.map(w => `${w}(${KW[w].z})`).join(', ')}에 들어 있어요.` };
      if (kind === 'c2n') return { ...b, q: `<span class="hz">${x.c}</span>`, ans: x.n, opts: shuffle([x.n, ...some(Object.values(H), y => y.c !== x.c && y.h !== x.h, 3).map(y => y.n)]) };
      if (kind === 'n2c') return { ...b, q: `<span class="em sm">${x.e}</span><span class="en">${x.n}</span>`, ans: x.c, big: 1, opts: shuffle([x.c, ...some(Object.values(H), y => y.c !== x.c, 3).map(y => y.c)]) };
      // 소리가 같아도 한자가 다른 낱말을 먼저 섞음
      const w = pick(x.words), no = Object.values(KW).filter(y => !y.z.includes(x.c)), same = some(no, y => y.k.includes(x.s), 2), o = [...same, ...some(no, y => !same.includes(y), 3)].slice(0, 3);
      return { ...b, q: `<small>‘${x.n}’(${x.c})이 들어간 낱말은?</small>`, ans: w, opts: shuffle([w, ...o.map(y => y.k)]), why: `${full(KW[w])}${same.length ? `<br>${same.map(y => `${y.k}(${y.z})`).join(', ')}의 ‘${x.s}’${'은'} 다른 한자예요.` : ''}` };
    }
    const w = KW[key], o = some(Object.values(KW), y => y.k !== w.k && y.c !== w.c, 3), b = { ...base, why: full(w) };
    if (kind === 'mean') return { ...b, q: `<span class="en">${w.k}</span><small class="dim">${w.z}</small>`, ans: w.d, list: 1, opts: shuffle([w.d, ...o.map(y => y.d)]) };
    if (kind === 'which') return { ...b, q: `<small>${w.d}</small>`, ans: w.k, opts: shuffle([w.k, ...o.map(y => y.k)]) };
    const dec = some([...new Set(Object.values(KW).flatMap(y => [...y.k]))], s => !w.k.includes(s), 6 - w.k.length);
    return { ...b, kind: 'spell', q: `<small>${w.d}<br><span class="dim">글자를 차례로 눌러 낱말을 만드세요</span></small>`, ans: w.k, tiles: shuffle([...w.k, ...dec]) };
  }

  /* ---------- 유치원 ---------- */
  const three = (a, lo = 0, hi = 99) => { const s = new Set([a]); for (const d of shuffle([1, -1, 2, -2, 3, -3])) if (s.size < 3 && a + d >= lo && a + d <= hi) s.add(a + d); return shuffle([...s]).map(String); };
  const EM = ['🍎', '⭐', '🐥', '🍓', '🚗', '🎈'], k = (topic, q, ask, ans, o, why) => ({ topic, sub: 'math', q, ask, ans: String(ans), opts: o, why, big: 1 });
  const rows = (e, n) => `<span class="cnt">${Array(n).fill(`<i>${e}</i>`).join('')}</span>`;
  const KMATH = {
    count: { name: '수 세기', from: 0, gen(l) { const n = l === 1 ? R(1, 5) : l === 2 ? R(3, 8) : R(6, 10); return k('count', `${rows(pick(EM), n)}<small>모두 몇 개일까요?</small>`, '모두 몇 개일까요?', n, three(n, 1), `하나씩 짚으며 세어 봐요. 모두 ${n}개!`); } },
    more: { name: '큰 수', from: 0, gen(l) { const o = shuffle(Array.from({ length: l === 1 ? 5 : l === 2 ? 10 : 20 }, (_, i) => i + 1)).slice(0, 3), g = Math.max(...o); return k('more', '<small>가장 큰 수는?</small>', '가장 큰 수는 무엇일까요?', g, o.map(String), `${o.slice().sort((a, b) => a - b).join(', ')} 순서로 커져요. 가장 큰 수는 ${g}!`); } },
    kadd: { name: '모으기', from: 1, gen(l) { const t = l === 1 ? 5 : l === 2 ? 8 : 10, s = R(2, t), a = R(1, s - 1), e = pick(EM); return k('kadd', `${l < 3 ? `<span class="two">${rows(e, a)}<b>+</b>${rows(e, s - a)}</span>` : ''}<span>${a} + ${s - a} = ?</span>`, `${a} 더하기 ${s - a}는 얼마일까요?`, s, three(s, 1), `${a}에서 ${s - a}만큼 더 세면 ${s}!`); } },
    ksub: { name: '덜어 내기', from: 3, gen(l) { const a = R(2, l === 1 ? 5 : l === 2 ? 8 : 10), b = R(1, a - 1), e = pick(EM); return k('ksub', `${l < 3 ? `<span class="cnt">${Array.from({ length: a }, (_, i) => `<i class="${i >= a - b ? 'off' : ''}">${e}</i>`).join('')}</span>` : ''}<span>${a} − ${b} = ?</span>`, `${a} 빼기 ${b}는 얼마일까요?`, a - b, three(a - b), `${a}개에서 ${b}개를 덜어 내면 ${a - b}개!`); } },
    seq: { name: '다음 수', from: 2, gen(l) { const a = R(1, l === 1 ? 5 : l === 2 ? 7 : 15); return k('seq', `<span>${a}, ${a + 1}, ${a + 2}, ?</span>`, '다음에 올 수는 무엇일까요?', a + 3, three(a + 3, 1), `하나씩 커져요. ${a + 2} 다음은 ${a + 3}!`); } }
  };
  function kkor(c, kind) {
    const x = KHB[c], o = some(KH, y => y.c !== c, 2), b = { topic: 'hz', sub: 'kor', w: c, big: 1, why: `<b>${x.c}</b> ${x.e}<br>${x.n}` };
    return kind === 'n2c' ? { ...b, q: `<span class="em">${x.e}</span><small>${x.n}</small>`, ask: `${x.n}, 어떤 글자일까요?`, ans: c, opts: shuffle([c, ...o.map(y => y.c)]) }
      : { ...b, q: `<span class="hz">${c}</span>`, ask: kind === 'hint' ? x.n : '이 글자는 무엇일까요?', ans: x.e, opts: shuffle([x.e, ...o.map(y => y.e)]) };
  }
  function keng(w, kind) {
    const x = byW[w], o = shuffle(WORDS.flatMap(t => t.list)).filter(y => y.w !== w && y.k !== x.k && y.e !== x.e).slice(0, 2);
    return { topic: 'eng', sub: 'eng', w, big: 1, why: `${x.e} <b>${x.w}</b><br>${x.k}`, q: kind === 'hear' ? `<button class="spk" data-say="${w}" aria-label="다시 듣기">🔊</button><small>${w}</small>` : `<span class="en">${w}</span>`, say: w, ans: x.e, opts: shuffle([x.e, ...o.map(y => y.e)]) };
  }
  Object.assign(root.C, { HZ, H, KW, KH, KHB, KMATH, kor, kkor, keng });
})(typeof window === 'undefined' ? globalThis : window);
