/* 관객 체험용: 화면 크기 맞춤 · 1분 동안 터치가 없으면 처음 화면으로 · 촬영 안내에서 뒤로 = 홈 */
(() => {
  // 아이폰 홈 화면 앱: 화면 전체(상태바 뒤까지)를 씀. 아이폰이 창 높이를 상태바만큼 작게(797) 알려주는 경우가 있어
  // 맨 위(상태바 뒤)부터 그리되, 아래는 창 높이까지만 보임
  const fitK = () => {
    const scr = window.screen, sw = Math.min(scr.width, scr.height), sh = Math.max(scr.width, scr.height); // app.js 의 screen 변수와 겹치지 않게
    const phone = !!navigator.standalone && Math.abs(sw - innerWidth) < 4 && sh / sw > 1.9;
    const w = innerWidth / 390, k = phone ? w : Math.min(w, innerHeight / 844);
    const st = document.documentElement.style;
    st.setProperty('--k', k.toFixed(4));
    // 아이폰이 실제로 그리는 곳은 창 높이(797)까지 → 디자인 높이를 창에 맞추되, 아래 홈 표시줄 여백(34)은 창 밖으로 조금(14) 내보내 탭바가 바닥에 붙게
    st.setProperty('--h', `${phone ? Math.round(innerHeight / k) + 14 : 844}px`);
    st.setProperty('--sh', phone ? `${innerHeight}px` : '100%');
    st.setProperty('--up', '0px');
    document.body.classList.remove('under');
    document.body.classList.toggle('phone', phone);
  };
  setTimeout(fitK, 300); setTimeout(fitK, 1200);
  addEventListener('resize', fitK);
  fitK();

  // 시작 화면은 항상 홈
  const home = () => document.querySelector('#tabs .tab[data-tab="main"]').click();

  const IDLE = (parseFloat(new URLSearchParams(location.search).get('idle')) || 60) * 1000;
  let timer = 0;
  // 처음 화면으로: 어둡게 덮은 뒤 새로고침하고, 새 화면은 어둠에서 서서히 나타남
  const veil = document.createElement('div');
  veil.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#101010;pointer-events:none;opacity:0;transition:opacity .5s ease';
  document.body.appendChild(veil);
  try {
    if (sessionStorage.getItem('fittyReset')) {
      sessionStorage.removeItem('fittyReset');
      veil.style.transition = 'none'; veil.style.opacity = 1;
      setTimeout(() => { veil.style.transition = 'opacity .6s ease'; veil.style.opacity = 0; }, 700);
    }
  } catch (_) {}
  const reset = () => {
    veil.style.opacity = 1;
    setTimeout(() => {
      try { sessionStorage.setItem('fittyReset', '1'); } catch (_) {}
      history.replaceState(null, '', location.pathname + location.search);
      location.reload();
    }, 550);
  };
  const touched = () => { clearTimeout(timer); timer = setTimeout(reset, IDLE); }; // 한 번도 안 만졌으면 새로고침하지 않음
  ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'wheel', 'keydown'].forEach((t) => addEventListener(t, touched, { capture: true, passive: true }));
  document.addEventListener('scroll', () => { if (timer) touched(); }, { capture: true, passive: true });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#btnBack') || typeof S === 'undefined' || !S || S.phase !== 'guide') return;
    e.stopPropagation();
    home();
  }, true);

  // 아이폰처럼: 오른쪽으로 밀면 이전 화면 (지금 보이는 화면의 뒤로 버튼을 누름)
  // 왼쪽 가장자리(64) 어디서든, 그 밖에서는 가로로 미는 것이 없는 곳에서
  const BACK = '#btnBack, .nav-back, [data-wback], [data-lback], [data-act="back"], [data-act="run-exit"]';
  const goBack = () => {
    const btn = [...document.querySelectorAll('.view.active ' + BACK.split(', ').join(', .view.active '))].reverse().find((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width) return false;
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !!top && (top === el || el.contains(top));
    });
    if (btn) btn.click();
    else if (document.body.dataset.tab === 'capture' && typeof S !== 'undefined' && S && S.phase === 'guide') home(); // 촬영 안내에서는 홈으로
    return !!btn;
  };
  const sideways = (el) => {
    if (el.closest('.ld-model, .v-strip, .v-timeline, input[type="range"]')) return true;
    for (; el && el !== document.body; el = el.parentElement) {
      if (el.scrollWidth > el.clientWidth + 8 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
    }
    return false;
  };
  // 루틴 카드 넘기기 (카드와 그 아래 운동 목록 어디를 밀어도): 아이폰의 가로 스크롤에 맡기지 않고 손가락을 직접 따라감
  let drag = null;
  const carAt = (t) => {
    const car = document.querySelector('#viewWorkout.active .w-car');
    const sc = car && car.closest('.screen');
    if (!car || sc.matches('.w-introing, .w-running')) return null;
    const r = car.getBoundingClientRect(), card = car.querySelector('.w-card');
    const c = card && card.getBoundingClientRect();
    const under = document.elementFromPoint(t.clientX, t.clientY);
    return c && t.clientY >= c.top && t.clientX >= r.left && t.clientX <= r.right && !(under && under.closest('.tabbar')) ? car : null;
  };
  // 밀기 방향: 10px 넘게 움직인 뒤에 정하고, 확실히 가로일 때만 'x' (조금이라도 애매하면 세로 스크롤에 양보)
  const axis = (dx, dy) => Math.hypot(dx, dy) < 10 ? '' : Math.abs(dx) > Math.abs(dy) * 1.6 ? 'x' : 'y';
  // 손가락은 화면 주사율에 맞춰 한 번씩만 반영하고, 놓으면 밀던 속도를 이어받아 부드럽게 멈춤
  let anim = 0, frame = 0;
  const busy = (car, on) => car.closest('.screen').classList.toggle('dragging', on);
  addEventListener('touchstart', (e) => {
    const t = e.touches[0], car = e.touches.length === 1 ? carAt(t) : null;
    if (!car || car.querySelectorAll('.w-card').length < 2) { drag = null; return; }
    cancelAnimationFrame(anim); // 움직이는 중에 다시 잡으면 그 자리부터
    drag = { car, x: t.clientX, y: t.clientY, left: car.scrollLeft, to: car.scrollLeft, on: false, v: 0, lx: t.clientX, lt: e.timeStamp };
  }, { capture: true, passive: true });
  addEventListener('touchmove', (e) => {
    if (!drag) return;
    const t = e.touches[0], dx = t.clientX - drag.x, dy = t.clientY - drag.y;
    if (!drag.on) {
      const a = axis(dx, dy);
      if (a === 'y') { drag = null; return; } // 세로 스크롤
      if (!a) return;
      drag.on = true;
      drag.x = t.clientX; // 인식에 쓴 만큼 튀지 않게
      busy(drag.car, true);
    }
    if (e.cancelable) e.preventDefault();
    const dt = Math.max(1, e.timeStamp - drag.lt);
    drag.v = drag.v * .4 + ((t.clientX - drag.lx) / dt) * .6; // px/ms
    drag.lx = t.clientX; drag.lt = e.timeStamp;
    const max = drag.car.scrollWidth - drag.car.clientWidth;
    drag.to = Math.max(0, Math.min(max, drag.left - (t.clientX - drag.x)));
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; if (drag) drag.car.scrollLeft = drag.to; });
  }, { capture: true, passive: false });
  const drop = () => {
    const d = drag;
    drag = null;
    if (!d || !d.on) { if (d) d.car.scrollLeft = d.car.scrollLeft; return; }
    cancelAnimationFrame(frame); frame = 0;
    const cards = d.car.querySelectorAll('.w-card'), w = cards[1].offsetLeft - cards[0].offsetLeft;
    const start = Math.round(d.left / w), moved = d.to - d.left;
    let i = Math.round(d.to / w);
    if (Math.abs(d.v) > .25) i = start + (d.v < 0 ? 1 : -1);       // 휙 넘기기
    else if (Math.abs(moved) > w * .2) i = start + Math.sign(moved); // 천천히 20% 이상
    i = Math.max(0, Math.min(cards.length - 1, i));
    const from = d.to, goal = Math.min(i * w, d.car.scrollWidth - d.car.clientWidth), dist = goal - from;
    const ms = Math.max(280, Math.min(520, Math.abs(dist) / Math.max(.6, Math.abs(d.v)) * 2));
    const t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, Math.max(0, (now - t0) / ms));
      d.car.scrollLeft = from + dist * (1 - Math.pow(1 - k, 3));
      if (k < 1) anim = requestAnimationFrame(step); else busy(d.car, false);
    };
    anim = requestAnimationFrame(step);
  };
  addEventListener('touchend', drop, { capture: true, passive: true });
  addEventListener('touchcancel', drop, { capture: true, passive: true });

  let from = null, side = false;
  addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    from = e.touches.length === 1 && !carAt(t) && (t.clientX < 64 || !sideways(e.target)) ? [t.clientX, t.clientY] : null;
    side = false;
  }, { capture: true, passive: true });
  // 손을 떼기 전에 바로 반응 (아이폰이 스크롤로 가져가며 터치를 취소해도 놓치지 않게)
  addEventListener('touchmove', (e) => {
    if (!from) return;
    const dx = e.touches[0].clientX - from[0], dy = e.touches[0].clientY - from[1];
    if (!side) {
      const a = axis(dx, dy);
      if (!a) return;
      if (a === 'y' || dx < 0) { from = null; return; } // 세로 스크롤은 끝까지 건드리지 않음
      side = true;
    }
    if (e.cancelable) e.preventDefault();
    if (dx > 60) { from = null; goBack(); }
  }, { capture: true, passive: false });
  addEventListener('touchend', () => { from = null; }, { capture: true, passive: true });

  // 위아래 스크롤: 아이폰의 기본 스크롤이 이 화면 구성에서 동작하지 않아, 손가락을 직접 따라가고 놓으면 관성으로 흐름
  const canY = (el) => el.scrollHeight > el.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(el).overflowY);
  const scrollerAt = (x, y) => {
    // 손가락 아래에 겹쳐 있는 것들(탭바·버튼 뒤 포함)에서, 보이는 화면의 스크롤 영역을 찾음
    for (const hit of document.elementsFromPoint(x, y)) {
      for (let el = hit; el && el !== document.body; el = el.parentElement) {
        if (el.closest('.view.active') && canY(el)) return el;
      }
    }
    return null;
  };
  let sc = null, fling = 0, noClick = 0;
  addEventListener('touchstart', (e) => {
    if (fling) { cancelAnimationFrame(fling); fling = 0; noClick = performance.now() + 400; } // 흐르는 중에 대면 멈추기만
    const t = e.touches[0], el = e.touches.length === 1 ? scrollerAt(t.clientX, t.clientY) : null;
    sc = el && { el, x: t.clientX, y: t.clientY, ly: t.clientY, lt: e.timeStamp, pos: el.scrollTop, v: 0, on: false };
  }, { capture: true, passive: true });
  addEventListener('touchmove', (e) => {
    if (!sc) return;
    const t = e.touches[0], dx = t.clientX - sc.x, dy = t.clientY - sc.y;
    if (!sc.on) {
      const a = axis(dx, dy);
      if (a === 'x') { sc = null; return; }
      if (Math.abs(dy) >= Math.abs(dx) && e.cancelable) e.preventDefault();
      if (!a) return;
      sc.on = true; sc.ly = t.clientY; sc.lt = e.timeStamp; sc.pos = sc.el.scrollTop;
      sc.el.style.scrollBehavior = 'auto';
      return;
    }
    if (e.cancelable) e.preventDefault();
    const k = parseFloat(document.documentElement.style.getPropertyValue('--k')) || 1;
    const d = (sc.ly - t.clientY) / k, dt = Math.max(1, e.timeStamp - sc.lt);
    sc.v = sc.v * .3 + (d / dt) * .7; // px/ms
    sc.ly = t.clientY; sc.lt = e.timeStamp;
    sc.pos = Math.max(0, Math.min(sc.el.scrollHeight - sc.el.clientHeight, sc.pos + d));
    sc.el.scrollTop = sc.pos;
  }, { capture: true, passive: false });
  const release = (e) => {
    const d = sc;
    sc = null;
    if (!d || !d.on) return;
    noClick = performance.now() + 100; // 스크롤하다 뗀 것은 누름이 아님
    let v = e.timeStamp - d.lt > 80 ? 0 : Math.max(-4, Math.min(4, d.v)), pos = d.pos, last = performance.now();
    const step = (now) => {
      const dt = Math.min(48, Math.max(0, now - last));
      last = now;
      v *= Math.pow(.998, dt);
      const max = d.el.scrollHeight - d.el.clientHeight;
      pos = Math.max(0, Math.min(max, pos + v * dt));
      d.el.scrollTop = pos;
      fling = Math.abs(v) > .02 && pos > 0 && pos < max ? requestAnimationFrame(step) : 0;
    };
    if (Math.abs(v) > .05) fling = requestAnimationFrame(step);
  };
  addEventListener('touchend', release, { capture: true, passive: true });
  addEventListener('touchcancel', release, { capture: true, passive: true });
  addEventListener('click', (e) => {
    if (e.isTrusted && performance.now() < noClick) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault()); // 두 손가락 확대 막기
  document.addEventListener('dragstart', (e) => e.preventDefault());

  const resume = () => {
    if (document.visibilityState !== 'visible') return;
    if (document.body.dataset.tab === 'capture' && typeof syncPlay === 'function') syncPlay();
    for (const v of document.querySelectorAll('video[autoplay]')) {
      if (v.paused && v.offsetParent) v.play().catch(() => {});
    }
  };
  document.addEventListener('visibilitychange', resume);
  window.addEventListener('pageshow', resume);
  document.addEventListener('touchend', resume, { passive: true });
  document.addEventListener('click', resume);
})();
