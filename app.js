/* ==========================================================
   Fitty — 촬영 플로우 자동재생 프로토타입
   촬영 준비 → 인식 중 → 인식 완료 → 촬영 중(운동 3개) → 중지 → 촬영 완료 → 수업 기록 중
   ========================================================== */
'use strict';

const W = 390, H = 844;            // iPhone 13 (pt)
const IMG_ASPECT = 1792 / 2400;    // 운동 이미지 비율

const params = new URLSearchParams(location.search);
const CLEAN = params.has('clean');
const $ = (s) => document.querySelector(s);

/* ── 촬영 영상 ───────────────────────────────────────────
   stand: 촬영 안내~인식 완료 동안 반복되는 차렷 영상 (자세영상/차렷-차렷.mp4)
   rec  : 촬영 시작부터 한 번에 이어지는 영상 (차렷→케틀벨 → 케틀벨→레터럴 → 레터럴→페이스풀 → 페이스풀)
          촬영 시작을 누르면 차렷 반복이 한 바퀴 끝나는 순간 rec 첫 프레임으로 이어져 끊김이 없음
   pose: tools/vision.swift 로 뽑은 관절 JSON 경로 → 영상 재생에 맞춰 관절 점이 이동
   geo : 화면(390×844) 대비 % 위치 — 화면을 꽉 채움                                         */
const VID_ASPECT = 1312 / 2816;
const VID_GEO = { l: -0.42, t: 0, w: 100.84 };
const MEDIA = {
  stand: { src: 'assets/video/cap-stand.mp4?v=1', pose: 'assets/pose/cap-stand.json?v=3', aspect: VID_ASPECT, geo: VID_GEO },
  rec:   { src: 'assets/video/cap-rec.mp4?v=3',   pose: 'assets/pose/cap-rec.json?v=5',   aspect: VID_ASPECT, geo: VID_GEO, once: true },
};

/* at: rec 영상에서 이 운동이 시작되는 시각(초) — 자동재생의 + 탭이 이 순간에 맞춰짐
   thumb: 아래 클립 썸네일 (rec 영상에서 뽑은 프레임) */
const EXERCISES = [
  { name: '케틀벨 숄더 프레스',   rep: '3세트 × 8회',  kg: '8kg', at: 0,    thumb: { src: 'assets/img/cap-press.jpg?v=3', y: -96 } },
  { name: '사이드 레터럴 레이즈', rep: '2세트 × 12회', kg: '4kg', at: 11.05, thumb: { src: 'assets/img/cap-lateral.jpg?v=3', y: -96 } },
  { name: '페이스 풀',           rep: '3세트 × 12회', kg: '15kg', at: 20.7, thumb: { src: 'assets/img/cap-facepull.jpg?v=3', y: -96 } },
];
const PAUSE_AT = 31.35; // 자동재생에서 중지를 누르는 rec 영상 시각

/* 관절: 어깨·가슴·허리·팔꿈치·손목·골반 — 영상 프레임마다 pose JSON 위치를 따라감 (0~1 영상 좌표)
   pose JSON: tools/vision.swift posemulti → tools/track_pose.py (주 피사체 추적·보간·스무딩, 목·무릎은 꺼 둠)
   l/r = 피사체 기준 좌/우 (Vision 포즈 출력과 동일)                                         */
const JOINT_NAMES = ['neck', 'lShoulder', 'rShoulder', 'chest', 'waist', 'lElbow', 'rElbow',
  'lWrist', 'rWrist', 'lHip', 'rHip', 'lKnee', 'rKnee'];

const STEPS = [
  { id: 'guide',  label: '촬영 안내' },
  { id: 'prep',   label: '촬영 준비' },
  { id: 'scan',   label: '인식 중' },
  { id: 'ready',  label: '인식 완료' },
  { id: 'rec1',   label: '촬영 중' },
  { id: 'rec2',   label: '두번째 운동' },
  { id: 'rec3',   label: '세번째 운동' },
  { id: 'paused', label: '중지' },
  { id: 'saving', label: '수업 기록' },
];

/* ── DOM ── */
const screen = $('#screen');
const toast = $('#toast');
const cta = $('#cta');
const doneBtn = $('#doneBtn');
const plus = $('#plus');
const track = $('#track');
const jointsEl = $('#joints');
const ring = $('#ring');
const ringBar = $('#ringBar');
const ringNum = $('#ringNum .n');
const cursorEl = $('#cursor');
const fx = $('#fx');
const curtain = $('#curtain');
const scan = $('#scan');
const RING_C = 2 * Math.PI * 125.738;

if (CLEAN) document.body.classList.add('clean');
if (params.get('cursor') === '0') document.body.classList.add('no-cursor');

