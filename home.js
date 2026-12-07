/* ==========================================================
   Fitty — [메인] 홈 시안 A: 회전하는 몸 영상 + 부위별 강조 점
   - 배경을 지운 알파 영상(body-turn.webm / .mov)을 재생
   - body-turn.track.json: 프레임별 부위 위치(u, v)와 깊이(d)
     d > 0 → 몸 앞쪽(보임), d < 0 → 몸 뒤쪽(영상 뒤 레이어로 넘어가 몸에 가려짐)
   ========================================================== */
(() => {
  'use strict';
  const body = document.querySelector('.mscreen[data-v="A"] [data-body]');
  if (!body) return;

  const vid = body.querySelector('.ab-vid');
  // 애플 WebKit(Safari · 아이폰의 모든 브라우저 · 홈 화면 앱)은 HEVC 알파, 그 외는 VP9 알파
  // UA 로 가리면 안 됨: 홈 화면 앱은 UA 에 'Safari' 가 없음
  const apple = navigator.vendor === 'Apple Computer, Inc.';
  vid.src = apple ? 'assets/video/body-turn.mov' : 'assets/video/body-turn.webm';

  const front = [...body.querySelectorAll('.ab-front .ab-spot')];
  const back = Object.fromEntries([...body.querySelectorAll('.ab-back .ab-spot')].map((e) => [e.dataset.k, e]));
  const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  let T = null;
  function place(sec) {
    if (!T) return;
    const f = Math.max(0, sec) * T.fps;
    const i = Math.floor(f) % T.n, j = (i + 1) % T.n, u = f - Math.floor(f);
    for (const el of front) {
      const id = el.dataset.k, a = T.track[id][i], b = T.track[id][j];
      const x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, d = a[2] + (b[2] - a[2]) * u;
      const vis = smooth(-0.42, -0.12, d); // 측면 가장자리에서 부드럽게 넘어감
      for (const e of [el, back[id]]) {
        e.style.left = (x * 100).toFixed(2) + '%';
        e.style.top = (y * 100).toFixed(2) + '%';
        e.style.setProperty('--d', d.toFixed(3));
      }
      el.style.opacity = vis.toFixed(3);
      el.classList.toggle('off', vis < 0.5);
      back[id].style.opacity = (1 - vis).toFixed(3);
    }
  }

  window.__homeA = { place }; // export.js(피그마 내보내기)에서 0초 위치로 점을 고정할 때 사용
  fetch('assets/video/body-turn.track.json')
    .then((r) => r.json())
    .then((j) => { T = j; place(vid.currentTime || 0); body.classList.add('ready'); });

  // 영상 프레임에 정확히 맞춤 (rVFC), 미지원 브라우저는 rAF
  // rAF 로 항상 따라가고, 지원 브라우저는 rVFC 로 프레임 정확히 보정
  const loop = () => { if (!vid.paused) place(vid.currentTime); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
    const onFrame = (_, meta) => { place(meta.mediaTime); vid.requestVideoFrameCallback(onFrame); };
    vid.requestVideoFrameCallback(onFrame);
  }

  // 다른 탭/시안을 보는 동안은 영상 정지
  const phone = body.closest('.mphone');
  const sync = () => {
    const on = document.body.dataset.tab === 'main' && phone.classList.contains('show');
    for (const v of phone.querySelectorAll('video')) on ? v.play().catch(() => {}) : v.pause();
  };
  new MutationObserver(sync).observe(phone, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['data-tab'] });
  sync();
})();

/* ── 습관 개선 리스트: 스크롤해서 보일 때 들어오는 모션 ──
   - 행에 .pre(숨김) → 화면에 들어오면 .pre 제거 (CSS transition)
   - 등장 애니메이션 다시 보기(.play 재시작) / 다른 탭에서 돌아올 때 다시 숨겼다가 재생 */
(() => {
  'use strict';
  const scr = document.querySelector('.mscreen[data-v="A"]');
  const sc = scr && scr.querySelector('.m-scroll.vA');
  if (!sc) return;
  const rows = [...sc.querySelectorAll('.a-row')];
  const timers = new Set();
  const io = new IntersectionObserver((ents) => {
    const vis = ents.filter((e) => e.isIntersecting).map((e) => e.target)
      .sort((a, b) => rows.indexOf(a) - rows.indexOf(b));
    vis.forEach((r, i) => {
      io.unobserve(r);
      // 첫 화면에서는 위쪽 등장 모션 뒤에, 스크롤 중에는 바로 (여러 개면 차례로)
      const base = scr.dataset.revealFirst === '1' ? 900 : 0;
      const t = setTimeout(() => { r.classList.remove('pre'); timers.delete(t); }, base + i * 110);
      timers.add(t);
    });
    scr.dataset.revealFirst = '0';
  }, { root: sc, rootMargin: '0px 0px -4% 0px', threshold: 0.12 });

  function reset() {
    timers.forEach(clearTimeout); timers.clear();
    io.disconnect();
    rows.forEach((r) => r.classList.add('pre'));
  }
  function start() {
    reset();
    scr.dataset.revealFirst = '1';
    rows.forEach((r) => io.observe(r));
  }
  reset();
  if (scr.classList.contains('play')) start();
  // playIn()은 play를 뺐다가 바로 다시 붙임 → 기록된 이전 값으로 "새로 붙었는지" 판단
  const hasPlay = (c) => /(^|\s)play(\s|$)/.test(c || '');
  new MutationObserver((recs) => {
    const now = scr.classList.contains('play');
    if (now && recs.some((r) => !hasPlay(r.oldValue))) start();
    else if (!now) reset();
  }).observe(scr, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  window.__revealA = { show: () => { reset(); io.disconnect(); rows.forEach((r) => r.classList.remove('pre')); } };
})();
