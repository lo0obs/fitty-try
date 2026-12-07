/* ==========================================================
   Fitty — [수업] 탭
   수업 목록 → 수업 상세(시간순 보기 / 운동별 보기) → 피드백 영상(영상 / 자막)
   운동별 보기의 몸 모델은 자리만 잡아둠 (3D 모델은 별도 제공 예정 → ModelSlot 참고)
   ========================================================== */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  /* ───────── 영상 이미지 (영상 교체 전 임시) + 관절 좌표(이미지 정규화) ───────── */
  const IMGS = {
    press:   { src: 'assets/img/press.jpg?v=2', ar: 2400 / 1792, w: 939, l: -227, t: -281,
      J: { neck: [0.447, 0.398], lShoulder: [0.525, 0.397], rShoulder: [0.362, 0.422], chest: [0.4363, 0.4632], waist: [0.4477, 0.5373], lElbow: [0.545, 0.27], rElbow: [0.2853, 0.4904], lWrist: [0.545, 0.2], rWrist: [0.3658, 0.5481], lHip: [0.5008, 0.5828], rHip: [0.4099, 0.5906], lKnee: [0.5312, 0.7349], rKnee: [0.3846, 0.7383] } },
    kb:      { src: 'assets/main/kb.jpg?v=2', ar: 2400 / 1792, w: 892, l: -123, t: -173,
      J: { neck: [0.357, 0.399], lShoulder: [0.3914, 0.4087], rShoulder: [0.275, 0.437], chest: [0.3398, 0.4551], waist: [0.342, 0.5247], lElbow: [0.4181, 0.4946], rElbow: [0.2997, 0.4687], lWrist: [0.4266, 0.5735], rWrist: [0.3247, 0.3867], lHip: [0.3818, 0.5735], rHip: [0.305, 0.5687], lKnee: [0.3834, 0.7047], rKnee: [0.2731, 0.7116] } },
    pair:    { src: 'assets/main/pair.jpg?v=2', ar: 2400 / 1792, w: 941, l: -170, t: -263,
      J: { neck: [0.373, 0.4048], lShoulder: [0.4325, 0.4147], rShoulder: [0.3135, 0.3948], chest: [0.3679, 0.453], waist: [0.3609, 0.5206], lElbow: [0.4903, 0.4817], rElbow: [0.282, 0.3197], lWrist: [0.4359, 0.53], rWrist: [0.2876, 0.2487], lHip: [0.3955, 0.5706], rHip: [0.3168, 0.5608], lKnee: [0.4108, 0.6958], rKnee: [0.2928, 0.6994] } },
    lateral: { src: 'assets/img/lateral.jpg?v=2', ar: 2400 / 1792, w: 835, l: -240, t: -210,
      J: { neck: [0.4889, 0.3754], lShoulder: [0.5653, 0.3765], rShoulder: [0.4125, 0.3743], chest: [0.4889, 0.4343], waist: [0.4889, 0.5169], lElbow: [0.6772, 0.383], rElbow: [0.2783, 0.3825], lWrist: [0.85, 0.3886], rWrist: [0.151, 0.3844], lHip: [0.537, 0.5726], rHip: [0.4407, 0.5712], lKnee: [0.5468, 0.7294], rKnee: [0.4253, 0.7284] } },
    row:     { src: 'assets/main/row.jpg?v=2', ar: 2400 / 1792, w: 829, l: -212, t: -312,
      J: { neck: [0.4715, 0.4337], lShoulder: [0.5415, 0.4326], rShoulder: [0.4015, 0.4348], chest: [0.4603, 0.4863], waist: [0.425, 0.595], lElbow: [0.578, 0.5327], rElbow: [0.3728, 0.5342], lWrist: [0.4694, 0.5395], rWrist: [0.3719, 0.5381], lHip: [0.4839, 0.6133], rHip: [0.3846, 0.6048], lKnee: [0.408, 0.6348], rKnee: [0.2653, 0.6171] } },
    stand:   { src: 'assets/img/stand.jpg?v=2', ar: 2400 / 1792, w: 702, l: -178, t: -147,
      J: { neck: [0.5081, 0.3226], lShoulder: [0.5996, 0.323], rShoulder: [0.4167, 0.3221], chest: [0.507, 0.3825], waist: [0.5053, 0.4663], lElbow: [0.6193, 0.4329], rElbow: [0.3939, 0.4349], lWrist: [0.6247, 0.5335], rWrist: [0.3827, 0.537], lHip: [0.5555, 0.5219], rHip: [0.4528, 0.5225], lKnee: [0.5756, 0.6947], rKnee: [0.4318, 0.6905] } },
    facepull:{ src: 'assets/img/facepull.jpg?v=2', ar: 2400 / 1792, w: 863, l: -201, t: -251,
      J: { neck: [0.4274, 0.3986], lShoulder: [0.4789, 0.397], rShoulder: [0.376, 0.4003], chest: [0.4336, 0.4555], waist: [0.4423, 0.5351], lElbow: [0.5778, 0.3675], rElbow: [0.2477, 0.3894], lWrist: [0.4393, 0.3853], rWrist: [0.3109, 0.3904], lHip: [0.4876, 0.5856], rHip: [0.4085, 0.5907], lKnee: [0.5394, 0.7158], rKnee: [0.3509, 0.7259] } },
    squat:   { src: 'assets/img/squat.jpg?v=2', ar: 2400 / 1792, w: 654, l: -167, t: -198,
      J: { neck: [0.528, 0.4048], lShoulder: [0.6084, 0.4066], rShoulder: [0.4476, 0.4031], chest: [0.5358, 0.4688], waist: [0.5467, 0.5584], lElbow: [0.6002, 0.5405], rElbow: [0.3803, 0.5507], lWrist: [0.5041, 0.4587], rWrist: [0.3912, 0.4589], lHip: [0.6101, 0.6123], rHip: [0.4979, 0.6238], lKnee: [0.6233, 0.6567], rKnee: [0.3105, 0.6417] } },
    deadlift:{ src: 'assets/img/deadlift.jpg?v=2', ar: 2400 / 1792, w: 707, l: -248, t: -234,
      J: { neck: [0.6037, 0.412], lShoulder: [0.6263, 0.4084], rShoulder: [0.5811, 0.4156], chest: [0.5341, 0.441], waist: [0.4367, 0.4816], rElbow: [0.5399, 0.5419], rWrist: [0.5342, 0.6463], lHip: [0.3722, 0.5117], rHip: [0.3714, 0.5058], lKnee: [0.4951, 0.6425], rKnee: [0.471, 0.6306] } },
  };
  // 부위 → 영상 속 관절 (앞에 있는 것부터 사용)
  const PART_JOINT = {
    허리: ['waist'], 가슴: ['chest'], 어깨: ['rShoulder', 'lShoulder'], 팔꿈치: ['rElbow', 'lElbow'],
    손목: ['rWrist', 'lWrist', 'rElbow'], 등: ['neck'], 무릎: ['lKnee', 'rKnee', 'lHip'], 발: ['lKnee', 'lHip'], 엉덩이: ['lHip', 'rHip'],
  };
  // 부위 → 몸 모델 자리(임시 실루엣) 위 위치
  const PART_SPOT = {
    허리: [[.5, .42]], 가슴: [[.5, .285]], 등: [[.5, .25]], 어깨: [[.24, .2], [.76, .2]], 팔꿈치: [[.17, .36], [.83, .36]],
    손목: [[.12, .5], [.88, .5]], 무릎: [[.38, .77], [.62, .77]], 발: [[.38, .95], [.62, .95]], 엉덩이: [[.5, .5]],
  };

  /* ───────── 운동 라이브러리: 피드백 [초, 부위, 짧은 말, 코치 말, r(반복)|n(새로운)] ───────── */
  const EX = {
    press: { name: '케틀벨 숄더 프레스', short: '숄더 프레스', pose: 'press', sets: '8회×3세트', kg: '8kg', dur: 372, imgs: ['press', 'kb', 'pair'],
      fb: [[48, '허리', '반듯하게', '가슴 더 내밀고 허리 반듯하게', 'r'], [115, '어깨', '힘 빼고', '어깨 힘 빼고 귀에서 멀리', 'r'], [200, '팔꿈치', '앞으로', '팔꿈치를 살짝 앞으로', 'n'], [273, '허리', '버티고', '허리 반듯하게, 거기서 버티고', 'r'], [340, '손목', '곧게', '손목 꺾이지 않게 곧게', 'n']] },
    lateral: { name: '사이드 레터럴 레이즈', short: '레터럴 레이즈', pose: 'lateral', sets: '12회×2세트', kg: '4kg', dur: 243, imgs: ['lateral'],
      fb: [[48, '어깨', '내리고', '어깨 으쓱하지 말고 내리고', 'r'], [130, '허리', '천천히', '반동 쓰지 말고 천천히', 'r'], [196, '팔꿈치', '살짝 굽혀', '팔꿈치 살짝 굽힌 채로', 'n']] },
    facepull: { name: '페이스 풀', short: '페이스 풀', pose: 'facepull', sets: '12회×3세트', kg: '15kg', dur: 334, imgs: ['facepull', 'pair'],
      fb: [[54, '등', '모으고', '날개뼈를 끝까지 모으고', 'n'], [139, '허리', '젖히지 말고', '허리 젖히지 말고 반듯하게', 'r'], [216, '어깨', '내리고', '어깨 내리고 팔꿈치 높게', 'r'], [284, '가슴', '열고', '가슴 열고 2초 버티기', 'r']] },
    row: { name: '시티드 케이블 로우', short: '시티드 로우', pose: 'row', sets: '12회×3세트', kg: '25kg', dur: 360, imgs: ['row'],
      fb: [[40, '허리', '세우고', '허리 반듯하게 세우고', 'r'], [150, '등', '모으고', '날개뼈 모으면서 당기기', 'r'], [260, '어깨', '내리고', '어깨 으쓱하지 않게', 'r'], [320, '팔꿈치', '몸 가까이', '팔꿈치 몸통 가까이', 'n']] },
    squat: { name: '고블릿 스쿼트', short: '고블릿 스쿼트', pose: 'squat', sets: '10회×3세트', kg: '12kg', dur: 390, imgs: ['squat'],
      fb: [[60, '무릎', '바깥으로', '무릎 바깥으로 밀어주고', 'r'], [170, '가슴', '세우고', '가슴 세우고 내려가요', 'r'], [250, '발', '뒤꿈치', '뒤꿈치로 바닥 밀기', 'n'], [330, '허리', '반듯하게', '허리 반듯하게 유지', 'r']] },
    deadlift: { name: '루마니안 데드리프트', short: '데드리프트', pose: 'deadlift', sets: '10회×3세트', kg: '16kg', dur: 400, imgs: ['deadlift'],
      fb: [[55, '허리', '반듯하게', '허리 말리지 않게 반듯하게', 'r'], [160, '무릎', '살짝', '무릎 살짝만 굽히고', 'n'], [270, '엉덩이', '뒤로', '엉덩이 뒤로 빼면서', 'r'], [350, '어깨', '펴고', '어깨 뒤로 펴고', 'r']] },
  };
  // 세트 표기: 운동 탭과 같은 "3세트 × 8회" (EX.sets 는 "8회×3세트")
  const setsTxt = (ex) => { const [r, n] = ex.sets.split('×'); return `${n} × ${r}`; };
  const FILLERS = ['호흡 내쉬면서 올려요', '지금 자세 아주 좋아요, 유지하기', '천천히 내려오세요', '손끝까지 힘 빼고 자연스럽게', '3세트만 더 해볼게요'];

  const LESSONS = [
    // 들어가 볼 수 있는 회차는 최신(18회차)만
    { no: 18, date: '12월 6일', dow: '토', md: '12/06', time: '오전 11:00 – 오후 12:00', title: '상체, 어깨', en: 'Upper Body', ex: ['press', 'lateral', 'facepull'], rests: [90, 61], fresh: true },
  ];

  // 회차별 블록·피드백·자막 계산
  for (const L of LESSONS) {
    let t = 0;
    L.blocks = L.ex.map((k, i) => {
      const e = EX[k];
      const b = { key: k, ex: e, start: t, end: t + e.dur, rest: L.rests[i] || 0 };
      t = b.end + b.rest;
      return b;
    });
    L.total = L.blocks[L.blocks.length - 1].end;
    L.fb = [];
    L.lines = [];
    let fi = L.no % FILLERS.length;
    for (const b of L.blocks) {
      const fbs = b.ex.fb.map(([o, part, tag, text, type], i) => ({ id: `${b.key}-${i}`, t: b.start + o, part, tag, text, type, block: b }));
      L.fb.push(...fbs);
      const ev = [b.start + 4, ...fbs.map((f) => f.t), b.end - 6];
      L.lines.push({ t: b.start + 4, text: `${b.ex.sets}, ${b.ex.short} 시작할게요`, block: b });
      for (let i = 0; i < ev.length - 1; i++) {
        if (i > 0) { const f = fbs[i - 1]; L.lines.push({ t: f.t, text: f.text, fb: f, block: b }); }
        const mid = Math.round((ev[i] + ev[i + 1]) / 2);
        const filler = i === 0 ? '하나, 둘… 좋아요' : i === ev.length - 2 ? '마지막 두 개!' : FILLERS[fi++ % FILLERS.length];
        L.lines.push({ t: mid, text: filler, block: b });
      }
      L.lines.push({ t: b.end - 6, text: b.rest ? `좋아요, ${fmt(b.rest)} 쉬어갈게요` : '오늘 수업 수고 많으셨어요', block: b });
    }
    L.lines.sort((a, b) => a.t - b.t);
    L.rep = L.fb.filter((f) => f.type === 'r').length;
    L.new = L.fb.length - L.rep;
  }
  const LBY = Object.fromEntries(LESSONS.map((l) => [l.no, l]));

  // 목록·그래프용 1~18회차 요약 (상세는 18회차만 있음)
  const KINDS = [
    { title: '상체, 어깨', ex: '숄더 프레스, 레터럴 레이즈, 페이스 풀', img: 'press' },
    { title: '등, 허리', ex: '시티드 로우, 데드리프트, 페이스 풀', img: 'row' },
    { title: '하체, 무릎', ex: '고블릿 스쿼트, 데드리프트', img: 'stand' },
    { title: '전신', ex: '고블릿 스쿼트, 시티드 로우, 숄더 프레스', img: 'kb' },
  ];
  const DOW = '일월화수목금토';
  const HIST = (() => {
    const cur = LESSONS[0], out = [];
    const d = new Date(2025, 11, 6); // 18회차 = 12월 6일(토), 화·목·토 수업
    for (let no = cur.no; no >= 1; no--) {
      const k = KINDS[(cur.no - no) % KINDS.length];
      const t = (no - 1) / (cur.no - 2);
      const h = no === cur.no ? { rep: cur.rep, new: cur.new }
        : { rep: Math.round(15 - 6 * t + ((no * 7) % 3) - 1), new: Math.max(2, Math.round(7 - 3 * t + ((no * 5) % 2))) };
      out.push({ no, title: k.title, ex: k.ex, img: k.img, ...h, date: `${d.getMonth() + 1}월 ${d.getDate()}일`, dow: DOW[d.getDay()], fresh: no === cur.no, open: !!LBY[no] });
      d.setDate(d.getDate() - (d.getDay() === 2 ? 3 : 2)); // 토→목→화→(지난주)토
    }
    return out; // 최신순
  })();

  // 피드백 → 부위별 강도 (가장 많은 부위 = 1)
  function heatOf(fbs) {
    const c = {};
    for (const f of fbs) c[f.part] = (c[f.part] || 0) + 1;
    const max = Math.max(1, ...Object.values(c));
    return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, { n: v, w: 0.3 + 0.7 * (v / max) }]));
  }

  /* ───────── icons ───────── */
  // #203·#206 숫자 룰렛: 자리마다 0~9를 두 바퀴 돌다가 제자리에 멈춤
  const roll = (n) => `<span class="roll" aria-label="${n}">${String(n).split('').map((d, j) => `<span class="rd" style="--n:${10 + +d};--j:${j}"><span>${'01234567890123456789'.split('').map((c) => `<i>${c}</i>`).join('')}</span></span>`).join('')}</span>`;
  const ic = {
    back: '<img src="assets/icon/back.svg" width="40" height="40" alt="">',
    play: '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5Z" fill="currentColor"/></svg>',
    pause: '<svg width="20" height="20" viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>',
    book: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M7 4h10a1 1 0 0 1 1 1v15l-6-4-6 4V5a1 1 0 0 1 1-1Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    rot: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    home: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 10.2 12 4l8 6.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cal: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8 3.5v4M16 3.5v4M4 10h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="14" r="1" fill="currentColor"/><circle cx="12.5" cy="14" r="1" fill="currentColor"/></svg>',
    dumbbell: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 7v10M4.5 9v6M17 7v10M19.5 9v6M7 12h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    cc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="5" width="18" height="14" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M10.5 10.2a2.2 2.2 0 1 0 0 3.6M17 10.2a2.2 2.2 0 1 0 0 3.6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    vid: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="13" height="12" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M16 10.5 21 8v8l-5-2.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    user: '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7.6" r="4.2"/><path d="M3.8 20.2c0-4.3 3.7-7.2 8.2-7.2s8.2 2.9 8.2 7.2c0 .6-.5 1-1 1H4.8c-.5 0-1-.4-1-1Z"/></svg>',
    playS: '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5Z" fill="currentColor"/></svg>',
  };
  const statusbar = () => `<div class="m-sb"><span class="sb-time">9:41</span><img class="sb-icons" src="assets/icon/status.svg" width="79" height="13" alt=""></div>`;
  const thumb = (key, cls = '') => `<span class="l-thumb ${cls}" style="background-image:url(${IMGS[key].src})"></span>`;
  const tabbar = (on) => `<nav class="tabbar">
      <button class="tb${on === 'main' ? ' on' : ''}" data-goto="main">${ic.home}<span>홈</span></button>
      <button class="tb${on === 'lesson' ? ' on' : ''}" data-goto="lesson">${ic.cal}<span>수업</span></button>
      <button class="tb${on === 'workout' ? ' on' : ''}" data-goto="workout">${ic.dumbbell}<span>운동</span></button>
    </nav>`;
  const split = (r, n) => `<span class="fbbar"><span class="split" style="--r:${r};--n:${n}"><i class="sr"></i><i class="sn"></i></span>`
    + `<span class="fb-cap"><span class="c-r">반복 ${r}</span><span class="c-n">새 피드백 ${n}</span></span></span>`;

  /* ═════════════ 1. 수업 목록 ═════════════ */
  function listHTML() {
    // 회차별 반복 피드백 막대 (토스식: 둥근 단색 막대, 고른 막대만 강조 + 값 말풍선)
    const asc = HIST.slice().reverse();
    const [cur, prev] = HIST;
    const pairs = [];
    for (let i = 0; i < asc.length; i += 2) {
      const g = asc.slice(i, i + 2), last = g[g.length - 1];
      pairs.push({ no: last.no, label: g.length > 1 ? `${g[0].no}–${last.no}회` : `${last.no}회`, rep: g.reduce((t, l) => t + l.rep, 0), now: g.some((l) => l.no === cur.no) });
    }
    const max = Math.max(...pairs.map((l) => l.rep)) * 1.08;
    return `
    <div class="l-sweep" aria-hidden="true"></div>
    <div class="m-scroll l-list-in">
      <div class="ll-head lv" style="--i:0"><h1>수업</h1><span class="pill">${ic.user}김소연T</span></div>
      <div class="ll-sum lv" style="--i:1">
        <p class="ll-lead">반복 피드백이<br>지난 수업보다 <b>${roll(prev.rep - cur.rep)}개</b> 줄었어요</p>
        <div class="ll-bars" data-lbars>
          ${pairs.map((l, i) => `<button class="ll-bar${l.now ? ' sel now' : ''}" data-lbar="${l.no}" data-rep="${l.rep}" data-label="${l.label}" style="--k:${i};--h:${(l.rep / max) * 100}%" aria-label="${l.label} 반복 피드백 ${l.rep}개"><i></i></button>`).join('')}
          <span class="ll-tip"><b>${pairs[pairs.length - 1].rep}</b>개</span>
        </div>
        <div class="ll-axis"><span>${pairs[0].label}</span><span class="ll-axis-sel">${pairs[pairs.length - 1].label}</span></div>
      </div>
      <div class="sec-head lv" style="--i:2"><h3>수업 기록</h3></div>
      <div class="ll-items">
        ${HIST.map((l, i) => {
          const tag = l.open ? 'button' : 'div';
          return `
        <${tag} class="ll-item${l.open ? ' open' : ''} lv" ${l.open ? `data-lopen="${l.no}"` : ''} style="--i:${3 + Math.min(i, 4)}">
          <span class="ll-thumb">${thumb(l.img)}${l.fresh ? '<em class="ll-new">방금 기록</em>' : ''}<b>${l.no}<small>회차</small></b></span>
          <span class="ll-info">
            <span class="ll-date">${l.date} (${l.dow})</span>
            <strong>${l.title}${l.open ? `<span class="ll-chev">${ic.chev}</span>` : ''}</strong>
            <span class="ll-ex">${l.ex}</span>
            ${split(l.rep, l.new)}
          </span>
        </${tag}>`;
        }).join('')}
      </div>
      <div class="m-bottom-space"></div>
    </div>
    ${tabbar('lesson')}`;
  }

  /* ═════════════ 2. 수업 상세 ═════════════ */
  function detailHTML(L) {
    return `
    <div class="m-scroll ld">
      <div class="dt-nav"><button class="nav-back" data-lback="detail">${ic.back}</button><span>수업</span></div>
      <div class="ld-hero dv" style="--i:0">
        <img class="ld-mark" src="assets/main/logo.svg" alt="">
        <div class="ld-hero-top">
          <h2>${L.title}</h2>
          <span class="part-chip">${L.no}회차</span>
        </div>
        <p class="ld-when">${L.date} (${L.dow}) <i></i> <span>${L.time}</span></p>
        <div class="ld-fb">
          <div class="ld-fb-n"><b>${L.fb.length}</b><small>피드백</small></div>
          <div class="ld-fb-bar">${split(L.rep, L.new)}</div>
        </div>
      </div>
      <div class="seg ld-seg dv" style="--i:1"><span class="seg-ind"></span>
        <button class="on" data-lseg="time">시간순 보기</button><button data-lseg="ex">운동별 보기</button>
      </div>
      <div class="ld-panes dv" style="--i:2">
        <section class="ld-pane ld-time on">${timeHTML(L)}</section>
        <section class="ld-pane ld-ex">${exHTML(L)}</section>
      </div>
      <div class="m-bottom-space short"></div>
    </div>`;
  }

  // 시간순 보기 (첨부 2번 이미지 정리)
  function timeHTML(L) {
    return `
      <div class="sec-head"><h3>타임라인</h3><span class="ld-dur"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${fmt(L.total)}</span></div>
      <div class="tl">
        ${(() => { let k = 0; return L.blocks.map((b) => {
          const n = Math.max(2, Math.min(3, parseInt(b.ex.sets.split('×')[1], 10) || 2));
          const len = b.ex.dur / n;
          const reps = b.ex.sets.split('×')[0];
          const rows = Array.from({ length: n }, (_, j) => {
            const at = Math.round(b.start + j * len);
            return `
          <button class="tl-row" data-lplay="${at}" data-from="타임라인" style="--k:${k++}">
            <span class="tl-thumb">${thumb(b.ex.imgs[j % b.ex.imgs.length])}<em>${fmt(len)}</em></span>
            <span class="tl-info"><span class="tl-at">${fmt(at)}</span><b>${b.ex.name}</b><small>${j + 1}세트 × ${reps}, ${b.ex.kg}</small><span class="chev">${ic.chev}</span></span>
          </button>`;
          }).join('');
          return rows + (b.rest ? `<div class="tl-rest"><i></i><span>${fmt(b.rest)} 휴식</span><i></i></div>` : '');
        }).join(''); })()}
      </div>`;
  }

  // 운동별 보기: 운동 칩 + 몸 모델 자리 + 피드백 타임라인 + 피드백 목록
  function exHTML(L) {
    const heat = heatOf(L.fb);
    return `
      <div class="ld-chips">
        <button class="ld-chip on" data-lex="all">전체 <small>${L.fb.length}</small></button>
        ${L.blocks.map((b) => `<button class="ld-chip" data-lex="${b.key}">${b.ex.short} <small>${L.fb.filter((f) => f.block === b).length}</small></button>`).join('')}
      </div>
      <div class="ld-model" data-pose="stand" data-spin>
        <div class="ld-model-floor"></div>
        <div class="ld-figure">
          <div class="ld-body">
            <div class="ld-glow"></div>
            <div class="ld-hl ld-hl-back"></div>
            <div class="ld-spr" role="img" aria-label="360도 몸 모델"></div>
            <img class="ld-pose" alt="" draggable="false">
            <div class="ld-hl ld-hl-front"></div>
          </div>
        </div>
        <div class="ld-model-tag"><span class="ld-pose-name">전체 피드백</span></div>
        <div class="ld-slot-note">${ic.rot}좌우로 밀어서 돌려보기</div>
        <div class="ld-parts">${partsHTML(heat)}</div>
      </div>
      <div class="card ld-tlcard">
        <div class="ld-tl-head"><b>피드백 타임라인</b><ul class="ll-legend"><li><i class="sr"></i>반복 피드백</li><li><i class="sn"></i>새 피드백</li></ul></div>
        <div class="ld-tl">${tlTrack(L, 0, L.total)}</div>
      </div>
      <div class="ld-fbs">${fbList(L.fb)}</div>`;
  }
  function heatBlobs(heat) {
    let out = '';
    for (const [part, h] of Object.entries(heat)) for (const [x, y] of PART_SPOT[part] || []) {
      out += `<i style="left:${x * 100}%;top:${y * 100}%;--w:${h.w.toFixed(2)};--s:${(0.8 + h.w * 0.7).toFixed(2)}"></i>`;
    }
    return out;
  }
  function partsHTML(heat) {
    return Object.entries(heat).sort((a, b) => b[1].n - a[1].n).slice(0, 4)
      .map(([p, h], i) => `<span class="ld-part" style="--i:${i}"><b>${p}</b>${h.n}</span>`).join('');
  }
  function tlTrack(L, a, z) {
    const span = z - a;
    const segs = L.blocks.filter((b) => b.end > a && b.start < z).map((b) => {
      const s = Math.max(b.start, a), e = Math.min(b.end + (b.rest || 0), z);
      return `<span class="ld-seg-b" style="left:${((s - a) / span) * 100}%;width:calc(${((e - s) / span) * 100}% - 3px)"><small>${b.ex.short}</small></span>`;
    }).join('');
    const dots = L.fb.filter((f) => f.t >= a && f.t <= z).map((f, i) => `<button class="ld-pin ${f.type === 'n' ? 'nw' : ''}" data-lplay="${f.t - 3}" data-from="운동별 보기" data-fb="${f.part}|${f.text}" style="left:${((f.t - a) / span) * 100}%;--i:${i}" title="${f.part} · ${fmt(f.t)}" aria-label="${f.part} ${fmt(f.t)}"><i></i></button>`).join('');
    return `<div class="ld-track">${segs}${dots}</div><div class="axis"><span>${fmt(a)}</span><span>${fmt(a + span / 2)}</span><span>${fmt(z)}</span></div>`;
  }
  // 첨부 1번 이미지(습관 → 수업 기록) 형식의 피드백 목록
  function fbList(fbs) {
    return fbs.map((f, i) => `
      <button class="tl-row ld-fbrow" data-lplay="${f.t - 3}" data-from="운동별 보기" data-fb="${f.part}|${f.text}" style="--k:${i}">
        <span class="tl-thumb">${thumb(f.block.ex.imgs[i % f.block.ex.imgs.length])}<em>${fmt(f.t)}</em></span>
        <span class="tl-info"><span class="tl-at ld-fbpart ${f.type === 'n' ? 'nw' : ''}">${f.part}</span><b>${f.text}</b><small>${f.block.ex.name}</small><span class="chev">${ic.chev}</span></span>
      </button>`).join('');
  }

  /* ═════════════ 3. 피드백 영상 (첨부 3번 이미지 정리) ═════════════ */
  function videoHTML(L, from, fb) {
    const [fbPart, fbText] = (fb || '').split('|');
    // 필름스트립: 운동 구간만 이어 붙임
    let x = 0;
    const PX = SPX;
    L.strip = L.blocks.map((b) => { const s = { b, x }; x += b.ex.dur * PX + SGAP; return s; });
    L.stripW = x - SGAP;
    const frames = L.strip.map(({ b, x: sx }) => {
      const n = Math.ceil((b.ex.dur * PX) / 46);
      return `<span class="vs-seg" style="left:${sx}px;width:${b.ex.dur * PX}px">${Array.from({ length: n }, (_, i) => `<i style="background-image:url(${IMGS[b.ex.imgs[Math.floor((i / n) * b.ex.imgs.length)]].src})"></i>`).join('')}</span>`;
    }).join('');
    return `
      <div class="v-nav">
        <button class="nav-back" data-lback="video">${ic.back}</button><span class="v-from">${from}</span>
        <button class="v-mode" data-vmode><span class="m-cc">자막 보기</span><span class="m-vid">영상 보기</span></button>
      </div>
      <div class="v-body">
        <div class="v-card">
          <div class="v-media"></div>
          <div class="v-shade"></div>
          <div class="v-head"><b class="v-name"></b><span><span class="v-sets"></span><i></i><em class="v-time">0:00</em></span></div>
          <div class="v-joints"></div>
          <button class="v-book" data-vbook aria-label="북마크">${ic.book}</button>
          ${ppBtn('')}
          <div class="v-toast">북마크에 저장했어요</div>
        </div>
        ${fb ? `<div class="v-fb"><span class="v-fb-k">이 장면의 ${fbPart} 피드백</span><p>${fbText}</p></div>` : ''}
        <div class="v-cap">
          <div class="v-cap-top"><small>실시간 자막</small><small class="v-cap-t">0:00</small></div>
          <div class="v-roll"><div class="v-roll-in">${L.lines.map((ln, i) => `<p data-ri="${i}">${ln.text}</p>`).join('')}</div></div>
        </div>
        <div class="v-script"><ol>${L.lines.map((ln, i) => `<li data-vseek="${ln.t}" data-li="${i}" class="${ln.fb ? 'is-fb' : ''}"><p>${ln.text}</p><small>${fmt(ln.t)}</small></li>`).join('')}</ol></div>
      </div>
      <div class="v-fade"></div>
      ${ppBtn('v-pp-float')}
      <div class="v-strip" data-vstrip>
        <div class="vs-pill" style="width:${L.stripW + 16}px"><div class="vs-win"><div class="vs-rail" style="width:${L.stripW}px">${frames}</div></div></div>
        <svg class="vs-head" width="12" height="80" viewBox="0 0 11.547 80"><path d="M4.77 79v1h2v-1h-2Zm1-70h-1v70h2V9h-1Zm1 1L11.55 0H0l4.77 10h2Z" fill="#9E90EC"/></svg>
      </div>`;
  }
  // 재생 중엔 ■ 중지, 멈추면 ▶ 재생 (시안: 빨간 pill 버튼)
  const ppBtn = (cls) => `<button class="v-pp ${cls}" data-vpp aria-label="재생/일시정지"><span class="i-pause"><i class="v-sq"></i>중지</span><span class="i-play">${ic.play}재생</span></button>`;
  // 필름스트립: pill 전체가 재생 헤드(화면 약 38%) 아래로 흐름.
  // 시작엔 왼쪽 끝, 끝에선 오른쪽 끝이 화면 여백에 고정되고 그동안은 헤드가 움직임.
  const VHEAD = 150, VM = 12, SPX = 2.4, SGAP = 6;
  function placeStrip(screen, L, t) {
    const strip = $('.v-strip', screen), pill = $('.vs-pill', screen), head = $('.vs-head', screen);
    if (!strip || !pill) return;
    const W = strip.clientWidth, PW = L.stripW + 16, sx = stripX(L, t);
    const px = Math.min(VM, Math.max(Math.min(VM, W - VM - PW), VHEAD - 8 - sx));
    pill.style.transform = `translateX(${px}px)`;
    head.style.transform = `translateX(${px + 8 + sx}px)`;
  }
  function stripX(L, t) {
    for (const { b, x } of L.strip) if (t <= b.end + b.rest) return x + Math.max(0, Math.min(b.ex.dur, t - b.start)) * SPX;
    return L.stripW;
  }
  function stripT(L, px) {
    for (const { b, x } of L.strip) if (px <= x + b.ex.dur * SPX + SGAP / 2) return b.start + Math.max(0, Math.min(b.ex.dur, (px - x) / SPX));
    return L.total;
  }

  /* ───────── 영상 재생 상태 ───────── */
  const V = { L: null, t: 0, playing: false, raf: 0, last: 0, block: null, img: null, line: -1, shown: new Set(), screen: null };

  function blockAt(L, t) { return L.blocks.find((b) => t < b.end) || L.blocks[L.blocks.length - 1]; }

  function setMedia(screen, b, t) {
    const imgs = b.ex.imgs;
    const key = imgs[Math.max(0, Math.min(imgs.length - 1, Math.floor(((t - b.start) / b.ex.dur) * imgs.length)))];
    if (V.block === b && V.img === key) return;
    const changedBlock = V.block !== b;
    V.block = b; V.img = key;
    const m = IMGS[key];
    const media = $('.v-media', screen);
    const el = document.createElement('div');
    el.className = 'v-frame';
    el.style.cssText = `width:${m.w}px;height:${m.w * m.ar}px;left:${m.l}px;top:${m.t}px;background-image:url(${m.src})`;
    el.innerHTML = Object.entries(m.J).map(([k, [x, y]]) => `<i class="v-j" data-j="${k}" style="left:${x * 100}%;top:${y * 100}%"></i>`).join('');
    media.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    const old = $$('.v-frame', media).slice(0, -1);
    setTimeout(() => old.forEach((o) => o.remove()), 700);
    if (changedBlock) {
      const name = $('.v-name', screen);
      name.textContent = b.ex.name;
      $('.v-sets', screen).textContent = setsTxt(b.ex);
      name.classList.remove('swap'); void name.offsetWidth; name.classList.add('swap');
    }
    $('.v-joints', screen).innerHTML = '';
    V.shown.clear();
  }

  function jointPos(key, part) {
    const m = IMGS[key];
    const j = (PART_JOINT[part] || ['chest']).find((k) => m.J[k]) || 'chest';
    const [x, y] = m.J[j];
    return [m.l + x * m.w, m.t + y * m.w * m.ar];
  }

  function renderVideo() {
    const { L, t, screen } = V;
    if (!L || !screen) return;
    const b = blockAt(L, t);
    setMedia(screen, b, t);
    $('.v-time', screen).textContent = fmt(t);
    $('.v-cap-t', screen).textContent = fmt(t);
    // 현재 활성 피드백 → 관절 라벨
    const live = L.fb.filter((f) => t >= f.t && t < f.t + 7 && f.block === b);
    const box = $('.v-joints', screen);
    for (const f of live) {
      if (V.shown.has(f.id)) continue;
      V.shown.add(f.id);
      const [x, y] = jointPos(V.img, f.part);
      const right = x < 170;
      const el = document.createElement('div');
      el.className = `v-lbl ${right ? 'r' : 'l'} ${f.type === 'n' ? 'nw' : ''}`;
      el.dataset.fb = f.id;
      el.style.left = x + 'px';
      el.style.top = y + 'px';
      el.innerHTML = `<i class="v-stem"></i><i class="v-ring"></i><span class="v-chip">${right ? `<b>${f.part}</b> ${f.tag}` : `${f.tag} <b>${f.part}</b>`}</span>`;
      box.appendChild(el);
      requestAnimationFrame(() => el.classList.add('on'));
    }
    $$('.v-lbl', box).forEach((el) => {
      if (!live.some((f) => f.id === el.dataset.fb) && !el.classList.contains('off')) {
        el.classList.add('off');
        setTimeout(() => el.remove(), 500);
      }
    });
    // 자막
    let li = -1;
    for (let i = 0; i < L.lines.length; i++) if (L.lines[i].t <= t) li = i;
    if (li !== V.line) {
      V.line = li;
      // 실시간 자막: 읽은 줄은 회색으로 위로 밀려 흐려지고, 지금 줄은 흰색으로 아래에서 올라옴
      const roll = $('.v-roll', screen), inner = $('.v-roll-in', screen);
      if (roll && inner) {
        $$('p', inner).forEach((p) => {
          const i = +p.dataset.ri;
          p.className = i === li ? 'cur' : i === li - 1 ? 'prev' : i < li ? 'gone' : 'next';
        });
        const curP = $(`p[data-ri="${Math.max(0, li)}"]`, inner);
        const y = li < 0 ? roll.clientHeight : roll.clientHeight - (curP.offsetTop + curP.offsetHeight);
        inner.style.transform = `translateY(${y}px)`;
      }
      $$('.v-script li', screen).forEach((el) => el.classList.toggle('on', +el.dataset.li === li));
      const on = $(`.v-script li[data-li="${li}"]`, screen);
      const sc = $('.v-script', screen);
      if (on && sc.offsetParent) sc.scrollTo({ top: on.offsetTop - sc.clientHeight / 2 + on.offsetHeight / 2, behavior: 'smooth' });
    }
    // 필름스트립
    placeStrip(screen, L, t);
  }

  const RATE = 6; // 시연용 빨리감기: 수업 시간이 실제의 6배로 흐름
  function tick(now) {
    V.raf = requestAnimationFrame(tick);
    const dt = Math.min(1, (now - V.last) / 1000);
    V.last = now;
    if (!V.playing || !V.L) return;
    let t = V.t + dt * RATE;
    const b = blockAt(V.L, V.t);
    if (t >= b.end) {
      const nb = V.L.blocks[V.L.blocks.indexOf(b) + 1];
      if (nb) t = nb.start; else { t = V.L.total; setPlaying(false); }
    }
    V.t = t;
    renderVideo();
  }
  function setPlaying(p) {
    V.playing = p;
    if (V.screen) $('.l-video', V.screen).classList.toggle('paused', !p);
  }
  function seek(t) {
    V.t = Math.max(0, Math.min(V.L.total, t));
    const b = blockAt(V.L, V.t);
    if (V.t > b.end - 0.5) V.t = b.start;
    V.shown.clear();
    if (V.screen) $('.v-joints', V.screen).innerHTML = '';
    renderVideo();
  }

  /* ═════════════ 몸 모델 자리 (3D 모델로 교체할 지점) ═════════════
     ModelSlot.set(el, { pose, heat, zoom }) 를 3D 모델 구현으로 바꾸면 됨.
     pose: 'stand' | press | lateral | facepull | row | squat | deadlift
     heat: { 부위: { n, w(0~1) } } · zoom: 1 = 전신, 0.86 = 운동 자세 */
  /* 운동 자세 = 차렷 회전 몸과 같은 인물이 자세를 멈춘 채 360도 도는 영상(Higgsfield MiniMax H3)을 스프라이트로
     assets/fig/<자세>-sprite.webp (124프레임, 칸 336×497 = 차렷의 2배 폭: 팔·다리 벌린 자세가 들어가게)
     <자세>.track.json (부위 위치·앞뒤 깊이, 칸 기준 0~1) · 원본 영상은 힉스필드/char_lee_20261206/turn_poses */
  const FIG_V = 2;
  const FIG = ['press', 'lateral', 'facepull', 'row', 'squat', 'deadlift'];
  // 운동 자세의 부위 → 트랙 키 (보정: 세로 이동 · 몸 뒤쪽이면 깊이 반전)
  const MAP_FIG = {
    허리: ['waist', 0, 1], 가슴: ['chest', 0, 1], 어깨: ['shoulder', 0, 1], 무릎: ['knee', 0, 1],
    등: ['chest', -0.02, -1], 엉덩이: ['waist', 0.07, -1], 팔꿈치: ['elbow', 0, 1], 손목: ['wrist', 0, 1], 발: ['knee', 0.21, 1],
  };

  const ModelSlot = {
    set(el, { pose, heat, label, zoom }) {
      el.dataset.pose = pose;
      // 운동 자세면 그 자세의 3D 스프라이트, 아니면 기본 몸(body-turn)
      const isFig = FIG.includes(pose);
      el.classList.toggle('fig', isFig);
      $('.ld-spr', el).style.backgroundImage = isFig ? `url(assets/fig/${pose}-sprite.webp?v=${FIG_V})` : '';
      el.style.setProperty('--zoom', zoom);
      const fig = $('.ld-figure', el);
      fig.classList.remove('morph'); void fig.offsetWidth; fig.classList.add('morph');
      Spin.heat(el, heat);
      $('.ld-pose-name', el).textContent = label;
      const parts = $('.ld-parts', el);
      parts.innerHTML = partsHTML(heat);
    },
  };
  window.ModelSlot = ModelSlot;

  /* 360도 몸: body-turn 영상 124프레임을 한 장(스프라이트)으로 → 손으로 밀 때만 돌아감
     - 밀면 그 속도로 돌고, 놓으면 관성으로 천천히 멈춤
     - 부위 히트맵은 body-turn.track.json(프레임별 부위 위치·앞뒤 깊이)을 따라 몸에 붙음 */
  const Spin = (() => {
    const N = 124, COLS = 12, FW = 112;
    const fh = 497 * (112 / 168); // 프레임 높이(px) = 331.33 (스프라이트 한 칸 168×497을 폭 112로 표시)
    let T = null;
    const TR = {}; // 운동 자세별 트랙
    const getJSON = (u) => fetch(u).then((r) => r.json());
    Promise.all([getJSON('assets/video/body-turn.track.json'), ...FIG.map((p) => getJSON(`assets/fig/${p}.track.json?v=${FIG_V}`))])
      .then(([t, ...fs]) => { T = t; FIG.forEach((p, i) => { TR[p] = fs[i]; }); $$('[data-spin]').forEach((m) => draw(m)); });
    // 부위 → 트랙 키 + 보정(세로 이동, 몸 뒤쪽이면 깊이 반전)
    const MAP = {
      허리: ['waist', 0, 1], 가슴: ['chest', 0, 1], 어깨: ['shoulder', 0, 1], 무릎: ['knee', 0, 1],
      등: ['chest', -0.02, -1], 엉덩이: ['waist', 0.07, -1], 팔꿈치: ['shoulder', 0.13, 1], 손목: ['shoulder', 0.25, 1], 발: ['knee', 0.21, 1],
    };
    const st = new WeakMap();
    const S = (m) => { if (!st.has(m)) st.set(m, { f: 0, v: 0, raf: 0, heat: {} }); return st.get(m); };
    const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    function draw(m) {
      const s = S(m), spr = $('.ld-spr', m);
      if (!spr) return;
      const fig = FIG.includes(m.dataset.pose); // 운동 자세는 자세별 스프라이트·트랙, 그 밖은 body-turn
      const i = ((Math.round(s.f) % N) + N) % N, w = fig ? FW * 2 : FW;
      spr.style.backgroundPosition = `${-(i % COLS) * w}px ${-Math.floor(i / COLS) * fh}px`;
      const TK = fig ? TR[m.dataset.pose] : T, MP = fig ? MAP_FIG : MAP;
      if (!TK) return;
      const fi = (((s.f / N) * TK.n) % TK.n + TK.n) % TK.n;
      const a = Math.floor(fi), b = (a + 1) % TK.n, u = fi - a;
      $$('.ld-hl i', m).forEach((el) => {
        const [key, dy, side] = MP[el.dataset.part] || MP['가슴'];
        const p = TK.track[key][a], q = TK.track[key][b];
        const x = p[0] + (q[0] - p[0]) * u, y = p[1] + (q[1] - p[1]) * u + dy, d = (p[2] + (q[2] - p[2]) * u) * side;
        const vis = smooth(-0.42, -0.12, d);
        const back = el.parentElement.classList.contains('ld-hl-back');
        el.style.left = (x * 100).toFixed(2) + '%';
        el.style.top = (y * 100).toFixed(2) + '%';
        el.style.setProperty('--d', d.toFixed(3));
        el.style.opacity = ((back ? (1 - vis) * 0.55 : vis) * (0.6 + 0.4 * el.dataset.w)).toFixed(3);
      });
    }
    function heat(m, h) {
      const s = S(m);
      s.heat = h;
      const html = (cls) => Object.entries(h).map(([part, v]) => `<i data-part="${part}" data-w="${v.w.toFixed(2)}" style="--s:${(0.75 + v.w * 0.6).toFixed(2)}"></i>`).join('');
      $('.ld-hl-front', m).innerHTML = html();
      $('.ld-hl-back', m).innerHTML = html();
      draw(m);
    }
    function spinTo(m, f) { S(m).f = f; draw(m); }
    // 스와이프: 300px 밀면 한 바퀴
    const PER = N / 300;
    let drag = null;
    document.addEventListener('pointerdown', (e) => {
      const m = e.target.closest('[data-spin]');
      if (!m || e.button) return;
      const s = S(m);
      cancelAnimationFrame(s.raf);
      drag = { m, x: e.clientX, f: s.f, lastX: e.clientX, lastT: performance.now(), v: 0, k: m.getBoundingClientRect().width / m.offsetWidth };
      m.classList.add('grab');
      m.setPointerCapture(e.pointerId);
    });
    document.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const now = performance.now(), dx = (e.clientX - drag.x) / drag.k;
      spinTo(drag.m, drag.f - dx * PER);
      const dt = Math.max(1, now - drag.lastT);
      drag.v = 0.7 * drag.v + 0.3 * ((-(e.clientX - drag.lastX) / drag.k) * PER / dt); // 프레임/ms
      drag.lastX = e.clientX; drag.lastT = now;
    });
    const end = () => {
      if (!drag) return;
      const { m } = drag, s = S(m);
      let v = Math.max(-0.6, Math.min(0.6, drag.v)), last = performance.now();
      m.classList.remove('grab');
      drag = null;
      const step = (now) => {
        const dt = now - last; last = now;
        v *= Math.pow(0.9955, dt); // 관성: 천천히 멈춤
        if (Math.abs(v) < 0.002) return;
        spinTo(m, s.f + v * dt);
        s.raf = requestAnimationFrame(step);
      };
      s.raf = requestAnimationFrame(step);
    };
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    // 처음 들어오면 살짝 돌려서 '돌릴 수 있다'는 걸 보여줌
    function hint(m) {
      const s = S(m);
      cancelAnimationFrame(s.raf);
      const f0 = s.f, t0 = performance.now(), D = 1600;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / D);
        spinTo(m, f0 + Math.sin(p * Math.PI) * 14);
        if (p < 1) s.raf = requestAnimationFrame(step);
      };
      s.raf = requestAnimationFrame(step);
    }
    return { heat, draw, hint };
  })();

  /* ═════════════ phone + 상태 ═════════════ */
  const stage = $('#lessonStage');
  const phone = document.createElement('div');
  phone.className = 'mphone show lphone';
  phone.innerHTML = `
    <div class="device-wrap"><div class="device">
      <div class="screen mscreen lscreen">
        <div class="l-list">${listHTML()}</div>
        <div class="l-detail"></div>
        <div class="l-video"></div>
        <div class="m-sb-shade"></div>
        ${statusbar()}
        <div class="m-fx"></div>
      </div>
      <div class="notch" aria-hidden="true"></div>
    </div></div>
    <div class="m-cap"><b>수업</b><span>수업 기록 → 시간순 / 운동별 보기 → 피드백 영상 · 자막</span><button class="replay" data-lreplay title="처음부터">↺</button></div>`;
  stage.appendChild(phone);
  const screen = $('.lscreen', phone);
  V.screen = screen;
  let curL = null;

  function playList() {
    const list = $('.l-list', screen);
    list.classList.remove('play'); void list.offsetWidth; list.classList.add('play');
    confetti();
  }
  // 목록을 처음 열 때: 보라 계열 컨페티가 위에서 가볍게 흩날림 (토스식, 1~3초)
  function confetti() {
    const fx = $('.m-fx', screen), W = screen.clientWidth;
    if (!fx || !W || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    $$('.cf', fx).forEach((e) => e.remove());
    const C = ['#8480f8', '#aeb5f9', '#c9cdff', '#6964f3', '#e8eaff', '#9d99ff'];
    // 출발점: 막대 그래프 아래쪽 (화면 좌표 → 폰 좌표)
    const sr = screen.getBoundingClientRect(), k0 = sr.width / W;
    const bars = $('.ll-bars', screen), br = bars ? bars.getBoundingClientRect() : null;
    const oy = br ? (br.bottom - sr.top) / k0 : 300;
    const ox0 = br ? (br.left - sr.left) / k0 : 20, ow = br ? br.width / k0 : W - 40;
    for (let k = 0; k < 18; k++) {
      const el = document.createElement('i');
      const round = k % 2 === 0, w = 5 + Math.random() * 2.5, h = round ? w : w * 0.5;
      const x0 = ox0 + Math.random() * ow;
      const dir = x0 < ox0 + ow / 2 ? -1 : 1; // 왼쪽 것은 왼쪽 위로, 오른쪽 것은 오른쪽 위로
      el.className = 'cf';
      el.style.cssText = `left:${x0.toFixed(1)}px;top:${(oy - 6).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;background:${C[k % C.length]};border-radius:${round ? '50%' : '1.5px'}`;
      fx.appendChild(el);
      // 포물선: 바깥·위로 튀어 오른 뒤 떨어짐
      const vx = dir * (40 + Math.random() * 80), up = 60 + Math.random() * 70, fall = 120 + Math.random() * 110, r = (Math.random() - 0.5) * 500;
      const frames = [];
      for (let j = 0; j <= 10; j++) {
        const p = j / 10;
        const yy = p < 0.4545 ? -up * (1 - Math.pow(1 - p / 0.4545, 2)) : -up + (up + fall) * Math.pow((p - 0.4545) / 0.5455, 2);
        frames.push({ transform: `translate(${(vx * p).toFixed(1)}px,${yy.toFixed(1)}px) rotate(${(r * p).toFixed(0)}deg)`, opacity: p < 0.08 ? p / 0.08 : p > 0.82 ? (1 - p) / 0.18 : 1, offset: p });
      }
      el.animate(frames, { duration: 1900 + Math.random() * 900, delay: 350 + Math.random() * 450, easing: 'linear', fill: 'both' }).onfinish = () => el.remove();
    }
  }
  // 막대를 누르면 그 회차를 강조하고 말풍선·축 라벨을 옮김 (위치는 % 계산이라 화면이 숨겨져 있어도 됨)
  function selBar(no, tap) {
    const bars = $$('[data-lbar]', screen);
    const i = bars.findIndex((b) => +b.dataset.lbar === no);
    if (i < 0) return;
    bars.forEach((b, k) => b.classList.toggle('sel', k === i));
    // 최신 회차 막대는 1.8배 폭 → 가운데 위치 = (앞 막대 폭 합 + 자기 폭의 절반) + 간격 수
    const n = bars.length, W = 1.8;
    const pos = { '--c': i === n - 1 ? n - 1 + W / 2 : i + 0.5, '--g': i, '--n': n, '--u': n - 1 + W, '--h': bars[i].style.getPropertyValue('--h') };
    const tip = $('.ll-tip', screen), ax = $('.ll-axis-sel', screen);
    for (const el of [tip, ax]) for (const [k, v] of Object.entries(pos)) el.style.setProperty(k, v);
    const cx = bars[i].offsetLeft + bars[i].offsetWidth / 2;
    if (bars[i].offsetWidth) for (const el of [tip, ax]) el.style.left = cx + 'px';
    $('b', tip).textContent = bars[i].dataset.rep;
    ax.textContent = bars[i].dataset.label || `${no}회`;
    $('.ll-axis > span:first-child', screen).style.opacity = i < 2 ? 0 : '';
    tip.classList.remove('pop');
    if (tap) { void tip.offsetWidth; tip.classList.add('pop'); }
  }

  function openDetail(no) {
    curL = LBY[no];
    const d = $('.l-detail', screen);
    d.innerHTML = detailHTML(curL);
    const m = $('.ld-model', d);
    if (m) Spin.heat(m, heatOf(curL.fb));
    screen.classList.add('in-detail');
    d.classList.remove('play'); void d.offsetWidth; d.classList.add('play');
    requestAnimationFrame(() => moveInd($('.ld-seg', d), $('.ld-seg button.on', d)));
  }
  function closeDetail() { screen.classList.remove('in-detail'); }

  function setSeg(which) {
    const d = $('.l-detail', screen);
    $$('.ld-seg button', d).forEach((b) => b.classList.toggle('on', b.dataset.lseg === which));
    moveInd($('.ld-seg', d), $('.ld-seg button.on', d));
    $$('.ld-pane', d).forEach((p) => p.classList.toggle('on', p.classList.contains('ld-' + which)));
    if (which === 'ex') {
      const p = $('.ld-ex', d);
      p.classList.remove('play'); void p.offsetWidth; p.classList.add('play');
      const m = $('.ld-model', d);
      if (m) setTimeout(() => Spin.hint(m), 500);
    }
  }

  function setEx(key) {
    const L = curL;
    const d = $('.l-detail', screen);
    $$('.ld-chip', d).forEach((c) => c.classList.toggle('on', c.dataset.lex === key));
    const chip = $(`.ld-chip[data-lex="${key}"]`, d);
    chip.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    const b = key === 'all' ? null : L.blocks.find((x) => x.key === key);
    const fbs = b ? L.fb.filter((f) => f.block === b) : L.fb;
    ModelSlot.set($('.ld-model', d), {
      pose: b ? b.ex.pose : 'stand',
      heat: heatOf(fbs),
      label: b ? `${b.ex.short} 자세` : '전체 피드백',
      zoom: b ? 0.86 : 1,
    });
    const a = b ? b.start : 0, z = b ? b.end : L.total;
    const tl = $('.ld-tl', d);
    tl.innerHTML = tlTrack(L, a, z);
    tl.classList.remove('swap'); void tl.offsetWidth; tl.classList.add('swap');
    const list = $('.ld-fbs', d);
    list.innerHTML = fbList(fbs);
    list.classList.remove('swap'); void list.offsetWidth; list.classList.add('swap');
  }

  function openVideo(t, from, fb) {
    const v = $('.l-video', screen);
    v.innerHTML = videoHTML(curL, from, fb);
    v.classList.toggle('has-fb', !!fb);
    v.classList.remove('script');
    V.L = curL; V.block = null; V.img = null; V.line = -1; V.shown.clear();
    screen.classList.add('in-video');
    seek(t);
    setPlaying(false);
    V.last = performance.now();
    cancelAnimationFrame(V.raf);
    V.raf = requestAnimationFrame(tick);
  }
  function closeVideo() {
    screen.classList.remove('in-video');
    setPlaying(false);
    cancelAnimationFrame(V.raf);
  }
  function resetAll() {
    closeVideo();
    closeDetail();
    $('.l-list .m-scroll', screen).scrollTop = 0;
    selBar(HIST[0].no);
    playList();
  }

  function moveInd(wrap, btn) {
    if (!wrap || !btn) return;
    const ind = wrap.querySelector('.seg-ind');
    ind.style.width = btn.offsetWidth + 'px';
    ind.style.transform = `translateX(${btn.offsetLeft}px)`;
  }

  /* ───────── 입력 ───────── */
  phone.addEventListener('click', (e) => {
    const q = (s) => e.target.closest(s);
    let el;
    if (q('[data-lreplay]')) return resetAll();
    if ((el = q('[data-lbar]'))) return selBar(+el.dataset.lbar, true);
    if ((el = q('[data-lopen]'))) return openDetail(+el.dataset.lopen);
    if ((el = q('[data-lback]'))) return el.dataset.lback === 'video' ? closeVideo() : closeDetail();
    if ((el = q('[data-lseg]'))) return setSeg(el.dataset.lseg);
    if ((el = q('[data-lex]'))) return setEx(el.dataset.lex);
    if ((el = q('[data-lplay]'))) return openVideo(+el.dataset.lplay, el.dataset.from || '수업 기록', el.dataset.fb);
    if (q('[data-vmode]')) {
      const v = $('.l-video', screen);
      v.classList.toggle('script');
      V.line = -1;
      setTimeout(renderVideo, 40);
      return;
    }
    if (q('[data-vpp]')) return setPlaying(!V.playing);
    if ((el = q('[data-vbook]'))) {
      el.classList.toggle('on');
      const toast = $('.v-toast', screen);
      toast.textContent = el.classList.contains('on') ? `${fmt(V.t)} 북마크에 저장했어요` : '북마크를 해제했어요';
      toast.classList.remove('show'); void toast.offsetWidth; toast.classList.add('show');
      return;
    }
    if ((el = q('[data-vseek]'))) { seek(+el.dataset.vseek); setPlaying(true); return; }
    if ((el = q('[data-vstrip]'))) {
      const win = $('.vs-win', el), r = win.getBoundingClientRect();
      const k = r.width / win.clientWidth;
      const px = (e.clientX - r.left) / k;
      seek(stripT(V.L, px));
    }
  });

  /* ───────── [운동] 탭: 화면 받기 전 자리 ───────── */
  const wStage = $('#workoutStage');
  if (wStage) {
    const w = document.createElement('div');
    w.className = 'mphone show lphone';
    w.innerHTML = `
      <div class="device-wrap"><div class="device">
        <div class="screen mscreen wscreen">
          <div class="m-scroll">
            <div class="ll-head"><h1>운동</h1></div>
            <div class="w-empty">
              <span class="w-empty-ico">${ic.dumbbell}</span>
              <b>운동 탭 화면을 준비 중이에요</b>
              <p>습관별 · 부위별 개인운동 화면이<br>이 자리에 들어갈 예정이에요</p>
            </div>
          </div>
          ${tabbar('workout')}
          <div class="m-sb-shade"></div>
          ${statusbar()}
          <div class="m-fx"></div>
        </div>
        <div class="notch" aria-hidden="true"></div>
      </div></div>
      <div class="m-cap"><b>운동</b><span>화면 시안을 받으면 채울 예정</span></div>`;
    wStage.appendChild(w);
  }

  /* ───────── 크기 · 탭 전환 ───────── */
  function fit() {
    const s = Math.min((innerHeight - 64 - 78 - 16) / 872, (innerWidth - 48) / 418, 1.1);
    for (const st of $$('.lesson-stage')) st.style.setProperty('--scale', s.toFixed(4));
  }
  addEventListener('resize', fit);
  fit();
  document.addEventListener('fitty:tab', (e) => {
    if (e.detail === 'lesson' || e.detail === 'workout') fit();
    if (e.detail === 'lesson') { if (!screen.classList.contains('in-detail')) playList(); if (screen.classList.contains('in-video') && V.playing) V.last = performance.now(); }
    else setPlaying(false);
  });
  selBar(HIST[0].no);
  playList();
})();
