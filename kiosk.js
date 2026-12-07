/* 관객 체험용: 화면 크기 맞춤 · 1분 동안 터치가 없으면 처음 화면으로 · 촬영 안내에서 뒤로 = 홈 */
(() => {
  // 아이폰 홈 화면 앱: 상태바(노치) 뒤까지 화면을 채움(black-translucent). 디자인 390×844 가 1:1 로 맞음.
  // · 창이 844보다 짧게 잡히면 아래가 잘리지 않게 디자인 높이를 줄임 (--h)
  // · 예전에 추가한 아이콘(상태바 아래에서 시작, 위쪽 안전영역 0)은 전처럼 47 위로 올림
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:env(safe-area-inset-top);visibility:hidden';
  document.body.appendChild(probe);
  const fitK = () => {
    const w = innerWidth / 390, ratio = innerHeight / w;
    const phone = !!navigator.standalone && ratio > 760 && ratio < 870;
    const under = phone && ratio < 835 && probe.offsetHeight < 20;
    const k = phone ? w : Math.min(w, innerHeight / 844);
    const st = document.documentElement.style;
    st.setProperty('--k', k.toFixed(4));
    st.setProperty('--h', `${phone && !under ? Math.round(Math.min(844, ratio)) : 844}px`);
    st.setProperty('--up', under ? `${Math.round(844 * k - innerHeight)}px` : '0px');
    document.body.classList.toggle('under', under);
    document.body.classList.toggle('phone', phone && !under);
  };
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