/* ── geometry helpers ── */
function geoOf(key) {
  const m = MEDIA[key];
  const g = m.geo, aspect = m.aspect || IMG_ASPECT;
  return { l: g.l, t: g.t, w: g.w, h: (g.w / 100 * W / aspect) / H * 100 };
}
function place(el, g) {
  el.style.left = g.l + '%';
  el.style.top = g.t + '%';
  el.style.width = g.w + '%';
  el.style.height = g.h + '%';
}
const toScreen = (g, [u, v]) => ({ x: g.l + u * g.w, y: g.t + v * g.h });

/* ── media 생성 ── */
const mediaEls = {};
for (const [key, m] of Object.entries(MEDIA)) {
  const isVideo = /\.(mp4|webm|mov)(\?|$)/i.test(m.src);
  const el = document.createElement(isVideo ? 'video' : 'img');
  el.className = 'media' + (isVideo ? ' vid' : ' still');
  el.src = m.src;
  if (isVideo) Object.assign(el, { muted: true, loop: !m.once, playsInline: true, preload: 'auto' });
  else el.alt = '';
  place(el, geoOf(key));
  $('#media').appendChild(el);
  mediaEls[key] = el;
  if (m.pose) fetch(m.pose).then((r) => r.json()).then((d) => { m.poseData = d; }).catch(() => {});
}
place(scan, geoOf('stand'));

/* ── 몸 윤곽선 트래킹 (인식 완료 구간만) ──
   차렷 영상에서 만든 윤곽선 영상(검은 바탕 + 보라 선)을 같은 자리에 겹쳐
   mix-blend-mode: screen 으로 선만 보이게 함. 원본 영상 재생 시각에 맞춰 계속 동기화 → 몸 움직임을 따라감
   만들기: tools/vision.swift maskvideo → tools/body_outline.py                                   */
const TRACE = { stand: 'assets/fx/outline-stand.mp4?v=1' };
const traceEl = $('#trace');
const traceEls = {};
for (const [key, src] of Object.entries(TRACE)) {
  const v = document.createElement('video');
  Object.assign(v, { src, muted: true, loop: !MEDIA[key].once, playsInline: true, preload: 'auto' });
  v.setAttribute('aria-hidden', 'true');
  place(v, geoOf(key));
  traceEl.appendChild(v);
  traceEls[key] = v;
}
// 원본 영상(mv)에 윤곽선 영상(tv)을 맞춤: 크게 어긋나면 바로 이동, 조금 어긋나면 재생 속도로 살짝 따라잡음
function syncTrace(key) {
  for (const [k, tv] of Object.entries(traceEls)) tv.classList.toggle('on', k === key);
  for (const [k, tv] of Object.entries(traceEls)) if (k !== key && !tv.paused) tv.pause();
  const tv = traceEls[key], mv = mediaEls[key];
  if (!tv || tv.readyState < 2) return;
  let diff = tv.currentTime - mv.currentTime;
  const dur = mv.duration || 0;
  if (tv.loop && dur) { if (diff > dur / 2) diff -= dur; else if (diff < -dur / 2) diff += dur; }
  if (mv.paused) {
    if (!tv.paused) tv.pause();
    if (Math.abs(diff) > 0.02) tv.currentTime = mv.currentTime;
    return;
  }
  if (tv.paused) { tv.currentTime = mv.currentTime; tv.play().catch(() => {}); return; }
  if (Math.abs(diff) > 0.15) { tv.currentTime = mv.currentTime; tv.playbackRate = 1; }
  else tv.playbackRate = Math.min(1.15, Math.max(0.85, 1 - diff * 2.5));
}

/* ── joints 생성 (점 아래 부위 이름은 점의 자식이라 점과 함께 움직임) ── */
const JOINT_KO = { neck: '목선', lShoulder: '어깨', rShoulder: '어깨', chest: '가슴', waist: '허리',
  lElbow: '팔꿈치', rElbow: '팔꿈치', lWrist: '손목', rWrist: '손목', lHip: '골반', rHip: '골반',
  lKnee: '무릎', rKnee: '무릎' };
// 부위 이름은 한 번씩만 (좌우가 같은 부위는 피사체 오른쪽 = 화면 왼쪽에만)
const LABELED = new Set(['chest', 'waist', 'rShoulder', 'rElbow', 'rWrist', 'rHip']); // 무릎은 화면 맨 아래라 이름 없이 점만
const jointEls = {};
JOINT_NAMES.forEach((n) => {
  const el = document.createElement('i');
  el.className = 'joint';
  if (LABELED.has(n)) {
    const label = document.createElement('span');
    label.className = 'jl';
    label.textContent = JOINT_KO[n];
    el.appendChild(label);
  }
  jointsEl.appendChild(el);
  jointEls[n] = el;
});

