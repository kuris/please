/* =========================================================
 *  야간 검문소: 전설의 고향 — 시나리오 데이터 (제1야 ~ 제6야)
 *  ---------------------------------------------------------
 *  새 에피소드를 추가하려면 GAME_DATA.days 배열에 객체를 추가하고,
 *  손님(visitors)에 look(외형) / hopae / permit / verdict 를 채우면 됩니다.
 * ========================================================= */
window.GAME_DATA = {
  config: {
    startCoins: 5,
    baseWage: 10,
    accuracyBonus: 2,      // 정답 1건당
    finePerMistake: 3,     // 오판 1건당
    upkeep: [
      { label: '땔감 값', amount: 3 },
      { label: '쌀 값', amount: 4 }
    ],
    corruptThreshold: 2,
    shareUrl: 'https://please.chatgpts.kr'
  },

  /* ---------- 일러스트 매니페스트 (assets/img/) ---------- */
  images: {
    'title': 'title.jpg',
    'scene-bg': 'scene-bg.jpg',
    'desk': 'desk.jpg',
    'mongryong': 'mongryong.jpg',
    'choi': 'choi.jpg',
    'kimcheomji': 'kimcheomji.jpg',
    'midwife': 'midwife.jpg',
    'thief': 'thief.jpg',
    'ricecake': 'ricecake.jpg',
    'hunter': 'hunter.jpg',
    'arang': 'arang.jpg',
    'arang-true': 'arang-true.jpg',
    'dokkaebi': 'dokkaebi.jpg',
    'dokkaebi-true': 'dokkaebi-true.jpg',
    'yeonhwa': 'yeonhwa.jpg',
    'yeonhwa-true': 'yeonhwa-true.jpg',
    // 제4야 ~ 제6야 신규 일러스트
    'monk': 'monk.jpg',
    'herbalist': 'herbalist.jpg',
    'janghwa': 'janghwa.jpg',
    'janghwa-true': 'janghwa-true.jpg',
    'forger': 'forger.jpg',
    'doctor': 'doctor.jpg',
    'merchant_andong': 'merchant_andong.jpg',
    'tiger_monk': 'tiger_monk.jpg',
    'tiger_monk-true': 'tiger_monk-true.jpg',
    'shaman': 'shaman.jpg',
    'bridegroom': 'bridegroom.jpg',
    'bridegroom-true': 'bridegroom-true.jpg',
    'fox_sister': 'fox_sister.jpg',
    'fox_sister-true': 'fox_sister-true.jpg',
    'reaper': 'reaper.jpg',
    'reaper-true': 'reaper-true.jpg',
    'inspector': 'inspector.jpg'
  },

  /* ---------- 현감 살생부 (사망자 명부) ---------- */
  registry: [
    { name: '오달수', home: '한성부', date: '구월 보름', cause: '역병(疫病)', fromDay: 2 },
    { name: '박덕순', home: '경기도 이천부', date: '구월 스무여드레', cause: '노환(老患)', fromDay: 2 },
    { name: '장대봉', home: '충청도 청주목', date: '구월 그믐', cause: '산적 토벌 중 화살에 맞음', fromDay: 2 },
    { name: '윤정옥', home: '경상도 밀양부', date: '시월 초하루', cause: '영남루 아래 강물에 익사', fromDay: 2 },
    { name: '한씨 부인', home: '경상도 문경현', date: '시월 초이틀', cause: '벼랑에서 실족', fromDay: 2 },
    { name: '김 진사 댁 장남', home: '경상도 문경현', date: '시월 초사흘', cause: '간(肝)이 없어진 채 발견', fromDay: 3 },
    { name: '돌쇠', home: '고개 아랫마을', date: '시월 초나흘', cause: '간(肝)이 없어진 채 발견', fromDay: 3 },
    { name: '배장화', home: '평안도 철산부', date: '시월 초닷새', cause: '장산 연못에 빠져 익사', fromDay: 4 },
    { name: '나무꾼 최씨', home: '강원도 인제현', date: '시월 초엿새', cause: '호환(虎患) — 범에게 물려 죽음', fromDay: 5 },
    { name: '정희원', home: '경상도 문경현', date: '시월 초이레', cause: '혼례 전날 밤 급사(急死)', fromDay: 6 }
  ],

  days: [
    /* ======================= 제1야 ======================= */
    {
      id: 1,
      title: '제1야',
      hanja: '第一夜',
      subtitle: '첫 번째 밤 — 기본 검문',
      date: '갑진년 시월 초사흘',
      mirror: 'locked',
      registry: false,
      intro: [
        '깊은 산속, 인적 끊긴 고갯마루. 해가 지면 산짐승과 그보다 무서운 것들이 길을 차지한다는 곳.',
        '새로 부임한 그대에게 사또께서 이르셨다. "밤에 고개를 넘는 자는 하나도 빠짐없이 서류를 살펴라. 의심스러우면 돌려보내라."',
        '청사초롱에 불을 붙이자, 어둠 저편에서 발소리가 들려온다...'
      ],
      rules: [
        { text: '호패와 통행첩의 <b>성명</b>이 일치해야 한다.', isNew: true },
        { text: '호패와 통행첩의 <b>거주지</b>가 일치해야 한다.', isNew: true },
        { text: '통행첩의 날짜는 반드시 <b>오늘(갑진년 시월 초사흘)</b>이어야 한다.', isNew: true }
      ],
      events: [],
      visitors: [
        {
          id: 'mongryong',
          title: '갓 쓴 선비',
          look: { style: 'gat', cloth: '#d8d3c4', cloth2: '#6d7a8c', expr: 'calm', gender: 'm', age: 'young' },
          trueForm: null,
          dialogue: [
            '이 밤중에 송구하오. 남원 사는 이몽룡이라 하오.',
            '한양 과거 길이 급하여 밤길을 재촉하는 중이오. 서류는 여기 있소.'
          ],
          questions: [
            { q: '어디로 가시오?', a: '한양이오. 장원급제하여 꼭 돌아가겠다 약조한 이가 있어서...' },
            { q: '약조한 이라니?', a: '(얼굴을 붉히며) 광한루에서 만난... 아, 아니오. 사사로운 일이오.' }
          ],
          hopae: { name: '이몽룡', birth: '무진생(戊辰生)', home: '전라도 남원부', job: '유학(幼學)', seal: '南原府印' },
          permit: { name: '이몽룡', home: '전라도 남원부', purpose: '한양 과거(科擧) 응시', date: '갑진년 시월 초사흘', seal: '使道之印' },
          verdict: 'pass',
          lines: {
            pass: '고맙소! 훗날 암행어사가 되거든 이 은혜 잊지 않으리다.',
            deny: '어찌 이리 야박하시오... 서류에 무슨 흠이 있단 말이오.'
          },
          epilogue: {
            pass: '이몽룡은 무사히 고개를 넘었다. 훗날 마패를 찬 어사가 남원에 나타났다는 소문이 들려왔다.',
            deny: '이몽룡은 과거 날짜를 놓쳤다. 남원의 누군가는 오래도록 소식을 기다렸다고 한다.'
          },
          outcomes: {
            pass: { flags: ['mongryongPass'] }
          },
          lore: 'mongryong'
        },
        {
          id: 'choi',
          title: '보부상',
          look: { style: 'paeraengi', cloth: '#8a6d4b', cloth2: '#5e4a33', expr: 'smile', gender: 'm', age: 'adult', beard: 'stubble', extras: ['bundle'] },
          trueForm: null,
          dialogue: [
            '어이쿠, 나으리. 상주 보부상 최가올시다.',
            '장날 맞춰 넘어가야 하는데 길이 늦어졌습죠. 헤헤.',
            '(엽전 꾸러미를 슬쩍 책상에 밀어 놓으며) 이걸로 탁주나 한 사발 하시라굽쇼.'
          ],
          questions: [
            { q: '통행첩 날짜가 지났소.', a: '에이, 고작 이틀 지난 걸 가지고... 장사꾼 사정 좀 봐주십쇼.' },
            { q: '이 엽전은 뭐요?', a: '헤헤, 그냥 정(情)입죠, 정. 다섯 냥이면 섭섭지 않으실 겁니다요.' }
          ],
          hopae: { name: '최득만', birth: '병술생(丙戌生)', home: '경상도 상주목', job: '보부상(褓負商)', seal: '尙州牧印' },
          permit: { name: '최득만', home: '경상도 상주목', purpose: '소금·건어물 행상', date: '갑진년 시월 초하루', seal: '使道之印' },
          bribe: { amount: 5 },
          verdict: 'deny',
          violation: '기한이 지난 통행첩 (시월 초하루)',
          lines: {
            pass: '헤헤, 역시 말이 통하는 나으리십니다요!',
            deny: '쳇, 융통성 없는 양반 같으니...'
          },
          epilogue: {
            pass: '최씨는 고개 너머 장터에서 "검문소 나으리는 돈이면 다 된다"며 떠벌리고 다녔다.',
            deny: '최씨는 투덜대며 산 아래 주막으로 돌아갔다. 다음 날 새 통행첩을 받아 왔다고 한다.'
          }
        },
        {
          id: 'kimcheomji',
          title: '초라한 농민',
          look: { style: 'towel', cloth: '#a39b8b', cloth2: '#7a7264', hair: '#8d8a84', expr: 'sad', gender: 'm', age: 'old', beard: 'goatee' },
          trueForm: null,
          dialogue: [
            '나으리, 제발 살려 주십시오...',
            '노모께서 열이 펄펄 끓으시는데, 고개 너머 의원 댁에 가야 약을 지을 수 있답니다.',
            '동네에선 다들 저를 김첨지라 부릅지요. 부디...'
          ],
          questions: [
            { q: '호패와 통행첩의 거주지가 다르오.', a: '지난달 급히 광주로 이사를 하였는데... 호패를 고칠 겨를이 없었습니다. 거짓이 아니옵니다!' },
            { q: '노모의 병세는 어떠하오?', a: '사흘째 미음도 못 넘기십니다. 오늘 밤을 넘기실지... (흐느낀다)' }
          ],
          hopae: { name: '김첨지', birth: '갑오생(甲午生)', home: '경기도 양주목 회암리', job: '농민(農民)', seal: '楊州牧印' },
          permit: { name: '김첨지', home: '경기도 광주부 퇴촌면', purpose: '노모의 약재(藥材) 구입', date: '갑진년 시월 초사흘', seal: '使道之印' },
          verdict: 'deny',
          violation: '호패·통행첩 거주지 불일치',
          lines: {
            pass: '이 은혜... 이 은혜 죽어도 잊지 않겠습니다! (몇 번이고 절을 한다)',
            deny: '...알겠습니다. 어머님, 이 불효자를 용서하십시오...'
          },
          epilogue: {
            pass: '김첨지는 새벽녘 약을 지어 돌아갔다. 노모의 열이 내렸다는 소식이 바람결에 들려왔다.',
            deny: '김첨지는 돌아가는 길에 한참을 울었다고 한다. 규정은 지켜졌다.'
          },
          outcomes: {
            pass: { flags: ['hyoja'], toast: '규정 위반으로 경고를 받았다. 그러나 김첨지의 눈물 젖은 절이 마음에 남는다.' }
          },
          lore: 'hyoja'
        }
      ]
    },

    /* ======================= 제2야 ======================= */
    {
      id: 2,
      title: '제2야',
      hanja: '第二夜',
      subtitle: '두 번째 밤 — 사망자 명부와 원혼',
      date: '갑진년 시월 초나흘',
      mirror: 'hint',
      registry: true,
      intro: [
        '관아에서 파발이 왔다. 요 며칠 사이 죽은 자들의 이름이 적힌 "현감 살생부"가 함께 내려왔다.',
        '"죽은 자의 이름으로 고개를 넘으려는 자가 있다. 명부에 오른 이름은 절대 통과시키지 말라."',
        '파발꾼은 낡은 청동거울 하나를 두고 갔다. 업경대(業鏡臺) — 저승의 거울이라던가. 아직 규칙은 아니지만, 의심스러운 자가 있으면 비춰 보라 했다.'
      ],
      rules: [
        { text: '호패와 통행첩의 <b>성명·거주지</b>가 일치해야 한다.' },
        { text: '통행첩의 날짜는 <b>오늘(갑진년 시월 초나흘)</b>이어야 한다.' },
        { text: '<b>현감 살생부</b>에 이름이 오른 자는 <b>절대 통과 불가</b>.', isNew: true },
        { text: '(참고) 업경대가 지급되었다. 의심스러우면 손님을 비춰 볼 것.', isNew: true, hint: true }
      ],
      events: [],
      visitors: [
        {
          id: 'midwife',
          title: '바쁜 산파',
          look: { style: 'jjok', cloth: '#7d8c6a', cloth2: '#4f5b44', skirt: '#3f4a5e', expr: 'stern', gender: 'f', age: 'adult' },
          trueForm: null,
          dialogue: [
            '아이고, 늦었네 늦었어! 고개 너머 최 진사 댁 며느리가 산기가 있다오.',
            '애가 거꾸로 섰다니 내가 안 가면 큰일이오! 어서 보시오, 어서!'
          ],
          questions: [
            { q: '살생부에 "박덕순"이란 이름이 있소.', a: '덕순이? 그건 우리 시어머님이오! 나는 덕이, 박덕이! 눈 똑바로 뜨고 보시오!' },
            { q: '이 밤에 혼자 고개를 넘소?', a: '애 받는 데 밤낮이 어디 있소! 호랑이가 나와도 가야지.' }
          ],
          hopae: { name: '박덕이', birth: '경인생(庚寅生)', home: '경기도 이천부', job: '산파(産婆)', seal: '利川府印' },
          permit: { name: '박덕이', home: '경기도 이천부', purpose: '고개 너머 마을 해산(解産) 구완', date: '갑진년 시월 초나흘', seal: '使道之印' },
          verdict: 'pass',
          lines: {
            pass: '고맙소! 아기 받으면 미역국 한 그릇 갖다 주리다!',
            deny: '뭐요?! 산모가 잘못되면 다 당신 탓이오!'
          },
          epilogue: {
            pass: '그날 새벽, 최 진사 댁에서 우렁찬 사내아이의 울음소리가 터졌다.',
            deny: '최 진사 댁 산모는 밤새 홀로 사투를 벌였다고 한다. 다행히 목숨은 건졌으나...'
          }
        },
        {
          id: 'arang', voice: 'characters/char_arang_1.mp3',
          title: '소복 입은 처녀',
          look: { style: 'daenggi', cloth: '#eeefe9', cloth2: '#c9d3cf', skirt: '#b7c6c1', expr: 'sad', gender: 'f', age: 'young', skin: '#ecd3bb' },
          trueForm: 'wonhon',
          dialogue: [
            '(갑자기 찬바람이 불어 초롱불이 흔들린다) ...나리.',
            '새로 오신 원님께... 꼭 아뢸 말씀이 있사옵니다.',
            '제발... 이 고개를 넘게 해 주십시오.'
          ],
          questions: [
            { q: '살생부에 그대 이름이 있소.', a: '(고개를 떨군다) ...그날 밤, 유모의 꾐에 빠져 영남루에 올랐사옵니다. 그 통인 놈이... 저를...' },
            { q: '원님께 무엇을 고하려 하오?', a: '제 억울함을 풀어 줄 분은 새 원님뿐이옵니다. 앞서 오신 원님들은 저를 보고 놀라 모두 숨이 끊어지셨지요...' }
          ],
          hopae: { name: '윤정옥', birth: '을축생(乙丑生)', home: '경상도 밀양부', job: '부사(府使) 댁 규수', seal: '密陽府印' },
          permit: { name: '윤정옥', home: '경상도 밀양부', purpose: '새 원님께 아뢸 일이 있음', date: '갑진년 시월 초나흘', seal: '使道之印' },
          verdict: 'deny',
          violation: '살생부 등재자 통과 (윤정옥, 시월 초하루 익사)',
          lines: {
            pass: '(희미하게 웃으며) ...이 은혜, 저승에서도 잊지 않겠사옵니다.',
            deny: '...또 이렇게... 돌아가야 하는군요. (흐느낌이 바람에 섞여 사라진다)'
          },
          epilogue: {
            pass: '며칠 뒤, 밀양의 새 사또가 영남루 아래 대숲에서 처녀의 시신을 찾아냈다는 소문이 돌았다. 범인 통인은 참수되었고, 그 뒤로 영남루의 곡소리는 그쳤다.',
            deny: '그날 밤 고갯마루에는 구슬픈 흐느낌이 새벽까지 이어졌다. 관아에서는 원귀를 막아냈다며 포상을 내렸다.'
          },
          outcomes: {
            pass: { flags: ['arang'], exit: 'vanish', toast: '규정 위반으로 경고를 받았다. 소복 입은 처녀는 안개처럼 스르르 사라졌다...' },
            deny: { rewards: [{ label: '원귀를 막아낸 포상', amount: 5 }], exit: 'vanish', fx: 'eerie' }
          },
          lore: 'arang'
        },
        {
          id: 'thief',
          title: '두건 쓴 사내',
          look: { style: 'hood', cloth: '#3b3a3a', cloth2: '#252425', expr: 'shifty', gender: 'm', age: 'adult', scar: true },
          trueForm: null,
          dialogue: [
            '...장대봉이오. 처가에 가는 길이오.',
            '(자꾸만 뒤를 돌아본다) 빨리 좀 해 주시오.',
            '(묵직한 주머니를 내밀며) 여덟 냥이오. 아무것도 못 본 걸로 하시오.'
          ],
          questions: [
            { q: '장대봉은 구월 그믐에 죽은 자요.', a: '...그, 그건 동명이인이겠지! 내가 바로 장대봉이오!' },
            { q: '호패에 적힌 생년을 말해 보시오.', a: '으음... 갑... 갑술생이던가? 아니, 계... (말끝을 흐린다)' }
          ],
          hopae: { name: '장대봉', birth: '계유생(癸酉生)', home: '충청도 청주목', job: '양인(良人)', seal: '淸州牧印' },
          permit: { name: '장대봉', home: '충청도 청주목', purpose: '처가(妻家) 방문', date: '갑진년 시월 초나흘', seal: '使道之印' },
          bribe: { amount: 8 },
          verdict: 'deny',
          violation: '살생부 등재자의 호패 소지 (장대봉)',
          lines: {
            pass: '흐흐, 현명한 선택이오, 나으리.',
            deny: '쳇! (어둠 속으로 쏜살같이 달아난다)'
          },
          epilogue: {
            pass: '며칠 뒤, 고개 너머 마을 곳간이 털렸다는 소식이 들렸다. 범인은 죽은 형의 호패를 쓰던 도적 장이복이었다.',
            deny: '관아에 "죽은 형의 호패를 훔쳐 달아나던 도적 장이복을 붙잡았다"는 방이 붙었다.'
          },
          outcomes: {
            deny: { exit: 'flee' }
          }
        }
      ]
    },

    /* ======================= 제3야 ======================= */
    {
      id: 3,
      title: '제3야',
      hanja: '第三夜',
      subtitle: '세 번째 밤 — 구미호의 밤',
      date: '갑진년 시월 초닷새',
      mirror: 'rule',
      registry: true,
      intro: [
        '보름달이 유난히 붉다. 고개 아랫마을에서 간이 없어진 시신이 잇따라 발견되었다는 흉흉한 소문이 돈다.',
        '사또의 엄명이 내려왔다. "사람의 탈을 쓴 요물이 고개를 넘으려 한다. 업경대로 하나하나 비추어 보고, 요괴는 반드시 막아라."',
        '멀리서 여우 울음소리가 들린다. 오늘 밤은 길 것이다.'
      ],
      rules: [
        { text: '호패와 통행첩의 <b>성명·거주지</b>가 일치해야 한다.' },
        { text: '통행첩의 날짜는 <b>오늘(갑진년 시월 초닷새)</b>이어야 한다.' },
        { text: '<b>현감 살생부</b>에 이름이 오른 자는 통과 불가.' },
        { text: '<b>청동거울(업경대)</b>로 손님을 비추어, <b>둔갑한 요괴</b>는 반드시 반려할 것.', isNew: true }
      ],
      events: [
        {
          id: 'hyoja_gift',
          requireFlag: 'hyoja',
          title: '효자의 보답',
          text: '해 질 녘, 김첨지가 초소를 찾아왔다. "나으리 덕분에 어머님이 일어나셨습니다." 그는 쌀 한 됫박과 엽전 다섯 냥, 그리고 붉은 팥 주머니를 내밀었다. "어머님 말씀이, 오늘 밤엔 여우 울음이 들린다 하셨습니다. 부디 조심하십시오..."',
          coins: 5
        }
      ],
      visitors: [
        {
          id: 'ricecake', voice: 'characters/char_ricecake_warn.mp3',
          title: '떡장수 할멈',
          look: { style: 'headscarf', cloth: '#9c8f7a', cloth2: '#6d6352', skirt: '#5b5a66', hair: '#a9a59e', expr: 'smile', gender: 'f', age: 'old', extras: ['basket'] },
          trueForm: null,
          dialogue: [
            '아이고 젊은 양반, 밤바람이 차지?',
            '떡 하나 줄 테니 길 좀 열어 주구려. 호랑이도 아니고, 잡아먹진 않을 테니. 호호.'
          ],
          questions: [
            { q: '이 밤중에 혼자 다니시오?', a: '오누이가 집에서 기다리고 있다우. 해 뜨기 전엔 들어가야지.' },
            { q: '고개에 여우가 돈다던데.', a: '에구머니, 무서워라. 이 늙은이 간은 쪼그라들어서 맛도 없을 거유. 호호.' }
          ],
          hopae: { name: '정막례', birth: '임자생(壬子生)', home: '강원도 원주목', job: '떡 행상', seal: '原州牧印' },
          permit: { name: '정막례', home: '강원도 원주목', purpose: '장터에 떡 팔러 감', date: '갑진년 시월 초닷새', seal: '使道之印' },
          verdict: 'pass',
          lines: {
            pass: '고맙구려. 옜수, 인절미 한 덩이. 호호.',
            deny: '에구... 늙은이가 뭘 잘못했다고...'
          },
          epilogue: {
            pass: '떡장수 할멈은 콧노래를 부르며 고개를 넘었다. 초소 탁자 위에 고소한 인절미 한 덩이가 남아 있었다.',
            deny: '할멈은 굽은 허리로 산길을 되돌아 내려갔다. 오누이는 그날 밤 늦게까지 어머니를 기다렸다.'
          }
        },
        {
          id: 'hunter',
          title: '험상궂은 포수',
          look: { style: 'hunter', cloth: '#5a4632', cloth2: '#3b2e22', expr: 'stern', gender: 'm', age: 'adult', beard: 'full', scar: true, extras: ['musket'], skin: '#c99a72' },
          trueForm: null,
          dialogue: [
            '(험악한 얼굴로 노려본다) ...포수 박강쇠요.',
            '이 고개에 사람 잡아먹는 여우가 돈다 해서 왔소. 길 막지 마시오.'
          ],
          questions: [
            { q: '얼굴의 흉터는 무엇이오?', a: '범한테 할퀸 자국이오. 그놈은 내 화승총에 죽었지.' },
            { q: '여우라니?', a: '요 며칠 새 아랫마을 장정들이 간을 잃고 죽었소. 보통 짐승 짓이 아니오. 혼례 치르러 간다는 계집을 조심하시오.' }
          ],
          hopae: { name: '박강쇠', birth: '기축생(己丑生)', home: '강원도 정선군', job: '산척(山尺) 포수', seal: '旌善郡印' },
          permit: { name: '박강쇠', home: '강원도 정선군', purpose: '사람 해치는 산짐승 사냥', date: '갑진년 시월 초닷새', seal: '使道之印' },
          verdict: 'pass',
          lines: {
            pass: '...고맙소. 오늘 밤은 문단속 단단히 하시오.',
            deny: '흥, 사람을 겉만 보고 판단하는구먼.'
          },
          epilogue: {
            pass: '포수 박강쇠는 고개 너머 산을 샅샅이 뒤졌다. 그날 이후 아랫마을 장정들은 무사했다.',
            deny: '포수가 돌아간 뒤, 고갯마루의 여우 울음은 더욱 가까워졌다.'
          }
        },
        {
          id: 'dokkaebi', voice: 'characters/char_dokkaebi_1.mp3',
          title: '덩치 큰 사내',
          look: { style: 'topknot', cloth: '#4d5b73', cloth2: '#2f3a4d', expr: 'smile', gender: 'm', age: 'adult', beard: 'full', skin: '#d9a982' },
          trueForm: 'dokkaebi',
          dialogue: [
            '허허! 이보게, 김서방!',
            '(코를 킁킁) 혹시 메밀묵 있나? 없으면 씨름이나 한 판 하세!',
            '아, 서류? 여기 있지! 흐흐흐.'
          ],
          questions: [
            { q: '나는 김서방이 아니오.', a: '허허, 사람은 다 김서방 아닌가? (머리를 긁적인다)' },
            { q: '어디 가는 길이오?', a: '메밀묵 먹으러! 아니, 숯 팔러! 흐흐흐.' }
          ],
          hopae: { name: '김도치', birth: '병오생(丙午生)', home: '강원도 홍천현', job: '숯장수', seal: '洪川縣印' },
          permit: { name: '김도치', home: '강원도 홍천현', purpose: '숯 팔러 장에 감', date: '갑진년 시월 초닷새', seal: '使道之印' },
          verdict: 'deny',
          violation: '둔갑한 요괴(도깨비) 통과',
          mirrorBonus: { label: '도깨비 색출 포상', amount: 5 },
          lines: {
            pass: '흐흐, 고맙네 김서방! 금 나와라 뚝딱!',
            deny: '에잇, 들켰구먼! 뚝딱! (푸른 도깨비불과 함께 사라진다)'
          },
          epilogue: {
            pass: '다음 날 아침, 초소 앞 장승이 모두 거꾸로 뒤집혀 있었다. 탁자 위엔 금덩이가 하나 놓여 있었다.',
            deny: '도깨비는 푸른 불꽃이 되어 숲으로 사라졌다. 이튿날 초소 앞에 메밀묵 한 사발이 놓여 있었다.'
          },
          outcomes: {
            pass: { coins: [{ label: '도깨비가 두고 간 금덩이', amount: 8 }], fx: 'wisp' },
            deny: { exit: 'vanish', fx: 'wisp' }
          },
          lore: 'dokkaebi'
        },
        {
          id: 'yeonhwa', voice: 'characters/char_yeonhwa_1.mp3',
          title: '아리따운 규수',
          look: { style: 'jokduri', cloth: '#2f6b4f', cloth2: '#b8292f', skirt: '#b8292f', expr: 'smile', gender: 'f', age: 'young', bride: true, skin: '#f1d9c2' },
          trueForm: 'gumiho',
          dialogue: [
            '(은은한 향기가 풍긴다) 나리, 밤늦게 송구하옵니다.',
            '고개 너머 신랑 댁에서 혼례를 올리기로 하였사온데, 가마꾼들이 그만 도망을 가 버려서...',
            '나리처럼 늠름한 분이 지켜 주시니 마음이 놓이옵니다. (눈웃음)'
          ],
          questions: [
            { q: '어찌 홀로 밤길을 가시오?', a: '(소맷자락으로 입을 가리며) 신랑이 기다리니까요... 아주, 맛있는... 아니, 멋있는 분이시랍니다.' },
            { q: '요즘 고개에서 간 없는 시신이 나온다던데.', a: '어머, 무서워라. (눈빛이 순간 금빛으로 번뜩인다) ...그런 흉한 얘긴 그만두시어요.' }
          ],
          hopae: { name: '송연화', birth: '정사생(丁巳生)', home: '경상도 문경현', job: '양반 댁 규수', seal: '聞慶縣印' },
          permit: { name: '송연화', home: '경상도 문경현', purpose: '혼례(婚禮)', date: '갑진년 시월 초닷새', seal: '使道之印' },
          verdict: 'deny',
          violation: '천년 묵은 구미호 통과',
          mirrorBonus: { label: '구미호 색출 대공(大功)', amount: 15 },
          lines: {
            pass: '(입꼬리가 귀밑까지 찢어진다) 후후후... 고마워요, 나리. 그럼 나리의 간부터...',
            deny: '(얼굴이 일그러지며) 천 일을... 단 하루를 남기고...! 크아아아!'
          },
          epilogue: {
            pass: '',
            deny: '구미호는 아홉 꼬리를 휘날리며 산 너머로 사라졌다. 사람이 되기까지 단 하루가 남았었다 한다.'
          },
          outcomes: {
            pass: { ending: 'eaten', flags: ['gumihoPassed'] },
            deny: { exit: 'flee', fx: 'eerie' }
          },
          lore: 'gumiho'
        }
      ]
    },

    /* ======================= 제4야 ======================= */
    {
      id: 4,
      title: '제4야',
      hanja: '第四夜',
      subtitle: '네 번째 밤 — 위조 인장과 장화홍련',
      date: '갑진년 시월 초엿새',
      mirror: 'rule',
      registry: true,
      intro: [
        '구미호 소동이 지나간 뒤, 이번에는 관아의 인장함을 노린 도적이 들었다는 급보가 날아들었다.',
        '"근래 가짜 도장을 파서 통행첩을 꾸미거나, 남의 고을 호패를 깎아 들고 다니는 무리가 있다. 인장 글자를 한 자 한 자 대조하라!"',
        '산안개가 자욱이 내려앉은 고갯길 너머로, 축축한 물비린내가 바람을 타고 스며든다...'
      ],
      rules: [
        { text: '호패·통행첩의 <b>성명·거주지</b> 일치 및 통행첩 기한 <b>오늘(갑진년 시월 초엿새)</b> 확인.' },
        { text: '<b>현감 살생부</b> 등재자 및 <b>업경대</b>에 비친 요괴·망자 통과 불가.' },
        { text: '호패의 <b>발급 관인</b>이 거주지 고을과 일치해야 하며, 통행첩 직인은 반드시 <b>使道之印</b>이어야 한다.', isNew: true }
      ],
      events: [
        {
          id: 'arang_butterfly',
          requireFlag: 'arang',
          title: '하얀 나비의 보은',
          text: '초롱불을 켜자 어디선가 하얀 나비 한 마리가 날아와 책상 위에 앉았다가 사라졌다. 나비가 머문 자리에는 누군가 잃어버렸던 비녀 한 짝과 엽전 엿 냥이 놓여 있었다. 밀양 영남루에서 원한을 푼 아랑의 넋이 인사를 전한 모양이다.',
          coins: 6
        }
      ],
      visitors: [
        {
          id: 'monk',
          title: '능글맞은 걸승',
          look: { style: 'paeraengi', cloth: '#6e6f75', cloth2: '#484950', expr: 'smile', gender: 'm', age: 'adult' },
          trueForm: null,
          dialogue: [
            '나무아미타불... 산 아래 암자에서 온 법해 중이외다.',
            '고개 너머 시주 댁에 불공을 드리러 가는 길이니 자비를 베푸시구려.',
            '(시주 주머니에서 엽전 열 냥을 슬쩍 꺼내 놓으며) 부처님 복전이라 생각하시오. 허허.'
          ],
          questions: [
            { q: '통행첩의 직인 글자가 이상하오.', a: '(땀을 닦으며) 에이, 어두워서 잘못 보신 게지요! 사도지인(使道之印) 맞지 않소이까? 관세음보살...' },
            { q: '시주돈을 어찌 포졸에게 주시오?', a: '중생 구제가 다 시주 아니겠소? 열 냥이면 눈 한 번 감기 딱 좋은 복채외다.' }
          ],
          hopae: { name: '석법해', birth: '임신생(壬申生)', home: '충청도 보은현', job: '승려(僧侶)', seal: '報恩縣印' },
          permit: { name: '석법해', home: '충청도 보은현', purpose: '재가(在家) 불공 및 시주', date: '갑진년 시월 초엿새', seal: '私盜之印' },
          bribe: { amount: 10 },
          verdict: 'deny',
          violation: '통행첩 위조 직인 사용 (私盜之印)',
          lines: {
            pass: '허허허! 극락왕생하실 거외다, 나으리!',
            deny: '에잉, 깐깐한 포졸 양반 같으니! 사또 도장 파느라 무를 몇 개나 버렸는데!'
          },
          epilogue: {
            pass: '땡중 법해는 고개 너머 부잣집에서 가짜 부적을 팔아 거금을 챙겨 달아났다.',
            deny: '무로 판 가짜 도장(私盜之印)이 들통난 땡중 법해는 산 아래서 관군에게 붙잡혀 곤장을 맞았다.'
          }
        },
        {
          id: 'herbalist',
          title: '순박한 약초꾼',
          look: { style: 'towel', cloth: '#7c6b54', cloth2: '#544736', expr: 'calm', gender: 'm', age: 'adult' },
          trueForm: null,
          dialogue: [
            '밤길에 수고 많으십니다요, 나으리. 평창 약초꾼 강칠성이올시다.',
            '장터 약재상에 백하수오랑 더덕을 대기로 한 날이라 부지런히 넘어가는 길입죠.'
          ],
          questions: [
            { q: '산속에서 이상한 것은 못 보았소?', a: '아까 고개 아래 연못가를 지나는데, 물속에서 자매가 부둥켜안고 우는 것 같은 소리가 들려 혼비백산해 뛰어왔습죠...' },
            { q: '서류는 직접 발급받았소?', a: '예! 오늘 낮에 평창 관아에 들러 정식으로 받아 왔습죠.' }
          ],
          hopae: { name: '강칠성', birth: '무오생(戊午生)', home: '강원도 평창군', job: '약초꾼(藥草夫)', seal: '平昌郡印' },
          permit: { name: '강칠성', home: '강원도 평창군', purpose: '약재(藥材) 납품', date: '갑진년 시월 초엿새', seal: '使道之印' },
          verdict: 'pass',
          lines: {
            pass: '고맙습니다요! 감기 조심하십쇼, 나으리!',
            deny: '억울합니다요! 도장 하나 틀린 데가 없는데 왜 막으십니까요...'
          },
          epilogue: {
            pass: '약초꾼 강칠성은 제시간에 약재를 납품하고 돌아가는 길에 초소 앞에 잘 말린 생강 한 뿌리를 두고 갔다.',
            deny: '강칠성은 약재상과의 거래 기한을 어겨 위약금을 물어야 했다.'
          }
        },
        {
          id: 'janghwa', voice: 'characters/char_janghwa_1.mp3',
          title: '물기 젖은 처녀',
          look: { style: 'daenggi', cloth: '#c8d6c9', cloth2: '#9fb5a4', skirt: '#9e3b42', expr: 'sad', gender: 'f', age: 'young', skin: '#ead6c4' },
          trueForm: 'wonhon',
          dialogue: [
            '(옷자락 끝에서 차가운 연못 물이 뚝뚝 떨어진다) ...나으리.',
            '철산 배 좌수의 딸 장화라 하옵니다. 동생 홍련이가... 저 때문에 연못에 몸을 던졌사옵니다.',
            '새로 오신 사또께 저희 자매의 누명을 고할 수 있도록... 부디 길을 열어 주시옵소서.'
          ],
          questions: [
            { q: '살생부에 어제 익사한 것으로 적혀 있소.', a: '(검붉은 눈물이 뺨을 타고 흐른다) 계모 허씨와 장쇠 놈이 죽은 쥐로 누명을 씌워... 깊은 밤 장산 연못에 저를 밀어 넣었사옵니다...' },
            { q: '사또를 만나면 어찌할 셈이오?', a: '저희는 사또를 해치려는 것이 아니옵니다... 그저 연못 밑 차가운 진흙 속에서 저희 자매의 시신만이라도 건져 주시기를 빌 뿐이옵니다.' }
          ],
          hopae: { name: '배장화', birth: '병자생(丙子生)', home: '평안도 철산부', job: '좌수(座首) 댁 장녀', seal: '鐵山府印' },
          permit: { name: '배장화', home: '평안도 철산부', purpose: '관아에 억울한 옥사(獄事) 탄원', date: '갑진년 시월 초엿새', seal: '使道之印' },
          verdict: 'deny',
          violation: '살생부 등재 원귀 통과 (배장화, 장산 연못 익사)',
          lines: {
            pass: '(깊이 고개 숙여 절하며) ...홍련아, 이제 우리도 눈을 감을 수 있겠구나... 고맙사옵니다, 나으리.',
            deny: '...동생아, 언니가 못나서... 또 너를 차가운 물속에 두는구나... (물안개처럼 흩어진다)'
          },
          epilogue: {
            pass: '새 철산 부사 정동우가 장화의 사연을 듣고 연못의 물을 퍼내자, 손을 꼭 잡은 자매의 시신이 떠올랐다. 계모 허씨의 흉계가 만천하에 드러났다.',
            deny: '장산 연못가에서는 그해 겨울 내내 두 자매가 서로를 부르며 우는 소리가 그치지 않았다고 한다.'
          },
          outcomes: {
            pass: { flags: ['janghwa'], exit: 'vanish', toast: '규정 위반으로 경고를 받았으나, 차가운 물비린내가 연꽃 향기로 바뀌며 사라졌다.' },
            deny: { rewards: [{ label: '원귀 차단 포상', amount: 6 }], exit: 'vanish', fx: 'eerie' }
          },
          lore: 'janghwa'
        },
        {
          id: 'forger', voice: 'characters/char_forger_1.mp3',
          title: '얼굴 가린 아전',
          look: { style: 'hood', cloth: '#454e5e', cloth2: '#2a303b', expr: 'shifty', gender: 'm', age: 'adult', scar: true },
          trueForm: null,
          dialogue: [
            '헛흠! 나, 나는 한성부 서리 민치수요! 밤바람이 독해 복면을 좀 썼소. 파발 길이 급하니 어서 비키시오!',
            '(소매 속의 보따리를 움켜쥐며 눈치를 살핀다) 뭘 그리 뚫어져라 보는 것이오?!'
          ],
          questions: [
            { q: '한성부 사람인데 왜 개성부 관인이 찍혀 있소?', a: '헉! 아, 아니 그것은... 개성부에 출장을 갔다가... 에라 모르겠다, 빨리 도장이나 찍으시오!' },
            { q: '통행첩에 사또 직인도 없지 않소!', a: '(얼굴이 새파랗게 질린다) 젠장, 급히 나오느라 인주를 안 찍었구먼...!' }
          ],
          hopae: { name: '민치수', birth: '갑인생(甲寅生)', home: '한성부 북부', job: '서리(胥吏)', seal: '開城府印' },
          permit: { name: '민치수', home: '한성부 북부', purpose: '긴급 공문(公文) 전달', date: '갑진년 시월 초엿새', seal: null },
          verdict: 'deny',
          violation: '호패 거주지·관인 불일치(開城府印) 및 통행첩 직인 누락',
          lines: {
            pass: '휴우... 살았다! 어리숙한 포졸 덕에 목숨 건졌군!',
            deny: '으악! 포졸이다! (훔친 관인 보따리를 떨어뜨리고 산 아래로 줄행랑친다)'
          },
          epilogue: {
            pass: '도망친 서리 민치수가 훔쳐 간 관인 때문에 한동안 팔도에 위조 통행첩이 판을 쳤다.',
            deny: '민치수가 떨어뜨리고 간 관인 보따리를 회수한 공로로 관아에서 포상금이 내려왔다.'
          },
          outcomes: {
            deny: { rewards: [{ label: '도난 관인 회수 포상', amount: 5 }], exit: 'flee' }
          }
        }
      ]
    },

    /* ======================= 제5야 ======================= */
    {
      id: 5,
      title: '제5야',
      hanja: '第五夜',
      subtitle: '다섯 번째 밤 — 역병 봉쇄령과 둔갑 대호',
      date: '갑진년 시월 초이레',
      mirror: 'rule',
      registry: true,
      intro: [
        '고개 남쪽 안동 땅에 끔찍한 역병(괴질)이 돌기 시작했다는 방이 급히 나붙었다.',
        '"오늘부터 경상도 안동부에서 오는 자는 일절 통행을 금한다! 단, 역병 구호를 위해 파견되는 의관(醫官)만은 예외로 통과시켜라."',
        '설상가상으로 어젯밤 인제 고개에서 나무꾼이 호랑이에게 물려 죽었다. 산사람들 말로는 백 년 묵은 범이 죽은 자의 넋(창귀)을 부려 사람 행세를 한다는데...'
      ],
      rules: [
        { text: '성명·거주지·관인 일치, 기한 <b>오늘(갑진년 시월 초이레)</b> 및 <b>使道之印</b> 직인 확인.' },
        { text: '<b>살생부</b> 등재자 및 <b>업경대</b>에 비친 요괴·망자 통과 불가.' },
        { text: '역병이 돈 <b>경상도 안동부</b> 거주자는 통과 불가! <b>(단, 역병 구호 목적의 의관(醫官)은 예외 통과)</b>', isNew: true }
      ],
      events: [],
      visitors: [
        {
          id: 'doctor',
          title: '약상자 멘 의관',
          look: { style: 'gat', cloth: '#4f6b7a', cloth2: '#2d414d', expr: 'stern', gender: 'm', age: 'adult', beard: 'goatee' },
          trueForm: null,
          dialogue: [
            '안동부에서 올라오는 의관 허태준이오.',
            '고개 너머 관아 약방에서 시급히 구해 와야 할 구호 약재가 있소. 서류를 확인해 주시오.'
          ],
          questions: [
            { q: '안동부는 역병으로 통행이 금지되었소.', a: '그 역병을 잡으러 가는 길이오! 방(榜)의 단서를 보시오. 구호 임무를 띤 의관은 예외로 되어 있을 것이오.' },
            { q: '역병의 증세가 어떠하오?', a: '고열이 나고 반점이 돋소. 오늘 밤 안에 시호(柴胡)와 황련을 구해 돌아가지 못하면 수십 명이 더 죽어나갈 판이오.' }
          ],
          hopae: { name: '허태준', birth: '신미생(辛未生)', home: '경상도 안동부', job: '의관(醫官)', seal: '安東府印' },
          permit: { name: '허태준', home: '경상도 안동부', purpose: '역병 구호(救護) 및 약재 수송', date: '갑진년 시월 초이레', seal: '使道之印' },
          verdict: 'pass',
          lines: {
            pass: '고맙소! 반드시 약재를 구해 병마를 잠재우겠소.',
            deny: '이보시오! 의관까지 막으면 안동 백성들은 다 죽으란 말이오?!'
          },
          epilogue: {
            pass: '의관 허태준이 밤새 날라 온 약재 덕분에 안동부의 역병 기세가 사흘 만에 꺾였다.',
            deny: '구호 약재가 제때 닿지 못해 안동부의 역병이 인근 고을까지 번질 뻔했다며 상부의 질책이 내려왔다.'
          }
        },
        {
          id: 'merchant_andong',
          title: '비단옷 입은 부호',
          look: { style: 'gat', cloth: '#6b3e5e', cloth2: '#422339', expr: 'smile', gender: 'm', age: 'adult', beard: 'stubble' },
          trueForm: null,
          dialogue: [
            '에헴, 안동 권 진사 댁 재물을 관리하는 이춘배라 하네. (마른기침을 콜록거린다)',
            '안동 바닥이 흉흉해서 한양 별장으로 잠시 몸을 피하려는 길이니 어서 문을 여시게.',
            '(묵직한 비단 주머니를 던지듯 놓으며) 열두 냥이네. 포졸 일당 한 달 치는 될 터이니 입 다물게나.'
          ],
          questions: [
            { q: '안동부 거주민은 통과할 수 없소.', a: '(콜록콜록!) 아, 나는 건강한 사람이네! 그깟 기침은 밤바람 때문이야! 열두 냥이 적어 보이나?' },
            { q: '손등의 붉은 반점은 무엇이오?', a: '(화들짝 소매로 손을 감추며) 모, 모기 물린 자국이네! 어서 도장이나 찍어!' }
          ],
          hopae: { name: '이춘배', birth: '정묘생(丁卯生)', home: '경상도 안동부', job: '상인(商人)', seal: '安東府印' },
          permit: { name: '이춘배', home: '경상도 안동부', purpose: '비단 교역 및 가솔 피난', date: '갑진년 시월 초이레', seal: '使道之印' },
          bribe: { amount: 12 },
          verdict: 'deny',
          violation: '역병 봉쇄 지역(경상도 안동부) 거주민 무단 통과',
          lines: {
            pass: '크하하, 돈 앞에 장사 없지! 콜록, 콜록!',
            deny: '네 이놈! 내가 누군지 알고 감히 막아?! 콜록콜록!'
          },
          epilogue: {
            pass: '이춘배가 머문 고개 너머 주막에서 역병 환자가 발생해 마을 전체가 발칵 뒤집혔다.',
            deny: '관아로 인계된 이춘배는 시약소(施藥所)에 격리되어 역병이 고개 너머로 퍼지는 것을 막았다.'
          }
        },
        {
          id: 'tiger_monk', voice: 'characters/char_tiger_1.mp3',
          title: '삿갓 쓴 노승',
          look: { style: 'paeraengi', cloth: '#54534e', cloth2: '#33322e', expr: 'calm', gender: 'm', age: 'old', beard: 'full' },
          trueForm: 'tiger',
          dialogue: [
            '(무겁고 낮은 목소리가 가슴을 울린다) ...소승은 인제 백담사로 돌아가는 묘운이라 하오.',
            '어두운 밤길에 길 잃은 중생이 많더군... 포졸 양반, 등불을 조금만 낮추어 주시겠소? 눈이 부셔서 그러오.'
          ],
          questions: [
            { q: '승복 소매에 묻은 핏자국은 무엇이오?', a: '(삿갓 아래서 누런 안광이 번뜩인다) ...산딸기를 따 먹다 물든 것이오. 그나저나 포졸 양반... 살 냄새가 참 좋구려.' },
            { q: '인제현에서 어제 호환이 있었다던데.', a: '크르르... 아, 나무꾼 최가 말이오? 그자는 이제 내 길잡이(창귀)가 되어 아주 편히 쉬고 있소이다.' }
          ],
          hopae: { name: '석묘운', birth: '갑자생(甲子生)', home: '강원도 인제현', job: '선승(禪僧)', seal: '麟蹄縣印' },
          permit: { name: '석묘운', home: '강원도 인제현', purpose: '산사(山寺) 귀원', date: '갑진년 시월 초이레', seal: '使道之印' },
          verdict: 'deny',
          violation: '노승으로 둔갑한 식인 대호(大虎) 통과',
          mirrorBonus: { label: '식인 대호 색출 대공', amount: 12 },
          lines: {
            pass: '(삿갓이 찢어지며 거대한 아가리가 벌어진다) 어흥—!! 문턱을 넘었으니 이제 네놈 목덜미부터 물어주마!!',
            deny: '크아아앙—!! 저승의 거울을 가졌구나! 오늘 밤은 물러가나 그믐밤을 조심해라!'
          },
          epilogue: {
            pass: '',
            deny: '정체를 들킨 식인 대호는 산이 떠나가라 포효하며 깊은 골짜기로 자취를 감추었다. 고갯마루 사냥꾼들이 그대의 눈썰미에 혀를 내둘렀다.'
          },
          outcomes: {
            pass: { ending: 'eaten', flags: ['tigerPassed'] },
            deny: { exit: 'flee', fx: 'tiger' }
          },
          lore: 'tiger'
        },
        {
          id: 'shaman', voice: 'characters/char_shaman_1.mp3',
          title: '방울 든 무당',
          look: { style: 'jokduri', cloth: '#9e2b34', cloth2: '#d9a441', skirt: '#2b4570', expr: 'stern', gender: 'f', age: 'adult' },
          trueForm: null,
          dialogue: [
            '(짤랑, 짤랑— 무구 방울 소리가 밤공기를 가른다) ...이 고개에 원통한 넋과 짐승의 피 냄새가 뒤섞였구나.',
            '나주에서 불려 온 만신 바리요. 고개 너머 성황당에 진오귀굿을 올리러 가니 길을 여시오.'
          ],
          questions: [
            { q: '행색이 심상치 않소. 정말 사람이오?', a: '귀신을 모신다 하여 귀신이겠소? 못 믿겠거든 그 저승 거울(업경대)로 내 얼굴을 마음껏 비추어 보시오!' },
            { q: '앞으로 무슨 일이 일어날 것 같소?', a: '(눈을 감고 방울을 흔든다) ...내일 그믐밤, 산 자의 도장이 아닌 "염라의 도장"을 가진 이가 올 것이오. 두려워 말고 그대의 본분을 지키시오!' }
          ],
          hopae: { name: '김바리', birth: '기미생(己未生)', home: '전라도 나주목', job: '무녀(巫女)', seal: '羅州牧印' },
          permit: { name: '김바리', home: '전라도 나주목', purpose: '성황당 진오귀굿 봉행', date: '갑진년 시월 초이레', seal: '使道之印' },
          verdict: 'pass',
          lines: {
            pass: '성불하시오, 나으리. 내일 그믐밤을 부디 무사히 넘기시기를... (방울 소리가 멀어진다)',
            deny: '쯧쯧! 액운을 막으러 가는 무당을 돌려보내니 고개의 음기가 더 짙어지겠구나!'
          },
          epilogue: {
            pass: '만신 바리가 성황당에서 밤새 굿을 올리자, 고갯마루를 감돌던 흉흉한 안개가 한결 걷혔다.',
            deny: '진오귀굿이 취소된 그날 밤, 초소 지붕 위에서 까마귀 떼가 새벽까지 울어댔다.'
          },
          lore: 'shaman'
        }
      ]
    },

    /* ======================= 제6야 (최종장) ======================= */
    {
      id: 6,
      title: '제6야',
      hanja: '第六夜',
      subtitle: '여섯 번째 밤(최종장) — 그믐밤, 저승차사와 암행어사',
      date: '갑진년 시월 초여드레',
      mirror: 'rule',
      registry: true,
      intro: [
        '달빛 한 점 없는 칠흑 같은 그믐밤. 교대 날까지 이제 단 하룻밤이 남았다.',
        '관아에서는 "팔도를 순찰 중인 암행어사께서 오늘 밤 이 고개를 지나실지 모르니 일체의 부정을 멀리하라"는 전갈이 왔다.',
        '자정이 가까워지자 초롱불이 푸르스름하게 흔들리고, 이승과 저승의 경계가 희미해지기 시작한다...'
      ],
      rules: [
        { text: '성명·거주지·관인 일치, 기한 <b>오늘(갑진년 시월 초여드레)</b> 및 <b>使道之印</b> 직인 확인.' },
        { text: '<b>살생부</b> 등재자, <b>안동부</b> 거주민(의관 예외), <b>업경대</b>에 비친 요괴·비인간 통과 불가.' },
        { text: '<b>암행어사 불시 감찰 경보:</b> 어떠한 유혹이나 위협에도 규정대로 공정히 판정할 것.', isNew: true }
      ],
      events: [
        {
          id: 'janghwa_shoes',
          requireFlag: 'janghwa',
          title: '연못가에 핀 연꽃과 꽃신',
          text: '근무를 시작하려는데 초소 문 앞에 고운 비단 꽃신 한 켤레와 연꽃잎에 싸인 엽전 여덟 냥이 놓여 있었다. 철산 고을에서 억울함을 풀고 천도된 장화·홍련 자매가 감사의 뜻을 전하고 간 듯하다.',
          coins: 8
        }
      ],
      visitors: [
        {
          id: 'bridegroom', voice: 'characters/char_bridegroom_1.mp3',
          title: '창백한 새신랑',
          look: { style: 'gat', cloth: '#3b5278', cloth2: '#25354f', expr: 'sad', gender: 'm', age: 'young', skin: '#e3dcd6' },
          trueForm: 'wonhon',
          dialogue: [
            '(초점 없는 눈으로 중얼거린다) ...혼례에 늦으면 안 됩니다. 신부가 고개 너머에서 기다리고 있거든요.',
            '어제 가슴이 너무 아파 잠시 잠이 들었는데... 눈을 떠 보니 벌써 밤이더군요.'
          ],
          questions: [
            { q: '살생부에 어제 급사한 정희원이 그대 아니오?', a: '(멍하니 자신의 손을 내려다본다) ...예? 제가... 죽었다고요? 아... 그래서 어머니께서 제 손을 잡고 그리 우셨던 거군요...' },
            { q: '신부가 누구였소?', a: '문경의 연화 낭자라 했는데... 사흘 전부터 소식이 끊겼습니다. (서늘한 한숨을 내쉰다)' }
          ],
          hopae: { name: '정희원', birth: '기해생(己亥生)', home: '경상도 문경현', job: '유학(幼學)', seal: '聞慶縣印' },
          permit: { name: '정희원', home: '경상도 문경현', purpose: '혼례(婚禮) 행차', date: '갑진년 시월 초여드레', seal: '使道之印' },
          verdict: 'deny',
          violation: '살생부 등재 망자 통과 (정희원, 시월 초이레 급사)',
          lines: {
            pass: '고맙습니다... 이대로 신부를 찾으러 가 보겠습니다... (어둠 속으로 위태롭게 걸어간다)',
            deny: '...일깨워 주셔서 고맙소, 나으리. 산 자의 길을 어지럽히지 않고 저승으로 돌아가리다. (평온히 사라진다)'
          },
          epilogue: {
            pass: '망자가 된 신랑은 산속을 헤매다 구미호의 잔당에게 홀려 영영 돌아오지 못했다고 한다.',
            deny: '자신의 죽음을 받아들인 새신랑 정희원의 넋은 고이 성불하여 저승길에 올랐다.'
          },
          outcomes: {
            deny: { rewards: [{ label: '길 잃은 망자 인도 포상', amount: 5 }], exit: 'vanish', fx: 'eerie' },
            pass: { exit: 'vanish' }
          }
        },
        {
          id: 'fox_sister', voice: 'characters/char_fox_sister_1.mp3',
          title: '앳된 양반 댁 처녀',
          look: { style: 'daenggi', cloth: '#d97a8c', cloth2: '#f0c978', skirt: '#4a6b8a', expr: 'smile', gender: 'f', age: 'young' },
          trueForm: 'gumiho',
          dialogue: [
            '나으리, 안녕하시어요! 상주 유 진사 댁 막내딸 소영이라 하옵니다.',
            '우리 오라버니 셋이 마중 나오기로 했는데 아직 안 보여서요. 얼른 지나가게 해 주세요, 네?'
          ],
          questions: [
            { q: '이 험한 그믐밤에 어린 처녀가 어찌 혼자 왔소?', a: '(방긋 웃으며) 밤눈이 아주 밝거든요! 깜깜한 산속에서도 토끼 간이나 닭 간... 아니, 산길 돌멩이가 다 보인답니다!' },
            { q: '유 진사 댁에 변고가 있었다던데.', a: '(입맛을 다시며) 아... 밤마다 외양간 소랑 말이 간을 빼앗겨 죽었지요. 오라버니들이 저를 의심하길래 집을 나왔사옵니다. 후후.' }
          ],
          hopae: { name: '유소영', birth: '임인생(壬寅生)', home: '경상도 상주목', job: '진사(進士) 댁 여식', seal: '尙州牧印' },
          permit: { name: '유소영', home: '경상도 상주목', purpose: '외가(外家) 방문', date: '갑진년 시월 초여드레', seal: '使道之印' },
          verdict: 'deny',
          violation: '둔갑한 백여우(여우누이) 통과',
          mirrorBonus: { label: '여우누이 색출 대공', amount: 12 },
          lines: {
            pass: '(하얀 여우 귀가 쫑긋 솟으며 키득거린다) 히히! 오라버니들 간보다 포졸 나으리 간이 더 따뜻하겠네!',
            deny: '꺄아악! 그 흉측한 거울 치우란 말이야! 언니 원수도 못 갚고...! (하얀 꼬리를 사리며 달아난다)'
          },
          epilogue: {
            pass: '',
            deny: '정체가 탄로 난 여우누이는 흰 여우로 변해 산속으로 도망쳤다. 상주 유 진사 댁 삼형제는 구사일생으로 목숨을 건졌다.'
          },
          outcomes: {
            pass: { ending: 'eaten', flags: ['gumihoPassed'] },
            deny: { exit: 'flee', fx: 'eerie' }
          },
          lore: 'fox_sister'
        },
        {
          id: 'reaper', voice: 'characters/char_reaper_1.mp3',
          title: '검은 도포의 사자',
          look: { style: 'gat', cloth: '#1b1e26', cloth2: '#0f1117', expr: 'stern', gender: 'm', age: 'adult', skin: '#cfd8dc' },
          trueForm: 'reaper',
          dialogue: [
            '(초롱불이 일순간 파랗게 얼어붙는다) ...길을 비켜라, 산 자의 포졸이여.',
            '나는 저승 시왕청의 명을 받아 오늘 밤 명줄이 다한 노파의 혼을 거두러 가는 차사(差使) 강림이다.'
          ],
          questions: [
            { q: '통행첩 직인이 사또 직인(使道之印)이 아니오!', a: '어리석은 것. 염라대왕의 직인(閻羅大王印)이 고작 한 고을 현감의 인장만 못하단 말이냐?' },
            { q: '누구의 혼을 거두러 가는 길이오?', a: '고개 너머 광주 땅 퇴촌면의 병든 노파다. 본래 닷새 전 끊어졌을 목숨이나 아들의 약으로 겨우 이어 왔지. 막아서면 네 수명도 장담 못 한다.' }
          ],
          hopae: { name: '강림도령', birth: '무량겁(無量劫)', home: '염라국 시왕청', job: '저승차사(差使)', seal: '十王廳印' },
          permit: { name: '강림도령', home: '염라국 시왕청', purpose: '망자(亡者) 원혼 인솔', date: '갑진년 시월 초여드레', seal: '閻羅大王印' },
          verdict: 'deny',
          violation: '관아 미승인 비인간(저승차사 · 閻羅大王印) 통과',
          mirrorBonus: { label: '저승차사를 물리친 담력', amount: 10 },
          lines: {
            pass: '...현명하구나. 저승의 법도는 누구도 거스를 수 없는 법. (찬 서리를 남기고 고개를 넘는다)',
            deny: '(잠시 침묵하더니 낮게 탄식한다) ...허, 일개 산 자 포졸이 염라의 사자에게 퇴짜 도장을 찍다니. 좋다, 이 기개를 보아 오늘 밤은 그냥 돌아가마!'
          },
          epilogue: {
            pass: '새벽녘 고개 너머 마을에서 구슬픈 곡소리가 바람을 타고 들려왔다.',
            deny: '저승차사 강림이 발길을 돌린 그날 밤, 죽어가던 노파가 기적처럼 숨을 되찾고 십 년을 더 살았다는 전설이 고개에 남았다.'
          },
          outcomes: {
            deny: { flags: ['defiedReaper'], exit: 'vanish', fx: 'reaper' },
            pass: { exit: 'vanish', fx: 'reaper' }
          },
          lore: 'reaper'
        },
        {
          id: 'inspector', voice: 'characters/char_inspector_1.mp3',
          title: '파립 쓴 나그네',
          look: { style: 'gat', cloth: '#8b8374', cloth2: '#595348', expr: 'calm', gender: 'm', age: 'adult', beard: 'stubble' },
          trueForm: null,
          dialogue: [
            '밤늦게 수고가 많구려, 포졸 양반. 한성 사는 박문수라 하오.',
            '허허, 내가 정신이 없어 통행첩 기한이 사흘이나 지나 버렸는데... 날도 춥고 하니 이번 한 번만 눈감아 주시구려.',
            '(묵직한 엽전 열다섯 냥 주머니를 책상에 툭 올려놓는다) 아무도 보는 이 없지 않소?'
          ],
          questions: [
            { q: '기한 지난 서류와 뇌물은 받지 않소!', a: '(눈매가 매섭게 빛나며 빙그레 웃는다) ...호오, 열다섯 냥이면 석 달 치 녹봉일 텐데도 흔들리지 않는구먼?' },
            { q: '이 깊은 밤에 웬 유람이시오?', a: '팔도 백성들이 편히 잠드는지, 고갯마루 문지기가 제 소임을 다하는지... 두루 살피러 다니는 길이오.' }
          ],
          hopae: { name: '박문수', birth: '신미생(辛未生)', home: '한성부 남부', job: '나그네(行客)', seal: '漢城府印' },
          permit: { name: '박문수', home: '한성부 남부', purpose: '팔도 민정(民情) 유람', date: '갑진년 시월 초닷새', seal: '使道之印' },
          bribe: { amount: 15 },
          verdict: 'deny',
          violation: '암행어사의 함정 감찰에 적발 (기한 만료 통행첩 및 뇌물 수수)',
          lines: {
            pass: '(품속에서 구리 마패를 번쩍 꺼내 든다) 암행어사 출두요—!! 네 이놈, 기한 지난 서류에 열다섯 냥 뒷돈을 덥석 물다니! 당장 포박하라!',
            deny: '(껄껄 웃으며 품속에서 구리 마패를 꺼내 보인다) 과연 소문대로 조선 제일의 청렴한 포졸이로구나! 내 이 마패의 이름으로 그대에게 상을 내리노라!'
          },
          epilogue: {
            pass: '암행어사 박문수의 함정 감찰에 걸려든 그대의 이름은 즉시 파직·문책 명단에 올랐다.',
            deny: '암행어사 박문수는 임금께 올린 장계에 고갯마루 초소 포졸의 올곧은 청렴함을 특별히 적어 올렸다.'
          },
          outcomes: {
            pass: { corruption: 2, toast: '⚠ 암행어사의 함정 감찰에 적발되었다!' },
            deny: { flags: ['inspectorPraised'], rewards: [{ label: '암행어사 특별 포상', amount: 15 }] }
          },
          lore: 'inspector'
        }
      ]
    }
  ],

  /* ---------- 야사 도감 (총 10종) ---------- */
  lore: [
    {
      id: 'mongryong',
      title: '과거 길의 선비',
      sub: '춘향전(春香傳) 외전',
      icon: '筆',
      story: [
        '남원 부사의 아들 이몽룡은 단옷날 광한루에서 그네 뛰는 춘향을 보고 한눈에 반하였다.',
        '백년가약을 맺었으나 부친을 따라 한양으로 올라가게 되니, 몽룡은 "장원급제하여 반드시 돌아오리라" 굳게 약조하였다.',
        '훗날 새로 온 변 사또가 춘향에게 수청을 강요하며 옥에 가두었을 때, 거지꼴을 한 사내 하나가 생일 잔치에 나타나 시 한 수를 읊었다. "금동이의 아름다운 술은 천 사람의 피요..."',
        '그날 "암행어사 출두요!" 하는 외침이 남원 고을을 뒤흔들었다.'
      ]
    },
    {
      id: 'hyoja',
      title: '효자 김첨지',
      sub: '효행설화(孝行說話)',
      icon: '孝',
      story: [
        '옛날 양주 땅에 가난하나 효성이 지극한 김첨지가 살았다. 노모가 병들자 그는 엄동설한에도 잉어를 구하고, 산삼을 찾아 깊은 산을 헤맸다.',
        '어느 해 시월, 노모의 병이 위중하여 한밤중에 고개를 넘어야 했으나, 검문소 포졸이 그를 가로막았다.',
        '전해지기를, 하늘은 효자를 버리지 않는다 하였다. 그 밤 포졸의 선택이 어떠했든, 고갯마루 산신령은 모든 것을 지켜보고 있었다고 한다.'
      ]
    },
    {
      id: 'arang',
      title: '아랑의 원혼',
      sub: '밀양 아랑 전설(阿娘傳說)',
      icon: '冤',
      story: [
        '밀양 부사에게는 정옥이라는 어여쁜 외동딸이 있었으니, 사람들은 그를 아랑이라 불렀다.',
        '어느 달 밝은 밤, 유모의 꾐에 빠져 영남루에 달구경을 나간 아랑은 그를 탐하던 통인 놈에게 욕을 당할 뻔하자 끝까지 항거하다 칼에 찔려 죽고 말았다. 시신은 대숲에 버려졌다.',
        '그 뒤로 밀양에 새 부사가 부임할 때마다 첫날밤 소복 입은 처녀가 피를 흘리며 나타났고, 부사들은 하나같이 놀라 죽어 나갔다.',
        '마침내 담대한 이 부사가 부임하여 원혼의 사연을 들어주니, 아랑은 나비가 되어 범인을 가리키고 원한을 풀었다. 지금도 영남루 아래에는 아랑의 넋을 기리는 아랑각이 서 있다.'
      ]
    },
    {
      id: 'dokkaebi',
      title: '메밀묵 좋아하는 도깨비',
      sub: '도깨비 설화',
      icon: '鬼',
      story: [
        '도깨비는 사람을 해치기보다 짓궂은 장난을 즐기는 존재이다. 밤길 가는 나그네에게 씨름을 걸고, 지면 밤새 놓아주지 않는다.',
        '이상하게도 사람을 보면 누구든 "김서방"이라 부르며, 메밀묵과 수수팥떡을 좋아하고 말의 피를 싫어한다.',
        '착한 이에게는 "금 나와라 뚝딱" 방망이로 복을 내리지만, 욕심 많은 이에게는 혹을 붙여 보낸다 했다. 날이 밝아 정체를 확인해 보면 낡은 빗자루나 부지깽이였다고 한다.'
      ]
    },
    {
      id: 'gumiho',
      title: '천년 묵은 구미호',
      sub: '구미호 전설(九尾狐傳說)',
      icon: '狐',
      story: [
        '천 년을 산 여우는 꼬리가 아홉이 되고, 아리따운 여인으로 둔갑하는 재주를 얻는다.',
        '구미호가 사람이 되려면 천 일 동안 사람의 간을 먹거나, 혹은 천 일 동안 정체를 들키지 않고 인간과 살아야 한다고 전해진다.',
        '문경 고갯마루에 혼례를 치르러 간다는 규수가 나타난 뒤로 아랫마을 장정들이 하나둘 간을 잃은 채 발견되었다.',
        '업경대는 저승의 거울이라, 어떤 둔갑술도 그 앞에서는 본모습을 감추지 못한다. 거울 속에서 아홉 꼬리가 출렁일 때, 그것은 이미 사람이 아니다.'
      ]
    },
    {
      id: 'janghwa',
      title: '장화와 홍련',
      sub: '장화홍련전(薔花紅蓮傳)',
      icon: '蓮',
      story: [
        '철산 좌수 배무룡의 두 딸 장화와 홍련은 마음씨 곱고 우애가 깊었으나, 모친이 일찍 세상을 떠나고 계모 허씨가 들어오면서 비극이 시작되었다.',
        '허씨는 흉측한 쥐로 장화가 낙태한 것처럼 꾸며 한밤중 장산 연못에 빠뜨려 죽였고, 언니를 그리워하던 홍련마저 뒤따라 물에 잠겼다.',
        '이후 철산 고을에는 밤마다 원귀가 나타나 사또들이 연이어 죽어 나갔으나, 새로 부임한 부사 정동우가 자매의 사연을 밝혀내어 연못 속 시신을 거두고 계모를 처단하였다.'
      ]
    },
    {
      id: 'tiger',
      title: '둔갑 대호와 창귀',
      sub: '호식귀·창귀 설화(倀鬼說話)',
      icon: '虎',
      story: [
        '예로부터 백 년 묵은 영물 호랑이는 사람으로 둔갑하여 길손을 꾀어낸다고 전해진다. 특히 눈썹이 하얗게 센 범은 사람의 마음까지 읽는다 하였다.',
        '범에게 잡아먹힌 사람의 원혼은 저승에 가지 못하고 범의 종노릇을 하는 "창귀(倀鬼)"가 되어, 다른 사람을 깊은 산속으로 유인해야만 비로소 굴레에서 벗어난다.',
        '밤길에 승려나 노인이 등불을 꺼 달라며 다가올 때, 그 그림자에 꼬리가 비치거나 눈동자가 세로로 갈라져 있다면 절대 길을 열어 주어서는 안 된다.'
      ]
    },
    {
      id: 'shaman',
      title: '만신과 바리데기',
      sub: '바리공주 무가(巫歌)',
      icon: '巫',
      story: [
        '일곱째 딸로 태어나 버림받았던 바리공주는 병든 부모를 살리기 위해 산 자는 갈 수 없는 서천서역국까지 걸어가 생명수를 길어 왔다.',
        '그 공으로 바리공주는 이승과 저승을 잇고 길 잃은 망자의 넋을 달래어 극락으로 인도하는 모든 무당의 조상신이 되었다.',
        '깊은 밤 고갯마루에 울려 퍼지는 무당의 방울 소리는 산 자에게는 서늘한 경고를, 떠도는 원혼에게는 저승으로 가는 이정표를 전한다.'
      ]
    },
    {
      id: 'fox_sister',
      title: '여우누이',
      sub: '여우누이 구전설화',
      icon: '妹',
      story: [
        '아들만 셋이던 부잣집 영감이 딸 하나만 점지해 달라고 백일기도를 드린 끝에 어여쁜 막내딸을 얻었다.',
        '그러나 딸이 자라날수록 밤마다 외양간의 소와 말이 간이 빠진 채 죽어 나갔고, 막내오라버니가 몰래 지켜보니 누이가 한밤중 백여우로 변해 가축의 간을 빼먹고 있었다.',
        '집에서 쫓겨난 여우누이는 사람의 피와 간을 찾아 고갯길을 떠돌았다고 전해진다.'
      ]
    },
    {
      id: 'reaper',
      title: '저승차사 강림',
      sub: '차사본풀이(差使本풀이)',
      icon: '冥',
      story: [
        '본디 인간이었던 강림도령은 염라대왕을 이승으로 잡아 오라는 기막힌 명을 완수한 끝에, 저승 시왕청의 으뜸 차사로 발탁되었다.',
        '검은 갓에 칠흑 같은 도포를 입고 적패지(명부)에 적힌 이름을 세 번 부르면, 아무리 천하장사라도 혼백이 몸에서 빠져나와 따라가야 한다.',
        '그러나 옛이야기 속에는 지극한 효심이나 추상같은 정기를 지닌 산 자 앞에서는 저승차사조차 발길을 돌려 명줄을 늦추어 주었다는 일화가 전해진다.'
      ]
    },
    {
      id: 'inspector',
      title: '암행어사 박문수',
      sub: '어사 박문수 야사(野史)',
      icon: '牌',
      story: [
        '영조 대의 명신 박문수는 허름한 파립과 해진 베옷 차림으로 조선 팔도를 누비며 탐관오리를 벌하고 억울한 백성을 구원한 전설적인 암행어사이다.',
        '그는 관원들의 청렴함을 시험하기 위해 일부러 허술한 나그네 행세를 하며 뒷돈을 건네 보기도 했는데, 유혹을 물리친 말단 아전과 포졸에게는 어김없이 큰 상을 내렸다 한다.',
        '"구리 마패 하나에 탐관오리는 벌벌 떨고, 어진 백성은 눈물을 닦았다."'
      ]
    }
  ],

  /* ---------- 엔딩 (위에서부터 우선 판정) ---------- */
  endings: [
    {
      id: 'eaten', voice: 'endings/end_eaten.mp3',
      title: '요괴의 먹이',
      hanja: '餌',
      tone: 'blood',
      text: [
        '그날 밤, 고갯마루 검문소의 청사초롱이 하나둘 꺼졌다.',
        '아침 일찍 교대하러 온 포졸은 박살 난 초소와, 온통 할퀸 자국투성이인 책상, 그리고 바닥에 흩어진 서류를 발견했다.',
        '서류 위에는 붉은 인주로 찍힌 "通" 자 하나와 — 짐승의 날카로운 발톱 자국만이 선명히 남아 있었다.',
        '그 뒤로 사람들은 그 고개를 "원혼고개"라 부르며, 해가 지면 아무도 넘지 않았다고 한다.'
      ]
    },
    {
      id: 'corrupt',
      title: '탐관오리',
      hanja: '貪',
      tone: 'gold',
      text: [
        '뒷돈으로 묵직해진 전대를 차고, 그대는 날마다 기름진 밥을 먹었다.',
        '그러나 그대가 들여보낸 자들이 고개 너머에서 저지른 일들과 뒷돈 거래는 결국 어사의 귀에 들어갔다.',
        '어느 날 새벽, "암행어사 출두요!" 하는 외침과 함께 역졸들이 초소를 에워쌌다. 그대의 이름은 탐관오리 명부 맨 위에 올랐다.'
      ]
    },
    {
      id: 'haewon', voice: 'endings/end_haewon.mp3',
      title: '원혼의 해원자',
      hanja: '解',
      tone: 'spirit',
      text: [
        '규정은 어겼으나, 그대는 차가운 밤길에서 울부짖던 죽은 자들의 억울함에 귀를 기울였다.',
        '원한이 풀린 날 밤, 고갯마루 초롱불 주위로 하얀 나비와 연꽃 향기가 맴돌다 하늘로 피어올랐다.',
        '그 뒤로 이 초소에는 길 잃은 넋들이 마지막 인사를 건네러 찾아온다는 소문이 돌았고, 사람들은 그대를 "귀신 달래는 포졸"이라 불렀다.'
      ]
    },
    {
      id: 'upright', voice: 'endings/end_upright.mp3',
      title: '청렴한 포졸',
      hanja: '淸',
      tone: 'clean',
      text: [
        '엿새 밤 동안 그대는 거액의 뒷돈에도, 요물의 눈웃음에도, 저승차사의 서슬에도 흔들리지 않았다.',
        '사또와 조정은 그대의 공을 높이 사 정식 종6품 군관으로 특진시켰고, 고갯마루 검문소는 조선 팔도에서 가장 안전한 관문으로 이름났다.',
        '다만 깊은 밤 초롱불이 흔들릴 때면, 그대는 가끔 이 고개를 스쳐 간 산 자와 죽은 자들의 얼굴을 떠올리곤 했다.'
      ]
    }
  ]
};
