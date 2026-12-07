/* ==========================================================
   Fitty — [메인] 탭: 홈 화면 시안 A~D
   공통 요구: ① 수업 촬영을 바로 누를 수 있음이 보일 것
             ② 누적 운동 습관 분석이 한눈에
             ③ 하단에 습관별 핵심 정보 → 누르면 추천 개인운동
   ========================================================== */
(() => {
  'use strict';

  const P = new URLSearchParams(location.search);
  const CLEAN = P.has('clean');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ───────── data ───────── */
  const USER = { name: '채영', sessions: 18, next: '12월 9일 (화) 오후 2:00', coach: '김소연T', today: '12월 6일 토요일' };

  // 18회차 동안의 추이 (결정적 노이즈)
  function series(a, b, seed, n = 18) {
    let s = seed;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      const ease = 1 - Math.pow(1 - t, 1.6);
      return Math.round(a + (b - a) * ease + (i && i < n - 1 ? (rnd() - 0.5) * 6 : 0));
    });
  }

  const HABITS = [
    { id: 'waist', part: '허리', cue: '반듯하게', count: 20, metric: '허리 중립 유지율', before: 41, now: 82, desc: '데드리프트·로우에서 허리가 둥글게 말리는 습관이 있어요', tip: '갈비뼈를 내리고 배꼽을 등 쪽으로 당겨주세요', spot: [.5, .42], seed: 7 },
    { id: 'shoulder', part: '어깨', cue: '힘 빼고', count: 15, metric: '어깨 이완 유지율', before: 38, now: 71, desc: '프레스할 때 어깨가 귀 쪽으로 솟는 습관이 있어요', tip: '어깨를 주머니에 넣듯 끌어내려 주세요', spot: [.2, .2], seed: 3 },
    { id: 'chest', part: '가슴', cue: '비대칭', count: 9, metric: '좌우 균형', before: 52, now: 76, desc: '밀 때 오른쪽 가슴이 먼저 나가는 습관이 있어요', tip: '양쪽 팔꿈치 높이를 거울로 맞춰주세요', spot: [.5, .285], seed: 11 },
    { id: 'knee', part: '무릎', cue: '바깥으로', count: 2, metric: '무릎 정렬', before: 60, now: 88, desc: '스쿼트에서 무릎이 안쪽으로 모이는 습관이 있어요', tip: '엄지발가락 방향으로 무릎을 밀어주세요', spot: [.37, .77], seed: 5 },
  ];
  HABITS.forEach((h) => { h.trend = series(h.before, h.now, h.seed); h.delta = h.now - h.before; });
  // 습관별 개선 진척도(%) — 시안 A 리스트·상세의 큰 숫자와 진행 막대. 네 개를 합친(평균) 값이 대시보드의 'NN% 개선'
  const PROG = { waist: 91, shoulder: 84, chest: 76, knee: 77 };
  HABITS.forEach((h) => { h.prog = PROG[h.id]; });
  const PROG_ALL = Math.round(HABITS.reduce((s, h) => s + h.prog, 0) / HABITS.length);
  const H = Object.fromEntries(HABITS.map((h) => [h.id, h]));

  const METRICS = {
    posture: { label: '자세', unit: '점', data: series(44, 72, 17), delta: '+28 · 1회차 대비' },
    volume: { label: '운동량', unit: '%', data: series(100, 132, 23).map((v) => v - 100), delta: '+32% · 1회차 대비', prefix: '+' },
    feedback: { label: '코치 피드백', unit: '회', data: series(9, 3, 29), delta: '−38% · 1회차 대비' },
  };

  const IMG = {
    stand: ['assets/img/stand.jpg?v=2', '51% 24%'],
    press: ['assets/img/press.jpg?v=2', '43% 33%'],
    lateral: ['assets/img/lateral.jpg?v=2', '49% 30%'],
    kb: ['assets/main/kb.jpg?v=2', '34% 33%'],
    row: ['assets/main/row.jpg?v=2', '47% 35%'],
    pair: ['assets/main/pair.jpg?v=2', '37% 32%'],
    facepull: ['assets/img/facepull.jpg?v=2', '43% 32%'],
    squat: ['assets/img/squat.jpg?v=2', '53% 32%'],
    deadlift: ['assets/img/deadlift.jpg?v=2', '60% 33%'],
  };
  const RECS = {
    waist: [
      { n: '버드독', s: '3세트 × 12회', t: '6분', img: 'row', tag: '코어 안정' },
      { n: '루마니안 데드리프트', s: '3세트 × 10회, 8kg', t: '7분', img: 'deadlift', tag: '허리 중립' },
      { n: '데드버그', s: '3세트 × 12회', t: '5분', img: 'kb', tag: '복압' },
    ],
    shoulder: [
      { n: '밴드 페이스 풀', s: '3세트 × 15회', t: '6분', img: 'facepull', tag: '견갑 하강' },
      { n: '월 슬라이드', s: '3세트 × 12회', t: '5분', img: 'pair', tag: '가동성' },
      { n: '케틀벨 숄더 프레스', s: '3세트 × 8회, 6kg', t: '7분', img: 'press', tag: '어깨 이완' },
    ],
    chest: [
      { n: '싱글암 덤벨 프레스', s: '3세트 × 10회, 8kg', t: '7분', img: 'press', tag: '좌우 균형' },
      { n: '푸시업 플러스', s: '3세트 × 12회', t: '5분', img: 'kb', tag: '전거근' },
      { n: '밴드 풀 어파트', s: '3세트 × 15회', t: '5분', img: 'lateral', tag: '자세 정렬' },
    ],
    knee: [
      { n: '밴드 클램쉘', s: '3세트 × 15회', t: '5분', img: 'stand', tag: '둔근 활성' },
      { n: '고블릿 스쿼트', s: '3세트 × 10회, 12kg', t: '7분', img: 'squat', tag: '무릎 정렬' },
      { n: '스텝다운', s: '3세트 × 8회', t: '6분', img: 'row', tag: '안정성' },
    ],
  };

  const VARIANTS = {
    A: { name: 'A · 대시보드', desc: '촬영 카드를 맨 위에 크게 → 몸 요약 → 습관 카드 가로 스크롤' },
    B: { name: 'B · 점수 + 촬영 버튼', desc: '자세 점수 하나로 요약, 촬영은 탭바 가운데 버튼으로 항상 고정' },
    C: { name: 'C · 몸 지도', desc: '몸 위에 습관이 붙어 있는 지도형, 하단에 고정된 촬영 버튼' },
    D: { name: 'D · 벤토 + 뷰파인더', desc: '카메라 화면처럼 보이는 촬영 타일, 지표 전환 그래프, 사진형 습관 리스트' },
  };

  /* ───────── icons ───────── */
  const ic = {
    home: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 10.2 12 4l8 6.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cal: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8 3.5v4M16 3.5v4M4 10h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="14" r="1" fill="currentColor"/><circle cx="12.5" cy="14" r="1" fill="currentColor"/></svg>',
    dumbbell: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 7v10M4.5 9v6M17 7v10M19.5 9v6M7 12h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    arrow: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<img src="assets/icon/back.svg" width="40" height="40" alt="">',
    up: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none"><path d="M12 19V5M6 11l6-6 6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    watch: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="7" y="6" width="10" height="12" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M9 6l.5-3h5l.5 3M9 18l.5 3h5l.5-3" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    stop: '<svg width="22" height="22" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/></svg>',
    play: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M7 5l12 7-12 7V5Z" fill="currentColor"/></svg>',
    check: '<img src="assets/icon/check-done.svg" width="24" height="24" alt="">',
    left: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M19 12H6M11 6l-6 6 6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  /* ───────── components ───────── */
  const statusbar = () => `<div class="m-sb"><span class="sb-time">9:41</span><img class="sb-icons" src="assets/icon/status.svg" width="79" height="13" alt=""></div>`;
  const avatar = () => `<button class="avatar" data-press aria-label="내 정보">채</button>`;
  const logo = () => `<img class="m-logo" src="assets/main/logo.svg" width="86" height="27" alt="Fitty">`;

  function tabbar(kind = 'pill') {
    if (kind === 'fab') {
      return `<nav class="tabbar tb-fab">
        <button class="tb on" data-goto="main">${ic.home}<span>홈</span></button>
        <button class="fab" data-act="record" aria-label="수업 촬영"><span class="fab-pulse"></span><span class="fab-core"><i></i></span><span class="fab-label">수업 촬영</span></button>
        <button class="tb" data-goto="workout">${ic.dumbbell}<span>운동</span></button>
      </nav>
      <div class="fab-tip">19회차 수업, 누르면 바로 촬영해요</div>`;
    }
    return `<nav class="tabbar">
      <button class="tb on" data-goto="main">${ic.home}<span>홈</span></button>
      <button class="tb" data-goto="lesson">${ic.cal}<span>수업</span></button>
      <button class="tb" data-goto="workout">${ic.dumbbell}<span>운동</span></button>
    </nav>`;
  }

  // 몸 실루엣 (Figma body-map/silhouette) + 습관 위치 점
  function silhouette(w, { spots = true, focus = 'waist', interactive = false } = {}) {
    const dots = spots ? HABITS.map((h, i) => `<i class="spot${h.id === focus ? ' focus' : ''}" ${interactive ? `data-spot="${h.id}"` : ''} style="left:${h.spot[0] * 100}%;top:${h.spot[1] * 100}%;--i:${i};--sz:${8 + h.count * 0.35}px"></i>`).join('') : '';
    const f = H[focus];
    return `<div class="sil" style="width:${w}px;height:${(w * 2.9493).toFixed(1)}px;--fx:${f.spot[0] * 100}%;--fy:${f.spot[1] * 100}%">
      <div class="sil-body"></div><div class="sil-hi"></div>${dots}</div>`;
  }

  let uid = 0;
  function pts(data, w, h, pad = 6, flat = 0) {
    // flat > 0 이면 아래 여유를 두어 그래프가 완만해지고 시작점이 위로 올라감
    const max = Math.max(...data), min = Math.min(...data) - (max - Math.min(...data)) * flat;
    const r = max - min || 1;
    return data.map((v, i) => [pad + (i / (data.length - 1)) * (w - pad * 2), pad + (1 - (v - min) / r) * (h - pad * 2)]);
  }
  function smooth(p) {
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  }
  function chartPaths(data, w, h, flat = 0) {
    const p = pts(data, w, h, 6, flat);
    const line = smooth(p);
    const last = p[p.length - 1];
    return { line, area: `${line} L${last[0].toFixed(1)},${h} L${p[0][0].toFixed(1)},${h} Z`, last };
  }
  function areaChart(data, w, h, cls = '', flat = 0) {
    const id = 'g' + uid++;
    const { line, area, last } = chartPaths(data, w, h, flat);
    return `<svg class="chart ${cls}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <defs>
        <linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8480F8" stop-opacity=".42"/><stop offset="1" stop-color="#8480F8" stop-opacity="0"/></linearGradient>
        <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#5D58E6"/><stop offset="1" stop-color="#C9CDFF"/></linearGradient>
      </defs>
      <path class="c-area" d="${area}" fill="url(#${id}a)"/>
      <path class="c-line" d="${line}" stroke="url(#${id}l)" pathLength="1"/>
      <circle class="c-end" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4"/>
      <circle class="c-end-pulse" cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4"/>
    </svg>`;
  }
  // #203·#206 숫자 룰렛: 자리마다 0~9를 두 바퀴 돌다가 제자리에 멈춤
  const roll = (n) => `<span class="roll" aria-label="${n}">${String(n).split('').map((d, j) => `<span class="rd" style="--n:${10 + +d};--j:${j}"><span>${'01234567890123456789'.split('').map((c) => `<i>${c}</i>`).join('')}</span></span>`).join('')}</span>`;
  const count = (n, { pre = '', suf = '', dec = 0 } = {}) => `${pre}<span class="num" data-count="${n}" data-dec="${dec}">0</span>${suf}`;
  const progress = (h) => `<div class="prog" style="--b:${h.before}%;--n:${h.now}%"><i class="prog-now"></i><i class="prog-before"></i></div>`;
  const thumb = (key) => `background-image:url('${IMG[key][0]}');background-position:${IMG[key][1]}`;

  /* ───────── Variant A — 대시보드 (Figma 729:5955 수정안 반영) ───────── */
  function variantA() {
    const best = HABITS[0];
    // 홈 리스트용 한 줄 설명 (운동/피드백 맥락)
    const LINE = {
      waist: '힘줄 때 허리가 구부러져요',
      shoulder: '프레스할 때 어깨가 솟아요',
      chest: '밀 때 오른쪽 가슴이 먼저 나가요',
      knee: '스쿼트할 때 무릎이 모여요',
    };
    const TSPOT = { waist: [45.6, 27.6], shoulder: [57.5, 55.4], chest: [57.5, 55.4], knee: [56.5, 31.5] };
    const CW = 227, CHH = 74;
    const pd = METRICS.posture.data;
    // Figma 735:473 — 시작점(보라) 6.4px 안쪽, 끝점은 오른쪽 끝
    const ap = pts(pd, CW, CHH).map(([x, y]) => [6.4 + (x - 6) / (CW - 12) * (CW - 6.4), y]);
    const aLine = smooth(ap), aFirst = ap[0], aLast = ap.at(-1);
    const aChart = `<svg class="chart" width="${CW}" height="${CHH}" viewBox="0 0 ${CW} ${CHH}" aria-hidden="true" style="overflow:visible">
              <defs>
                <linearGradient id="aChA" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#8480F8" stop-opacity=".42"/><stop offset="1" stop-color="#8480F8" stop-opacity="0"/></linearGradient>
                <linearGradient id="aChL" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#5D58E6"/><stop offset="1" stop-color="#C9CDFF"/></linearGradient>
                <clipPath id="aChClip"><rect class="c-clip" x="0" y="-10" width="${CW + 10}" height="${CHH + 20}"/></clipPath>
              </defs>
              <path class="c-area" clip-path="url(#aChClip)" d="${aLine} L${aLast[0].toFixed(1)},${CHH} L${aFirst[0].toFixed(1)},${CHH} Z" fill="url(#aChA)"/>
              <path class="c-line" d="${aLine}" stroke="url(#aChL)" pathLength="1"/>
              <circle class="c-start" cx="${(aFirst[0] + 0.6).toFixed(1)}" cy="${aFirst[1].toFixed(1)}" r="4.2"/>
              <circle class="c-end" cx="${(aLast[0] - 1).toFixed(1)}" cy="${aLast[1].toFixed(1)}" r="4.2"/>
              <circle class="c-end-pulse" cx="${(aLast[0] - 1).toFixed(1)}" cy="${aLast[1].toFixed(1)}" r="4.2"/>
            </svg>`;
    return `
    <div class="m-scroll vA">
      <div class="a-head rv" style="--i:0">${logo()}<button class="a-prof" data-press aria-label="내 프로필"><svg viewBox="0 0 36 36" width="30" height="30" aria-hidden="true"><defs><clipPath id="aProfClip"><circle cx="18" cy="18" r="18"/></clipPath></defs><circle cx="18" cy="18" r="18" fill="#2a2e3a"/><g clip-path="url(#aProfClip)" fill="#8a8fa3"><circle cx="18" cy="14.5" r="6.2"/><ellipse cx="18" cy="31.6" rx="11.5" ry="11"/></g></svg></button></div>

      <button class="a-rec rv" style="--i:1" data-act="record" aria-label="수업 촬영 시작">
        <video class="a-rec-vid" src="assets/video/sticker.mp4" muted autoplay loop playsinline aria-hidden="true"></video>
        <span class="a-rec-l">
          <span class="a-rec-chip">18회차</span>
          <strong class="a-rec-title">수업 촬영</strong>
          <span class="a-rec-sub">${USER.next}<i></i><em>${USER.coach}</em></span>
        </span>
      </button>

      <div class="sec-head rv" style="--i:2"><h3>운동 분석</h3></div>
      <section class="a-ana rv" style="--i:3">
        <div class="a-body" data-body>
          <div class="ab-glow"></div>
          <div class="ab-layer ab-back">${HABITS.map((h) => `<i class="ab-spot" data-k="${h.id}" style="--sz:${12 + h.count * 0.5}px"><i></i></i>`).join('')}</div>
          <video class="ab-vid" muted autoplay loop playsinline poster="assets/video/body-turn-poster.png" aria-hidden="true"></video>
          <div class="ab-layer ab-front">${HABITS.map((h, i) => `<button class="ab-spot${h.id === best.id ? ' focus' : ''}" data-k="${h.id}" data-habit="${h.id}" aria-label="${h.part} ${h.cue}" style="--sz:${12 + h.count * 0.5}px;--i:${i}"><i></i></button>`).join('')}</div>
        </div>
        <div class="a-side">
          <div class="a-score">
            <p class="a-lead">${roll(18)}회 수업동안<br><b>${best.part}</b> 습관이<br>가장 개선됐어요</p>
            <div class="a-ring">
              <img class="a-ring-stk" src="assets/icons/ring-sticker.svg" alt="" aria-hidden="true">
              <svg viewBox="0 0 120 120" width="120" height="120" aria-hidden="true"><defs><linearGradient id="aRing" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#C9CDFF"/><stop offset="1" stop-color="#5D58E6"/></linearGradient></defs>
                <circle cx="60" cy="60" r="52" class="r-track"/><circle cx="60" cy="60" r="52" class="r-bar" pathLength="100" style="--v:72" stroke="url(#aRing)"/></svg>
              <div class="a-ring-c"><b>${count(72)}</b><span>자세 점수</span></div>
            </div>
          </div>
          <i class="a-div"></i>
          <div class="a-kpis">
            <div><span>총 수업</span><b>${count(18)}<small>회</small></b></div>
            <div><span>운동량</span><b>+${count(32)}<small>%</small></b></div>
            <div><span>반복 피드백</span><b class="pur">−${count(38)}<small>%</small></b></div>
          </div>
          <div class="a-chart">
            <div class="a-plot">
              ${aChart}
              <span class="a-tip">72점 <small>+28</small></span>
              <span class="a-tip-bad">44점</span>
            </div>
            <div class="axis"><span>1회</span><span>18회</span></div>
          </div>
        </div>
      </section>

      <div class="sec-head rv" style="--i:4"><h3>습관 개선</h3></div>
      <div class="a-list">
        ${HABITS.map((h, i) => `
        <button class="a-row" data-habit="${h.id}" style="--k:${i}">
          <span class="a-thumb" style="background-image:url('assets/habit/${h.id}.jpg')"><i class="a-tspot" style="left:${TSPOT[h.id][0]}%;top:${TSPOT[h.id][1]}%"><i></i></i></span>
          <span class="a-info">
            <span class="a-txt">
              <b class="a-name">${h.part} <em>${h.cue}</em><span class="a-chev" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M6.75 4.5L11.25 9L6.75 13.5" stroke="#4E5669" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg></span></b>
              <span class="a-line">${LINE[h.id]}</span>
            </span>
            <span class="a-gain">${h.now}%</span>
            <span class="a-prog" style="--n:${h.now}%"><i></i></span>
            <span class="a-cap"><span>안 좋은 습관</span><span>올바른 자세</span></span>
          </span>
        </button>`).join('')}
      </div>
      <div class="m-bottom-space"></div>
    </div>
    <div class="m-toast" role="status"><span>오늘이 수업날이에요</span><button data-act="record">촬영<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 5 7 7-7 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
    ${tabbar()}`;
  }

  /* ───────── Variant B — 점수 + 촬영 FAB ───────── */
  function variantB() {
    const d = METRICS.posture.data;
    const max = Math.max(...d), min = Math.min(...d) - 12;
    const bars = d.map((v, i) => `<i style="--h:${((v - min) / (max - min) * 100).toFixed(1)}%;--k:${i}"${i === d.length - 1 ? ' class="last"' : ''}></i>`).join('');
    return `
    <div class="m-scroll vB">
      <div class="b-head rv" style="--i:0">
        <div><p class="date">${USER.today}</p><h2>${USER.name}님, 자세 점수가<br><b>29점</b> 올랐어요</h2></div>${avatar()}
      </div>
      <div class="card b-score rv" style="--i:1">
        <div class="b-top">
          <div class="b-ring">
            <svg viewBox="0 0 120 120" width="132" height="132"><defs><linearGradient id="bRing" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#C9CDFF"/><stop offset="1" stop-color="#5D58E6"/></linearGradient></defs>
              <circle cx="60" cy="60" r="52" class="r-track"/><circle cx="60" cy="60" r="52" class="r-bar" pathLength="100" style="--v:81" stroke="url(#bRing)"/></svg>
            <div class="b-ring-c"><b>${count(81)}</b><span>자세 점수</span></div>
          </div>
          <ul class="b-kpis">
            <li><span>총 PT</span><b>${count(18)}<small>회</small></b></li>
            <li><span>운동량</span><b>+${count(32)}<small>%</small></b></li>
            <li><span>코치 피드백</span><b class="down">−${count(38)}<small>%</small></b></li>
          </ul>
        </div>
        <div class="b-bars">${bars}<span class="b-tipbar">18회 · 81점</span></div>
        <div class="axis"><span>1회</span><span>회차별 자세 점수</span><span>18회</span></div>
      </div>

      <div class="sec-head rv" style="--i:2"><h3>고쳐지고 있는 습관</h3><span class="hint">눌러서 추천 운동</span></div>
      <div class="card b-list rv" style="--i:3">
        ${HABITS.map((h, i) => `
        <button class="b-row" data-habit="${h.id}" style="--k:${i}">
          <span class="b-ico"><span class="mini-sil" style="--x:${h.spot[0] * 100}%;--y:${h.spot[1] * 100}%"></span></span>
          <span class="b-info">
            <span class="b-title"><b>${h.part}</b><em>${h.cue}</em><small>×${h.count}</small></span>
            ${progress(h)}
          </span>
          <span class="b-delta">${ic.up}${h.delta}<small>%p</small></span>
          <span class="chev">${ic.chev}</span>
        </button>`).join('')}
      </div>
      <div class="m-bottom-space"></div>
    </div>
    ${tabbar('fab')}`;
  }

  /* ───────── Variant C — 몸 지도 ───────── */
  function variantC() {
    const side = { shoulder: 'l', chest: 'r', waist: 'r', knee: 'l' };
    return `
    <div class="m-scroll vC">
      <div class="c-head rv" style="--i:0">${logo()}<span class="pill">PT 18회 누적</span></div>
      <h2 class="c-title rv" style="--i:1">18회 PT 동안<br><b>허리</b>가 가장 많이 좋아졌어요</h2>
      <div class="c-map rv" style="--i:2">
        ${silhouette(112, { interactive: true })}
        ${HABITS.map((h) => `
          <button class="callout ${side[h.id]}" data-spot="${h.id}" style="--y:${h.spot[1]};--x:${h.spot[0]}">
            <span class="co-t"><small>${h.part}</small><b>${h.cue} <em>×${h.count}</em></b></span><i class="line"></i>
          </button>`).join('')}
      </div>
      <div class="card c-sel rv" style="--i:3" id="cSel"></div>
      <div class="sec-head rv" style="--i:4"><h3>습관별 리포트</h3><span class="hint">눌러서 추천 운동</span></div>
      <div class="c-grid rv" style="--i:5">
        ${HABITS.map((h, i) => `
        <button class="c-tile" data-habit="${h.id}" style="--k:${i}">
          <span class="part-chip">${h.part}</span>
          <strong>${h.cue}</strong>
          <span class="c-delta">${ic.up}${h.delta}<small>%p</small></span>
          ${areaChart(h.trend, 140, 34, 'mini')}
        </button>`).join('')}
      </div>
      <div class="m-bottom-space tall"></div>
    </div>
    <div class="c-cta-wrap">
      <button class="c-cta" data-act="record">
        <span class="rec-dot"><span class="rec-pulse"></span><i></i></span>
        <span class="c-cta-txt"><b>수업 촬영 시작</b><small>19회차 · ${USER.next}</small></span>
        <span class="arr">${ic.arrow}</span>
      </button>
    </div>
    ${tabbar()}`;
  }
  function cSelect(screen, id) {
    const h = H[id];
    const box = $('#cSel', screen) || $('.c-sel', screen);
    if (!box) return;
    $$('.vC [data-spot]', screen).forEach((e) => e.classList.toggle('sel', e.dataset.spot === id));
    box.classList.remove('swap');
    void box.offsetWidth;
    box.innerHTML = `
      <div class="c-sel-l">
        <span class="part-chip">${h.part}</span>
        <strong>${h.cue} <em>×${h.count}</em></strong>
        <p>${h.desc}</p>
      </div>
      <div class="c-sel-r">
        <div class="c-sel-nums"><small>${h.before}%</small>${ic.arrow}<b>${h.now}%</b></div>
        <button class="c-sel-go" data-habit="${h.id}">추천 운동 ${ic.chev}</button>
      </div>`;
    box.classList.add('swap');
  }

  /* ───────── Variant D — 벤토 + 뷰파인더 ───────── */
  function variantD() {
    const m = METRICS.posture;
    const dots = Array.from({ length: 24 }, (_, i) => `<i class="${i < 18 ? 'on' : ''}" style="--k:${i}"></i>`).join('');
    const fb = [9, 7, 5, 3];
    return `
    <div class="m-scroll vD">
      <div class="d-head rv" style="--i:0"><div><p class="date">${USER.today}</p><h2>오늘의 Fitty</h2></div>${avatar()}</div>

      <button class="d-cam rv" style="--i:1" data-act="record">
        <span class="d-cam-bg"></span>
        <span class="vf tl"></span><span class="vf tr"></span><span class="vf bl"></span><span class="vf br"></span>
        <span class="d-scan"></span>
        <span class="d-cam-chip"><i></i>촬영 대기</span>
        <span class="d-cam-meta">D-3 · 19회차</span>
        <span class="d-cam-foot">
          <span><b>수업 촬영</b><small>${USER.next} · ${USER.coach}</small></span>
          <span class="shutter"><i></i></span>
        </span>
      </button>

      <div class="card d-ana rv" style="--i:2">
        <div class="d-ana-top">
          <h3>누적 분석</h3>
          <div class="seg"><span class="seg-ind"></span>
            ${Object.entries(METRICS).map(([k, v], i) => `<button data-metric="${k}" class="${i ? '' : 'on'}">${v.label}</button>`).join('')}
          </div>
        </div>
        <div class="d-val"><b class="d-big">${m.data[m.data.length - 1]}</b><span class="d-unit">${m.unit}</span><span class="d-delta">${m.delta}</span></div>
        <div class="d-chart">${areaChart(m.data, 318, 92, 'morph')}</div>
        <div class="axis"><span>1회</span><span>6회</span><span>12회</span><span>18회</span></div>
      </div>

      <div class="d-duo rv" style="--i:3">
        <div class="card d-tile"><span class="d-lbl">총 PT</span><b>${count(18)}<small>회</small></b><div class="d-dots">${dots}</div><span class="foot">24회 중 18회 완료</span></div>
        <div class="card d-tile"><span class="d-lbl">코치 피드백</span><b class="down">−${count(38)}<small>%</small></b>
          <div class="d-fb">${fb.map((v, i) => `<i style="--h:${v / 9 * 100}%;--k:${i}"></i>`).join('')}</div><span class="foot">9월 → 12월</span></div>
      </div>

      <div class="sec-head rv" style="--i:4"><h3>습관 TOP 4</h3><span class="hint">눌러서 추천 운동</span></div>
      <div class="d-list rv" style="--i:5">
        ${HABITS.map((h, i) => `
        <button class="d-row" data-habit="${h.id}" style="--k:${i}">
          <span class="d-thumb" style="${thumb(RECS[h.id][0].img)}"><span class="rank">0${i + 1}</span></span>
          <span class="d-info"><span class="d-t"><b>${h.part}</b> ${h.cue} <small>×${h.count}</small></span><small>${h.desc}</small></span>
          <span class="d-pill">${ic.up}${h.delta}%p</span>
        </button>`).join('')}
      </div>
      <div class="m-bottom-space"></div>
    </div>
    ${tabbar()}`;
  }
  function dMetric(screen, key) {
    const m = METRICS[key];
    const card = $('.d-ana', screen);
    $$('.seg button', card).forEach((b) => b.classList.toggle('on', b.dataset.metric === key));
    moveInd($('.seg', card), $('.seg button.on', card));
    const { line, area, last } = chartPaths(m.data, 318, 92);
    $('.c-line', card).style.d = `path("${line}")`;
    $('.c-area', card).style.d = `path("${area}")`;
    [$('.c-end', card), $('.c-end-pulse', card)].forEach((c) => { c.style.cx = last[0] + 'px'; c.style.cy = last[1] + 'px'; });
    const v = m.data[m.data.length - 1];
    const big = $('.d-big', card);
    tweenNum(big, parseFloat(big.textContent) || 0, v, 600, m.prefix || '');
    $('.d-unit', card).textContent = m.unit;
    const dl = $('.d-delta', card);
    dl.classList.remove('swap'); void dl.offsetWidth; dl.textContent = m.delta; dl.classList.add('swap');
  }

  /* ───────── 상세: 추천 개인운동 ───────── */
  // 360도 몸(스프라이트) 첫 프레임에서의 부위 위치 (body-turn.track.json 0프레임)
  const DT_SPOT = { waist: [.582, .382], shoulder: [.307, .208], chest: [.649, .273], knee: [.299, .667] };
  // 회전 몸 대신 동작 컷아웃을 보여줄 습관 (spot = 컷아웃 기준 0~1 좌표, 허리는 요추 쪽)
  const DT_PHOTO = { waist: { src: 'assets/habit/deadlift-cut.webp', spot: [.25, .27] } };
  const clockIco = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const playIco = '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5Z" fill="currentColor"/></svg>';
  // 습관 상세 그래프 설명 (토스 말투)
  const SAY = {
    waist: '수업마다 허리를 반듯하게 지킨 비율이에요',
    shoulder: '수업마다 어깨 힘을 빼고 운동한 비율이에요',
    chest: '수업마다 양쪽을 고르게 쓴 비율이에요',
    knee: '수업마다 무릎이 안으로 모이지 않은 비율이에요',
  };
  function detailHTML(h) {
    const recs = RECS[h.id];
    const photo = DT_PHOTO[h.id];
    const sp = photo ? photo.spot : DT_SPOT[h.id] || [.5, .4];
    return `
    <div class="m-scroll dt">
      <div class="dt-nav"><button class="nav-back" data-act="back">${ic.back}</button><span>홈</span></div>
      <div class="dt-hero dv" style="--i:0">
        <div class="dt-hero-t">
          <h2>${h.part} ${h.cue}</h2>
          <p>${h.desc}</p>
        </div>
        <div class="dt-body${photo ? ' dt-photo' : ''}"><i class="dt-glow"></i><i class="dt-spr"${photo ? ` style="background-image:url('${photo.src}')"` : ''}></i>${photo ? `<i class="dt-spr dt-spr-blur" style="background-image:url('${photo.src}')"></i>` : ''}<i class="dt-heat" style="left:${sp[0] * 100}%;top:${sp[1] * 100}%"></i></div>
      </div>
      <div class="card dt-prog dv" style="--i:1"><i class="dt-sweep" aria-hidden="true"></i>
        <div class="dt-nums">
          <div><small>1회차</small><b>${h.before}<small>%</small></b></div>
          <span class="dt-arrow"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5.5 15.5 12 9 18.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          <div><small>18회차</small><b class="hi">${count(h.now, { suf: '<small>%</small>' })}</b></div>
        </div>
        <span class="dt-gtip">${h.delta}% 개선</span>
        <div class="dt-plot">${areaChart(h.trend, 318, 70, '', 0.9)}</div>
        <p class="dt-metric">${SAY[h.id]}</p>
      </div>
      <div class="sec-head dv" style="--i:2"><h3>추천 개인운동</h3><span class="dt-sum">3개<span class="dt-dur">${clockIco}약 18분</span></span></div>
      <ul class="dt-list">
        ${recs.map((r, i) => `
        <li class="dt-item dv" style="--i:${3 + i}" data-act="start-run" data-habit-run="${h.id}" data-run-idx="${i}">
          <span class="dt-thumb" style="${thumb(r.img)}"></span>
          <span class="dt-info"><b>${r.n}</b><small><span class="dt-focus">${r.tag}</span><i class="dt-vl"></i>${r.s}<i class="dt-vl"></i><span class="dt-dur">${clockIco}약 ${r.t}</span></small></span>
          <span class="dt-play">${playIco}</span>
        </li>`).join('')}
      </ul>
      <div class="dt-tip dv" style="--i:6"><span class="coach"><svg class="coach-ico" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.2a5.4 5.4 0 0 0-3.3 9.7c.6.45.95 1.1.95 1.8v.5h4.7v-.5c0-.7.35-1.35.95-1.8A5.4 5.4 0 0 0 12 3.2Z"/><rect x="8.9" y="16.4" width="6.2" height="2.3" rx="1.15"/><rect x="9.9" y="19.6" width="4.2" height="2.1" rx="1.05"/></svg>${USER.coach} TIP</span>${h.tip}</div>
      <div class="m-bottom-space"></div>
    </div>
    <div class="dt-cta"><button class="btn-primary" data-act="start-run" data-habit-run="${h.id}"><span class="dt-cta-ico">${playIco}</span>개인운동 시작 <small class="dt-cta-t">${clockIco}약 18분</small></button></div>`;
  }

  /* ───────── 개인운동 진행 (Figma: 개인운동/영상 진행) ───────── */
  function runHTML(h) {
    const r = RECS[h.id][0];
    return `
    <div class="run-bg" style="${thumb(r.img)}"></div>
    <div class="run-shade"></div>
    <div class="run-nav"><button class="nav-back" data-act="run-exit">${ic.back}</button><span>개인운동</span><span class="watch">${ic.watch}워치로 세는 중</span></div>
    <div class="run-head"><b>${r.n}</b><span>${r.s}<i></i><em class="run-time">0:00</em></span></div>
    <div class="run-count"><span class="set-chip">1세트</span><div class="rc"><span class="rc-n">0</span><span class="rc-of">/12</span></div></div>
    <div class="run-btns">
      <button data-act="run-exit">${ic.left}<span>처음으로</span></button>
      <button data-act="run-pause"><span class="ico-pause">${ic.stop}</span><span class="ico-play">${ic.play}</span><span class="lbl-p">일시정지</span></button>
      <button class="primary" data-act="run-next">${ic.check}<span>세트 완료</span></button>
    </div>`;
  }

  /* ───────── build phones ───────── */
  const stage = $('#mainStage');
  const builders = { A: variantA, B: variantB, C: variantC, D: variantD };
  const phones = {};
  for (const v of Object.keys(builders)) {
    const el = document.createElement('div');
    el.className = 'mphone';
    el.dataset.v = v;
    el.innerHTML = `
      <div class="device-wrap"><div class="device">
        <div class="screen mscreen" data-v="${v}">
          <div class="m-home">${builders[v]()}</div>
          <div class="m-detail"></div>
          <div class="m-run"></div>
          <div class="m-sb-shade"></div>
          ${statusbar()}
          <div class="m-fx"></div>
          <div class="m-takeover"></div>
        </div>
        <div class="notch" aria-hidden="true"></div>
      </div></div>
      <div class="m-cap"><b>${VARIANTS[v].name}</b><span>${VARIANTS[v].desc}</span><button class="replay" data-replay="${v}" title="등장 애니메이션 다시 보기">↺</button></div>`;
    stage.appendChild(el);
    phones[v] = el;
    if (v === 'C') cSelect($('.mscreen', el), 'waist');
  }

  /* ───────── animation helpers ───────── */
  const easeOut = (p) => 1 - Math.pow(1 - p, 3);
  // 원그래프(.r-bar cubic-bezier(.45,.05,.25,1))와 같은 느낌의 ease-in-out
  const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
  function tweenNum(el, from, to, ms, pre = '', dec = 0, ease = easeOut) {
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      el.textContent = pre + (from + (to - from) * ease(p)).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function playIn(phone) {
    const screen = $('.mscreen', phone);
    screen.classList.remove('play');
    void screen.offsetWidth;
    screen.classList.add('play');
    $$('.m-home .num', screen).forEach((n, i) => {
      n.textContent = '0';
      const slow = phone.dataset.v === 'A' && n.closest('.a-ring'); // 시안 A 원그래프: 링과 같이 천천히
      setTimeout(() => tweenNum(n, 0, +n.dataset.count, slow ? 2400 : 1100, '', +n.dataset.dec || 0, slow ? easeInOut : easeOut), slow ? 600 : 450 + i * 60);
    });
    if (phone.dataset.v === 'D') {
      const seg = $('.seg', screen);
      requestAnimationFrame(() => moveInd(seg, $('button.on', seg)));
    }
    if (phone.dataset.v === 'B') {
      const tip = $('.fab-tip', screen);
      tip.classList.remove('show'); void tip.offsetWidth; tip.classList.add('show');
    }
  }
  function moveInd(wrap, btn) {
    if (!wrap || !btn) return;
    const ind = wrap.querySelector('.seg-ind, .vswitch-ind, .tabs-ind');
    ind.style.width = btn.offsetWidth + 'px';
    ind.style.transform = `translateX(${btn.offsetLeft}px)`;
  }

  /* ───────── interactions ───────── */
  function screenPoint(screen, e) {
    const r = screen.getBoundingClientRect();
    const k = r.width / 390;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  }
  function ripple(screen, x, y) {
    const r = document.createElement('i');
    r.className = 'm-ripple';
    r.style.left = x + 'px';
    r.style.top = y + 'px';
    $('.m-fx', screen).appendChild(r);
    setTimeout(() => r.remove(), 650);
  }

  // 누르는 느낌: 가장 가까운 인터랙티브 요소 축소
  const PRESSABLE = '[data-press],[data-act],[data-habit],[data-spot],[data-metric],.tb,[data-goto],[data-lopen],[data-lplay],[data-lex],[data-lseg],[data-vpp],[data-vbook],[data-vmode],[data-vseek],.nav-back';
  document.addEventListener('pointerdown', (e) => {
    const t = e.target.closest(PRESSABLE);
    if (!t) return;
    t.classList.add('is-pressed');
    const screen = t.closest('.mscreen');
    if (screen) { const p = screenPoint(screen, e); ripple(screen, p.x, p.y); }
    const up = () => { t.classList.remove('is-pressed'); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
  });

  const cTimers = new Map();
  stage.addEventListener('click', (e) => {
    const rep = e.target.closest('[data-replay]');
    if (rep) { closeAll($('.mscreen', phones[rep.dataset.replay])); playIn(phones[rep.dataset.replay]); return; }
    const screen = e.target.closest('.mscreen');
    if (!screen) return;
    const act = e.target.closest('[data-act]');
    const spot = e.target.closest('[data-spot]');
    const metric = e.target.closest('[data-metric]');
    const habit = e.target.closest('[data-habit]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'record') return takeover(screen, act);
      if (a === 'back') return closeDetail(screen);
      if (a === 'start-run') return startPersonal(screen, act.dataset.habitRun, act.dataset.runIdx);
      if (a === 'run-exit') return closeRun(screen);
      if (a === 'run-pause') return toggleRun(screen);
      if (a === 'run-next') return nextSet(screen);
    }
    if (spot) { stopCycle(screen); return cSelect(screen, spot.dataset.spot); }
    if (metric) return dMetric(screen, metric.dataset.metric);
    if (habit) return openDetail(screen, habit.dataset.habit);
  });

  // C: 습관을 자동으로 순환하며 보여줌 (터치하면 멈춤)
  function startCycle(screen) {
    stopCycle(screen);
    let i = 0;
    cTimers.set(screen, setInterval(() => {
      if (screen.classList.contains('in-detail')) return;
      i = (i + 1) % HABITS.length;
      cSelect(screen, HABITS[i].id);
    }, 3200));
  }
  function stopCycle(screen) { clearInterval(cTimers.get(screen)); cTimers.delete(screen); }

  function openDetail(screen, id) {
    const d = $('.m-detail', screen);
    d.innerHTML = detailHTML(H[id]);
    d.scrollTop = 0;
    screen.classList.add('in-detail');
    d.classList.remove('play'); void d.offsetWidth; d.classList.add('play');
    $$('.num', d).forEach((n) => setTimeout(() => tweenNum(n, 0, +n.dataset.count, 900), 380));
  }
  function closeDetail(screen) { screen.classList.remove('in-detail'); }

  // 메인 추천 개인운동을 운동 탭의 루틴 흐름으로 실행 (같은 화면·컴포넌트 사용)
  function startPersonal(screen, id, from) {
    const h = H[id];
    if (!window.__workout) return;
    const recs = RECS[id].slice(+from || 0);
    const ex = recs.map((x) => {
      const m = x.s.match(/(\d+)세트 × (\d+)회(?:[,·] (.+))?/) || [];
      return { name: x.n, sets: +m[1] || 3, reps: +m[2] || 12, kg: m[3] || '', img: x.img, part: h.part, cue: h.cue, n: h.count, line: x.tag };
    });
    setTab('workout');
    window.__workout.open({ title: `${h.part} ${h.cue}`, sub: h.desc, min: 18, ex }, { back: `${h.part} ${h.cue}`, onExit: () => { setTab('main'); openDetail(screen, id); } });
  }
  const runs = new Map();
  function openRun(screen, id) {
    const r = $('.m-run', screen);
    r.innerHTML = runHTML(H[id]);
    screen.classList.add('in-run');
    const st = { n: 0, set: 1, t: 0, paused: false };
    clearInterval(runs.get(screen)?.iv);
    st.iv = setInterval(() => {
      if (st.paused) return;
      st.t += 1;
      $('.run-time', r).textContent = `${Math.floor(st.t / 60)}:${String(st.t % 60).padStart(2, '0')}`;
      if (st.t % 2 === 0 && st.n < 12) bumpCount(r, ++st.n);
    }, 520);
    runs.set(screen, st);
  }
  function bumpCount(r, n) {
    const el = $('.rc-n', r);
    el.textContent = n;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  function toggleRun(screen) {
    const st = runs.get(screen);
    if (!st) return;
    st.paused = !st.paused;
    $('.m-run', screen).classList.toggle('paused', st.paused);
  }
  function nextSet(screen) {
    const st = runs.get(screen);
    if (!st) return;
    const r = $('.m-run', screen);
    st.set = st.set % 3 + 1;
    st.n = 0;
    const chip = $('.set-chip', r);
    chip.textContent = `${st.set}세트`;
    chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
    bumpCount(r, 0);
  }
  function closeRun(screen) {
    const st = runs.get(screen);
    if (st) clearInterval(st.iv);
    runs.delete(screen);
    screen.classList.remove('in-run');
  }
  function closeAll(screen) {
    closeRun(screen);
    closeDetail(screen);
    screen.classList.remove('taking');
  }

  // 수업 촬영 → 버튼에서 원이 퍼지며 [촬영] 탭으로 전환
  function takeover(screen, btn) {
    const r = screen.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    const k = r.width / 390;
    const x = (b.left + b.width / 2 - r.left) / k, y = (b.top + b.height / 2 - r.top) / k;
    const o = $('.m-takeover', screen);
    o.style.setProperty('--x', x + 'px');
    o.style.setProperty('--y', y + 'px');
    screen.classList.add('taking');
    setTimeout(() => {
      setTab('capture', { start: true });
      setTimeout(() => screen.classList.remove('taking'), 400);
    }, 650);
  }

  /* ───────── tabs / variant switch ───────── */
  let variant = (P.get('v') || 'A').toUpperCase();
  if (!['A', 'B', 'C', 'D', 'ALL'].includes(variant)) variant = 'A';
  if (variant === 'ALL') variant = 'all';
  if (variant !== 'A') $('#vswitch').classList.remove('folded');

  function setVariant(v) {
    variant = v;
    stage.classList.toggle('compare', v === 'all');
    for (const [k, el] of Object.entries(phones)) {
      const show = v === 'all' || v === k;
      el.classList.toggle('show', show);
      if (show) { closeAll($('.mscreen', el)); playIn(el); }
      const s = $('.mscreen', el);
      if (k === 'C') { if (show) startCycle(s); else stopCycle(s); }
    }
    $$('#vswitch button').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
    moveInd($('#vswitch'), $('#vswitch button.on'));
    fitMain();
    const u = new URL(location);
    u.searchParams.set('v', v);
    history.replaceState(null, '', u);
  }

  function setTab(t, { start = false } = {}) {
    document.body.dataset.tab = t;
    $$('#tabs .tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
    moveInd($('#tabs'), $('#tabs .tab.on'));
    $$('.view').forEach((v) => v.classList.toggle('active', v.classList.contains('view-' + t)));
    if (window.Capture) {
      if (t === 'capture') { window.Capture.fit(); start ? window.Capture.start('guide') : window.Capture.resume(); }
      else window.Capture.suspend();
    }
    if (t === 'main') setVariant(variant);
    document.dispatchEvent(new CustomEvent('fitty:tab', { detail: t }));
    history.replaceState(null, '', `${location.pathname}${location.search}#${t}`);
  }
  $$('#tabs .tab').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
  // 폰 안 하단 탭바(홈/수업/운동) → 상단 탭 전환
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-goto]');
    if (!g || g.dataset.goto === document.body.dataset.tab) return;
    const bar = g.closest('.tabbar');
    if (bar) slideTabbar(bar, g.dataset.goto);
    setTab(g.dataset.goto);
  });

  /* 탭바로 탭을 옮길 때: 화면은 제자리에서 겹쳐 바뀌고(탭바 고정),
     선택 색과 아래 빛(.tb-ind)만 이전 탭 → 새 탭으로 부드럽게 미끄러짐 */
  function placeInd(bar, key) {
    let ind = bar.querySelector('.tb-ind');
    if (!ind) { ind = document.createElement('i'); ind.className = 'tb-ind'; bar.prepend(ind); }
    const b = bar.querySelector(`.tb[data-goto="${key}"]`);
    if (!b) return;
    ind.style.setProperty('--x', b.offsetLeft + b.offsetWidth / 2 + 'px');
    bar.querySelectorAll('.tb').forEach((t) => t.classList.toggle('on', t === b));
  }
  function slideTabbar(fromBar, to) {
    const fromKey = (fromBar.querySelector('.tb.on') || {}).dataset?.goto;
    const view = $('.view-' + to);
    const bar = view && [...view.querySelectorAll('.tabbar')].find((b) => b.offsetParent && !b.classList.contains('tb-fab'));
    if (!bar || !fromKey) return;
    placeInd(fromBar, fromKey);
    document.body.classList.add('tb-switch');
    clearTimeout(slideTabbar.t);
    slideTabbar.t = setTimeout(() => document.body.classList.toggle('tb-switch', false), 900);
    bar.classList.add('tb-instant');
    placeInd(bar, fromKey);
    void bar.offsetWidth;
    bar.classList.toggle('tb-instant', false);
    requestAnimationFrame(() => requestAnimationFrame(() => placeInd(bar, to)));
  }
  // 처음부터 각 탭바에 현재 탭 아래 빛 표시
  const initInd = () => $$('.tabbar:not(.tb-fab)').forEach((b) => {
    const on = b.querySelector('.tb.on');
    if (!on || !b.offsetParent || b.querySelector('.tb-ind')) return;
    b.classList.add('tb-instant'); placeInd(b, on.dataset.goto); void b.offsetWidth; b.classList.toggle('tb-instant', false);
  });
  document.addEventListener('fitty:tab', () => requestAnimationFrame(initInd));
  $$('#vswitch button[data-v]').forEach((b) => b.addEventListener('click', () => setVariant(b.dataset.v)));
  // 지난 시안(B·C·D·전체 비교)은 접어 둠 — 펼쳐야 보임
  const vsw = $('#vswitch');
  $('#vfold').addEventListener('click', () => {
    const fold = !vsw.classList.contains('folded');
    vsw.classList.toggle('folded', fold);
    if (fold && variant !== 'A') setVariant('A');
    else moveInd(vsw, $('#vswitch button.on'));
  });

  function fitMain() {
    const compare = variant === 'all';
    const availH = innerHeight - 64 - 78 - 16;
    const n = compare ? 4 : 1;
    const gap = 28;
    const s = Math.min(availH / 872, (innerWidth - 48 - gap * (n - 1)) / (418 * n), 1.1);
    stage.style.setProperty('--scale', s.toFixed(4));
  }
  addEventListener('resize', () => { fitMain(); moveInd($('#tabs'), $('#tabs .tab.on')); moveInd($('#vswitch'), $('#vswitch button.on')); });

  addEventListener('keydown', (e) => {
    if (document.body.dataset.tab !== 'main') return;
    if ($('#vswitch').classList.contains('folded')) return;
    const order = ['A', 'B', 'C', 'D', 'all'];
    if (e.key === 'ArrowRight') setVariant(order[(order.indexOf(variant) + 1) % order.length]);
    if (e.key === 'ArrowLeft') setVariant(order[(order.indexOf(variant) + order.length - 1) % order.length]);
  });

  const TABS = ['main', 'lesson', 'workout', 'capture'];
  const initialTab = CLEAN ? 'capture' : (TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'main');
  document.body.dataset.tab = initialTab;
  document.fonts.ready.then(() => setTab(initialTab));
})();