/* 관절 연결선: 팔 — 어깨선, 어깨선 가운데 → 가슴 → 허리 → 골반선 가운데, 골반선 — 무릎 (어깨와 골반은 옆으로 잇지 않음) */
const BONES = [['rWrist', 'rElbow'], ['rElbow', 'rShoulder'], ['rShoulder', 'lShoulder'], ['lShoulder', 'lElbow'], ['lElbow', 'lWrist'],
  ['midShoulder', 'chest'], ['chest', 'waist'], ['waist', 'midHip'], ['rHip', 'lHip'], ['rHip', 'rKnee'], ['lHip', 'lKnee']];
const MIDS = { midShoulder: ['lShoulder', 'rShoulder'], midHip: ['lHip', 'rHip'] }; // 두 점의 가운데
const bonesEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
bonesEl.setAttribute('class', 'bones');
bonesEl.setAttribute('aria-hidden', 'true');
const boneEls = BONES.map(() => bonesEl.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'line')));
jointsEl.prepend(bonesEl);
function drawBones() {
  const at = (name) => {
    // 무릎은 화면 아래에 있다고 보고, 골반에서 허벅지 선을 화면 밖까지 내림 (바깥쪽으로 살짝 벌어지게)
    if (name === 'rKnee' || name === 'lKnee') {
      const hip = jointEls[name[0] + 'Hip'], other = jointEls[(name[0] === 'r' ? 'l' : 'r') + 'Hip'];
      if (!jointEls[name]?.classList.contains('on') && hip?.classList.contains('on') && other?.classList.contains('on')) {
        const x = parseFloat(hip.style.left), ox = parseFloat(other.style.left);
        return [`${x + (x - ox) * 0.25}%`, '112%'];
      }
    }
    const els = (MIDS[name] || [name]).map((n) => jointEls[n]);
    if (!els.every((el) => el && el.classList.contains('on'))) return null;
    const avg = (k) => els.reduce((v, el) => v + parseFloat(el.style[k]), 0) / els.length + (els[0].style[k].endsWith('%') ? '%' : '');
    return [avg('left'), avg('top')];
  };
  BONES.forEach(([a, b], i) => {
    const p = at(a), q = at(b), ln = boneEls[i];
    ln.style.opacity = p && q ? 1 : 0;
    if (!p || !q) return;
    ln.setAttribute('x1', p[0]); ln.setAttribute('y1', p[1]);
    ln.setAttribute('x2', q[0]); ln.setAttribute('y2', q[1]);
  });
}

/* ── 상태 ── */
let S;
let clipSeq = 0;
const clipEls = new Map();
let shownEx = -1;
let curStep = 0;
let manual = false;

function snapshot(id) {
  clipSeq = 0;
  const c = (ex, a, b) => ({ id: ++clipSeq, ex, start: a, end: b });
  const s = { phase: 'prep', ex: 0, clips: [], clock: 0, progress: 0, done: false };
  switch (id) {
    case 'guide': s.phase = 'guide'; break;
    case 'scan': s.phase = 'scan'; break;
    case 'ready': s.phase = 'ready'; break;
    case 'rec1': Object.assign(s, { phase: 'rec', clips: [c(0, 0, 0)] }); break;
    case 'rec2': Object.assign(s, { phase: 'rec', ex: 1, clock: 373, clips: [c(0, 0, 372), c(1, 373, 373)] }); break;
    case 'rec3': Object.assign(s, { phase: 'rec', ex: 2, clock: 706, clips: [c(0, 0, 372), c(1, 373, 705), c(2, 706, 706)] }); break;
    case 'paused':
    case 'saving':
      Object.assign(s, { phase: id, ex: 2, clock: 779, clips: [c(0, 0, 372), c(1, 373, 705), c(2, 706, 779)] });
      break;
  }
  return s;
}

const fmt = (sec) => { sec = Math.floor(sec); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
const activeMedia = () => (['guide', 'prep', 'scan', 'ready'].includes(S.phase) ? 'stand' : 'rec');

/* ── render ── */
function render(instant = false) {
  const prev = screen.dataset.phase;
  if (instant) screen.classList.add('instant');
  screen.dataset.phase = S.phase;
  renderMedia(instant);
  renderToast(instant);
  renderJoints(prev, instant);
  renderHeader(instant);
  renderClips(instant);
  renderClock();
  renderRing();
  renderChips();
  if (!instant && prev === 'scan' && S.phase === 'ready') {
    scan.classList.add('flash');
    setTimeout(() => scan.classList.remove('flash'), 1100);
  }
  if (instant) {
    void screen.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => screen.classList.remove('instant')));
  }
}

/* 영상 전환
   - 촬영 전(안내~인식 완료): 차렷 영상 반복
   - 촬영 시작: 차렷 반복이 한 바퀴 끝나는 순간(ended) rec 영상 0초로 이어 붙임 → recPending 동안은 차렷 유지
   - 운동이 바뀌어도 rec 영상은 계속 이어서 재생 (중지/기록 중에는 멈춤)
   - 단계 점프(instant)일 때만 해당 운동 시각으로 바로 이동 */
