/* 관객 체험용: 화면 크기 맞춤 · 1분 동안 터치가 없으면 처음 화면으로 · 촬영 안내에서 뒤로 = 홈 */
(() => {
  // 아이폰 홈 화면 앱: 앱 창이 상태바 아래(844 - 47)에서 시작해 화면 끝까지.
  // 디자인(390×844)의 맨 위 47은 가짜 상태바 자리라 그만큼 위로 올리면 1:1 로 꼭 맞음
  const fitK = () => {
    const w = innerWidth / 390, under = !!navigator.standalone && innerHeight / w > 760 && innerHeight / w < 835;
    const k = under ? w : Math.min(w, innerHeight / 844);
    const st = document.documentElement.style;
    st.setProperty('--k', k.toFixed(4));
    st.setProperty('--up', under ? `${Math.round(844 * k - innerHeight)}px` : '0px');
    document.body.classList.toggle('under', under);
  };
  addEventListener('resize', fitK);
  fitK();

  // 시작 화면은 항상 홈
  const home = () => document.querySelector('#tabs .tab[data-tab="main"]').click();

  const IDLE = (parseFloat(new URLSearchParams(location.search).get('idle')) || 60) * 1000;
  let timer = 0;
  const reset = () => { history.replaceState(null, '', location.pathname + location.search); location.reload(); };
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
  addEventListener('touchstart', (e) => {
    const t = e.touches[0], car = e.touches.length === 1 ? carAt(t) : null;
    drag = car && car.querySelectorAll('.w-card').length > 1 ? { car, x: t.clientX, y: t.clientY, left: car.scrollLeft, on: false, dx: 0 } : null;
  }, { capture: true, passive: true });
  addEventListener('touchmove', (e) => {
    if (!drag) return;
    const dx = e.touches[0].clientX - drag.x, dy = e.touches[0].clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // 세로 스크롤
      if (Math.abs(dx) < 8) return;
      drag.on = true;
      drag.car.style.scrollSnapType = 'none';
    }
    if (e.cancelable) e.preventDefault();
    drag.dx = dx;
    drag.car.scrollLeft = drag.left - dx / (parseFloat(document.documentElement.style.getPropertyValue('--k')) || 1);
  }, { capture: true, passive: false });
  const drop = () => {
    const d = drag;
    drag = null;
    if (!d || !d.on) return;
    const cards = d.car.querySelectorAll('.w-card'), w = cards[1].offsetLeft - cards[0].offsetLeft;
    let i = Math.round(d.left / w);
    if (Math.abs(d.dx) > 40) i += d.dx < 0 ? 1 : -1;
    i = Math.max(0, Math.min(cards.length - 1, i));
    d.car.scrollTo({ left: i * w, behavior: 'smooth' });
    setTimeout(() => { d.car.style.scrollSnapType = ''; }, 500);
  };
  addEventListener('touchend', drop, { capture: true, passive: true });
  addEventListener('touchcancel', drop, { capture: true, passive: true });

  let from = null;
  addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    from = e.touches.length === 1 && !carAt(t) && (t.clientX < 64 || !sideways(e.target)) ? [t.clientX, t.clientY] : null;
  }, { capture: true, passive: true });
  // 손을 떼기 전에 바로 반응 (아이폰이 스크롤로 가져가며 터치를 취소해도 놓치지 않게)
  addEventListener('touchmove', (e) => {
    if (!from) return;
    const dx = e.touches[0].clientX - from[0], dy = Math.abs(e.touches[0].clientY - from[1]);
    if (dy > 24 && dy > dx) { from = null; return; } // 세로 스크롤
    if (dx > 8 && e.cancelable) e.preventDefault();
    if (dx > 60 && dy < dx * .8) { from = null; goBack(); }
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