let recPending = false;
const standEl = mediaEls.stand, recEl = mediaEls.rec;
function showMedia(key) { for (const [k, el] of Object.entries(mediaEls)) el.classList.toggle('on', k === key); }
function syncPlay() {
  const run = !HALT && !['paused', 'saving'].includes(S.phase);
  for (const el of Object.values(mediaEls)) {
    if (el.classList.contains('on') && run) el.play().catch(() => {});
    else if (!el.classList.contains('on')) setTimeout(() => { if (!el.classList.contains('on')) el.pause(); }, 400);
    else el.pause();
  }
}
function seekRec(t) { if (Math.abs(recEl.currentTime - t) > 0.05) recEl.currentTime = t; }
function renderMedia(instant) {
  const key = activeMedia();
  if (key === 'stand') {
    recPending = false;
    standEl.loop = true;
    if (!standEl.classList.contains('on')) standEl.currentTime = 0;
    showMedia('stand');
  } else if (instant || !standEl.classList.contains('on') || S.phase !== 'rec') {
    recPending = false;
    standEl.loop = true;
    if (instant || !recEl.classList.contains('on')) seekRec(instant && ['paused', 'saving'].includes(S.phase) ? PAUSE_AT : EXERCISES[S.ex].at);
    showMedia('rec');
  } else if (!recPending) {
    if (standEl.currentTime < 0.8 || !standEl.duration) {
      // 차렷 반복이 방금 처음으로 돌아갔으면(첫 프레임 ≈ 마지막 프레임) 바로 이어 붙임
      seekRec(0);
      showMedia('rec');
    } else {
      recPending = true;
      standEl.loop = false; // 이번 바퀴가 끝나면 ended → rec 시작
      seekRec(0);
    }
  }
  syncPlay();
}
standEl.addEventListener('ended', () => {
  if (!recPending) return;
  recPending = false;
  standEl.loop = true;
  seekRec(0);
  showMedia('rec');
  syncPlay();
});

let toastKey = null;
function renderToast(instant) {
  const key = ['prep', 'scan', 'ready'].includes(S.phase) ? S.phase : null;
  toast.classList.toggle('on', !!key);
  if (!key || key === toastKey) return;
  toastKey = key;
  toast.querySelectorAll('.tv').forEach((v) => {
    if (v.dataset.k === key) {
      v.style.transition = 'none';
      v.classList.remove('out', 'on');
      void v.offsetWidth;
      v.style.transition = '';
      v.classList.add('on');
      toast.style.width = v.offsetWidth + 'px';
      toast.style.height = v.offsetHeight + 'px';
      if (instant) { const p = v.querySelector('.check path'); if (p) p.style.strokeDashoffset = 0; }
      else { const p = v.querySelector('.check path'); if (p) p.style.strokeDashoffset = ''; }
    } else if (v.classList.contains('on')) {
      v.classList.remove('on');
      v.classList.add('out');
    }
  });
}

// 지금 화면에 나오는 영상(촬영 시작 직후 차렷 반복이 끝나길 기다리는 중이면 stand)
const poseKey = () => (activeMedia() === 'rec' && recPending ? 'stand' : activeMedia());
// 그 영상의 현재 프레임 관절 위치 {이름: [u, v]}
const shown = new WeakMap(); // video → 지금 화면에 보이는 프레임의 시각
function shownTime(v) {
  if (!v.requestVideoFrameCallback) return v.currentTime;
  if (!shown.has(v)) {
    shown.set(v, null);
    const on = (_, m) => { shown.set(v, m.mediaTime); v.requestVideoFrameCallback(on); };
    v.requestVideoFrameCallback(on);
  }
  const t = shown.get(v);
  return t != null && Math.abs(t - v.currentTime) < 0.2 ? t : v.currentTime;
}
function poseNow(key) {
  const m = MEDIA[key], v = mediaEls[key], d = m.poseData;
  if (!d) return null;
  // 화면에 실제로 그려진 프레임 시각(mediaTime)을 기준으로, 앞뒤 프레임 사이를 보간해 점을 놓음
  const f = Math.max(0, Math.min(d.frames.length - 1, shownTime(v) * d.fps));
  const i0 = Math.floor(f), i1 = Math.min(d.frames.length - 1, i0 + 1), r = f - i0, A = d.frames[i0], B = d.frames[i1];
  const row = A.map((a, j) => (a[2] > 0.25 && B[j][2] > 0.25 ? [a[0] + (B[j][0] - a[0]) * r, a[1] + (B[j][1] - a[1]) * r, a[2]] : a));
  const out = {};
  d.names.forEach((n, i) => { if (row[i][2] > 0.25) out[n] = [row[i][0], row[i][1]]; });
  return out;
}
function jointTargets() {
  if (['ready', 'rec', 'paused'].includes(S.phase)) {
    const key = poseKey();
    return [key, poseNow(key)];
  }
  return [null, null];
}

function renderJoints(prev, instant) {
  const [key, set] = jointTargets();
  const visible = S.phase === 'ready' || S.phase === 'rec';
  const popIn = !instant && S.phase === 'ready' && prev !== 'ready';
  let i = 0;
  for (const n of JOINT_NAMES) {
    const el = jointEls[n];
    const uv = set && set[n];
    if (uv) {
      const p = toScreen(geoOf(key), uv);
      el.style.left = p.x + '%';
      el.style.top = p.y + '%';
    }
    const on = visible && !!uv;
    if (popIn && on) {
      el.style.setProperty('--d', `${0.5 + i++ * 0.05}s`);
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
      setTimeout(() => el.style.removeProperty('--d'), 1500);
    }
    el.classList.toggle('on', on);
  }
}

function swapText(slot, text, instant) {
  const cur = slot.querySelector('span:not(.swap-out)');
  if (cur && cur.textContent === text) return;
  const span = document.createElement('span');
  span.textContent = text;
  if (instant || !cur) {
    slot.replaceChildren(span);
    return;
  }
  cur.classList.add('swap-out');
  span.classList.add('swap-in');
  slot.appendChild(span);
  setTimeout(() => cur.remove(), 420);
}

// 촬영 중 운동명: 토스식 — 한 글자씩 흐릿하게 올라오며 또렷해짐
let typeT = 0;
function typeTitle(text, delay = 0) {
  const span = document.createElement('span');
  span.className = 'typing';
  [...text].forEach((ch, i) => {
    const c = document.createElement('i');
    c.textContent = ch;
    c.style.animationDelay = `${delay + i * 75}ms`;
    span.appendChild(c);
  });
  $('#titleSlot').replaceChildren(span);
  clearTimeout(typeT);
  typeT = setTimeout(() => span.classList.remove('typing'), delay + text.length * 75 + 600);
}

function renderHeader(instant) {
  if (shownEx === S.ex && !instant) return;
  const ex = EXERCISES[S.ex];
  const quiet = instant || !['rec', 'paused'].includes(S.phase);
  if (quiet) swapText($('#titleSlot'), ex.name, true);
  else typeTitle(ex.name, 120);
  swapText($('#repSlot'), ex.rep, quiet);
  $('#kg').textContent = ex.kg;
  shownEx = S.ex;
}

function makeClip(c, instant) {
  const el = document.createElement('div');
  el.className = 'clip' + (instant ? '' : ' enter');
  const t = EXERCISES[c.ex].thumb;
  el.style.backgroundImage = `url("${t.src}")`;
  el.style.backgroundPosition = `0 ${t.y}px`;
  el.innerHTML = `<div class="bar"><span class="a"></span><img src="assets/icon/wave.svg" alt="" /><span class="b"></span></div>`;
  track.insertBefore(el, plus);
  if (!instant) requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove('enter')));
  return el;
}

function renderClips(instant) {
  const ids = new Set(S.clips.map((c) => c.id));
  for (const [id, el] of clipEls) if (!ids.has(id)) { el.remove(); clipEls.delete(id); }
  S.clips.forEach((c, i) => {
    let el = clipEls.get(c.id);
    if (!el) { el = makeClip(c, instant); clipEls.set(c.id, el); }
    el.querySelector('.a').textContent = fmt(c.start);
    el.querySelector('.b').textContent = fmt(c.end);
    el.classList.toggle('live', S.phase === 'rec' && i === S.clips.length - 1);
  });
  const n = S.clips.length;
  const plusOn = S.phase !== 'paused';
  const content = n * 171 + Math.max(0, n - 1) * 4 + (plusOn ? (n ? 4 : 0) + 64 : 0);
  track.style.transform = `translateX(${-Math.max(0, content - 342)}px)`;
}

function renderClock() {
  $('#time').textContent = fmt(S.clock);
  const last = S.clips[S.clips.length - 1];
  if (last) {
    const el = clipEls.get(last.id);
    if (el) el.querySelector('.b').textContent = fmt(last.end);
  }
}

function setClock(v) {
  S.clock = v;
  const last = S.clips[S.clips.length - 1];
  if (S.phase === 'rec' && last) last.end = v;
  renderClock();
}

function renderRing() {
  const p = S.progress;
  ringBar.style.strokeDashoffset = RING_C * (1 - p);
  ringBar.style.opacity = p > 0.002 ? 1 : 0;
  ringNum.textContent = Math.round(p * 100);
  ring.classList.toggle('done', S.done);
  // 100% '기록 완료'를 잠깐 보여준 뒤 성공 체크 화면으로
  if (S.phase === 'saving' && S.done) {
    if (!screen.classList.contains('success') && !succT) succT = setTimeout(() => { succT = 0; screen.classList.add('success'); }, 900);
  } else {
    clearTimeout(succT); succT = 0;
    screen.classList.remove('success');
  }
}
var succT = 0;
// 확인 → 수업 탭 (방금 기록한 수업이 맨 위에 보임)
document.getElementById('succOk')?.addEventListener('click', () => {
  [...document.querySelectorAll('header nav button')].find((b) => b.textContent.trim() === '수업')?.click();
});

/* ── actions (자동재생·직접 클릭 공용) ── */
const newClip = (ex, start) => ({ id: ++clipSeq, ex, start, end: start });
function setPhase(p) { S.phase = p; render(); }
let introT = 0;
function startRecording() {
  Object.assign(S, { phase: 'rec', ex: 0, clock: 0, clips: [newClip(0, 0)] });
  // 촬영 시작: 영상 칸이 좁게 생겨 오른쪽으로 펼쳐지는 모션 (styles.css .strip.intro)
  const strip = $('#strip');
  clearTimeout(introT);
  strip.classList.add('intro');
  introT = setTimeout(() => strip.classList.remove('intro'), 2000);
  render();
  typeTitle(EXERCISES[0].name, 350);
}
function nextExercise() {
  S.clock = Math.floor(S.clock) + 1;
  S.ex = (S.ex + 1) % EXERCISES.length;
  S.clips.push(newClip(S.ex, S.clock));
  render();
}
function pauseRec() { S.clock = Math.floor(S.clock); setPhase('paused'); }
function resumeRec() {
  S.clock += 1;
  S.clips.push(newClip(S.ex, S.clock));
  setPhase('rec');
}
function finish() { Object.assign(S, { phase: 'saving', progress: 0, done: false }); render(); }
async function runSaving() {
  await wait(900);
  await tween(4200, (p) => { S.progress = easeInOutSine(p); renderRing(); });
  S.done = true;
  renderRing();
}

/* ── pausable timing ── */
let RUN = 0;
let HALT = false;
function frames(ms, onFrame) {
  const my = RUN;
  return new Promise((res) => {
    let t = 0, last = performance.now();
    const f = (now) => {
      if (my !== RUN) return;
      const dt = Math.min(64, now - last);
      last = now;
      if (!HALT) t += dt;
      const p = ms <= 0 ? 1 : Math.min(1, t / ms);
      if (onFrame) onFrame(p);
      if (p >= 1) res(); else requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
}
const wait = (ms) => frames(ms);
const tween = (ms, fn) => frames(ms, fn);
const easeInOutCubic = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const easeOutCubic = (p) => 1 - Math.pow(1 - p, 3);
const easeInOutSine = (p) => -(Math.cos(Math.PI * p) - 1) / 2;


/* ── cursor ── */
const cursor = {
  x: W * 0.7, y: H * 0.8, visible: false, hideT: 0,
  place(x, y) { this.x = x; this.y = y; cursorEl.style.transform = `translate(${x}px, ${y}px)`; },
  show() { clearTimeout(this.hideT); cursorEl.classList.add('on'); this.visible = true; },
  hide() { cursorEl.classList.remove('on', 'down'); this.visible = false; },
  hideSoon() { clearTimeout(this.hideT); this.hideT = setTimeout(() => this.hide(), 550); },
  move(x, y, ms) {
    const x0 = this.x, y0 = this.y;
    // 완만한 곡선(2차 베지어)을 한 가지 이징으로 이동 — 출발·도착이 부드럽게 (축마다 이징이 다르면 출발할 때 튐)
    const cx = x0 + (x - x0) * 0.3, cy = y0 + (y - y0) * 0.7;
    return tween(ms, (p) => {
      const t = easeInOutSine(p), u = 1 - t;
      this.place(u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y);
    });
  },
};
function centerOf(el) {
  const r = el.getBoundingClientRect();
  const s = screen.getBoundingClientRect();
  const k = s.width / W;
  return { x: (r.left + r.width / 2 - s.left) / k, y: (r.top + r.height / 2 - s.top) / k };
}
function ripple(x, y) {
  const r = document.createElement('i');
  r.className = 'ripple';
  r.style.left = x + 'px';
  r.style.top = y + 'px';
  fx.appendChild(r);
  setTimeout(() => r.remove(), 600);
}
async function tapOn(el) {
  const p = centerOf(el);
  if (!cursor.visible) {
    cursor.place(Math.min(W - 30, p.x + 70), Math.min(H - 40, p.y + 130));
    cursor.show();
    await wait(220);
  }
  clearTimeout(cursor.hideT);
  const hoverT = setTimeout(() => el.classList.add('is-hover'), 430); // 커서가 버튼에 닿을 즈음 hover 강조
  await cursor.move(p.x, p.y, 800);
  await wait(100);
  clearTimeout(hoverT);
  el.classList.add('is-hover');
  setTimeout(() => el.classList.remove('is-hover'), 520);
  cursorEl.classList.add('down');
  el.classList.add('is-pressed');
  ripple(p.x, p.y);
  await wait(220);
  cursorEl.classList.remove('down');
  el.classList.remove('is-pressed');
  await wait(60);
  cursor.hideSoon();
}

/* 영상 시각에 맞춘 대기 — 자동재생 탭이 영상 속 동작이 바뀌는 순간에 떨어지도록 */
const TAP_LEAD = 1.4; // 커서가 나타나 버튼을 누르기까지 걸리는 시간(초)
// 차렷 반복이 끝나기 sec초 전까지 대기 (촬영 시작 탭이 끝나는 순간 반복이 끝나 바로 rec 로 이어지게)
function standLeft(sec) {
  const my = RUN;
  return new Promise((res) => {
    const f = () => {
      if (my !== RUN) return;
      const t = standEl.currentTime, d = standEl.duration;
      if (!d || (d - t <= sec + 0.2 && d - t > sec - 0.4)) return res();
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
}
// rec 영상의 지금 시각 (차렷 반복이 끝나길 기다리는 중이면 음수 = 남은 시간)
const recNow = () => (recPending ? -((standEl.duration || 0) - standEl.currentTime) : recEl.ended ? recEl.duration : recEl.currentTime);
// rec 영상이 t초가 될 때까지 시계를 to 까지 돌리고, 그 직전에 커서가 el 을 탭
function recTo(t, to, el) {
  const my = RUN, from = S.clock, t0 = Math.min(recNow(), t - 0.5);
  let tap = null;
  return new Promise((res) => {
    const f = () => {
      if (my !== RUN) return;
      const now = recNow();
      setClock(from + (to - from) * Math.min(1, Math.max(0, (now - t0) / (t - t0))));
      if (!tap && now >= t - TAP_LEAD) tap = tapOn(el);
      if (now >= t || recEl.ended) return (tap || Promise.resolve()).then(res);
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
}

/* ── autoplay script ── */
// 관객 체험용(kiosk.html)은 눌러야 넘어가는 곳에서 자동 시연을 멈추고 터치를 기다림
const KIOSK = document.body.classList.contains('kiosk');
const waitTouch = () => new Promise(() => {});
const RUNNERS = {
  async guide() { if (KIOSK) await waitTouch(); await wait(2600); await tapOn($('#guideGo')); setPhase('prep'); },
  async prep() { await wait(2600); setPhase('scan'); },
  async scan() { await wait(3900); setPhase('ready'); },
  async ready() { if (KIOSK) await waitTouch(); await wait(1200); await standLeft(TAP_LEAD); await tapOn(cta); startRecording(); },
  async rec1() { await recTo(EXERCISES[1].at, 372, plus); nextExercise(); },
  async rec2() { await recTo(EXERCISES[2].at, 705, plus); nextExercise(); },
  async rec3() { await recTo(PAUSE_AT, 779, cta); pauseRec(); },
  async paused() { await wait(1500); await tapOn(doneBtn); finish(); },
  async saving() { await runSaving(); await wait(4600); },
};

async function autoplay(fromId = 'prep') {
  const my = ++RUN;
  manual = false;
  cursor.hide();
  S = snapshot(fromId);
  for (const el of clipEls.values()) el.remove();
  clipEls.clear();
  toastKey = null;
  shownEx = -1;
  render(true);
  requestAnimationFrame(() => curtain.classList.remove('on'));
  for (let i = STEPS.findIndex((s) => s.id === fromId); i < STEPS.length; i++) {
    curStep = i;
    renderChips();
    await RUNNERS[STEPS[i].id]();
    if (my !== RUN) return;
  }
  if (params.get('loop') === '0') return;
  curtain.classList.add('on');
  await wait(700);
  if (my === RUN) autoplay('guide');
}

/* ── 직접 클릭 (수동 모드) ── */
function goManual() {
  if (manual) return;
  RUN++;
  manual = true;
  cursor.hide();
}
cta.addEventListener('click', () => {
  goManual();
  if (S.phase === 'ready') startRecording();
  else if (S.phase === 'rec') pauseRec();
  else if (S.phase === 'paused') resumeRec();
});
plus.addEventListener('click', () => { if (S.phase === 'rec') { goManual(); nextExercise(); } });
doneBtn.addEventListener('click', () => {
  if (S.phase !== 'paused') return;
  goManual();
  finish();
  runSaving();
});
$('#btnBack').addEventListener('click', () => autoplay('guide'));
$('#guideGo').addEventListener('click', () => { if (S.phase === 'guide') { setHalt(false); autoplay('prep'); } });

/* ── per-frame: 관절 미세 움직임 / 영상 포즈 추적 / 수동 모드 시계 ── */
const drift = JOINT_NAMES.map((n, i) => ({
  a: /Wrist|Elbow/.test(n) ? 2.4 : 1.1,
  f: 0.55 + ((i * 37) % 10) / 14,
  ph: i * 1.7,
}));
let lastNow = performance.now();
let simT = 0;
function loop(now) {
  const dt = Math.min(64, now - lastNow);
  lastNow = now;
  if (!HALT) simT += dt / 1000;

  const live = S && S.phase === 'rec';
  const follow = live || (S && S.phase === 'ready');
  const hasPose = follow && !!MEDIA[poseKey()].poseData;
  JOINT_NAMES.forEach((n, i) => {
    const d = drift[i], el = jointEls[n];
    if (live && !hasPose) {
      el.style.setProperty('--dx', (d.a * Math.sin(simT * d.f * 6.283 + d.ph)).toFixed(2) + 'px');
      el.style.setProperty('--dy', (d.a * Math.cos(simT * d.f * 5.1 + d.ph)).toFixed(2) + 'px');
    }
  });

  // 영상 + 포즈 JSON: 인식 완료·촬영 중에 관절 점이 영상 프레임을 따라감
  // (인식 완료 때 점이 순서대로 나타나는 연출은 renderJoints 가 맡고, 여기선 위치만 갱신)
  if (hasPose) {
    const key = poseKey(), set = poseNow(key), g = geoOf(key);
    for (const n of JOINT_NAMES) {
      const el = jointEls[n], uv = set[n];
      if (live) el.classList.toggle('on', !!uv);
      if (uv) {
        const p = toScreen(g, uv);
        el.style.left = p.x + '%';
        el.style.top = p.y + '%';
        el.style.setProperty('--dx', '0px'); el.style.setProperty('--dy', '0px');
      }
    }
  }
  jointsEl.classList.toggle('tracking', hasPose);
  drawBones();

  // 몸 윤곽선: 인식 완료 구간에만 차렷 영상을 따라감 (촬영 중에는 숨김)
  if (S && S.phase === 'ready') syncTrace('stand');
  else for (const tv of Object.values(traceEls)) if (!tv.paused) tv.pause();

  if (manual && live && !HALT) setClock(S.clock + dt / 1000 * 25);
  requestAnimationFrame(loop);
}

/* ── controls ── */
function setHalt(h) {
  HALT = h;
  document.body.classList.toggle('paused', h);
  screen.classList.toggle('halt', h);
  if (S) syncPlay();
}
function renderChips() {
  document.querySelectorAll('.chip').forEach((c, i) => c.classList.toggle('on', i === curStep));
}
const chips = $('#chips');
STEPS.forEach((s) => {
  const b = document.createElement('button');
  b.className = 'chip';
  b.textContent = s.label;
  b.addEventListener('click', () => { setHalt(false); autoplay(s.id); });
  chips.appendChild(b);
});
$('#ctlPlay').addEventListener('click', () => setHalt(!HALT));
$('#ctlRestart').addEventListener('click', () => { setHalt(false); autoplay('guide'); });
$('#ctlCursor').addEventListener('click', toggleCursor);
function toggleCursor() {
  const off = document.body.classList.toggle('no-cursor');
  $('#ctlCursor').classList.toggle('on', !off);
}
addEventListener('keydown', (e) => {
  if (document.body.dataset.tab !== 'capture') return;
  if (e.code === 'Space') { e.preventDefault(); setHalt(!HALT); }
  else if (e.key === 'r' || e.key === 'R') { setHalt(false); autoplay('guide'); }
  else if (e.key === 'c' || e.key === 'C') toggleCursor();
  else if (e.key === 'ArrowRight') { setHalt(false); autoplay(STEPS[Math.min(STEPS.length - 1, curStep + 1)].id); }
  else if (e.key === 'ArrowLeft') { setHalt(false); autoplay(STEPS[Math.max(0, curStep - 1)].id); }
});

/* ── fit to window ── */
function fit() {
  const fixed = parseFloat(params.get('scale'));
  const dw = CLEAN ? W : W + 28, dh = CLEAN ? H : H + 28;
  const ctl = CLEAN ? 0 : $('#controls').offsetHeight + 20;
  const pad = CLEAN ? 0 : 40 + 64; // 64 = 상단 탭 영역
  const s = fixed || Math.min((innerHeight - ctl - pad) / dh, (innerWidth - 24) / dw);
  document.documentElement.style.setProperty('--scale', s.toFixed(4));
}
addEventListener('resize', fit);
fit();

/* ── [메인] 탭에서 쓰는 API ── */
window.Capture = {
  start(step = 'guide') { setHalt(false); autoplay(step); },
  suspend() { setHalt(true); },
  resume() { setHalt(false); },
  fit,
};

/* ── start ── */
document.fonts.ready.then(() => {
  autoplay(params.get('step') || 'guide');
  if (document.body.dataset.tab !== 'capture') setHalt(true);
  requestAnimationFrame(loop);
});
