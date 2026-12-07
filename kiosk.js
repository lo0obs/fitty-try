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

  // 아이폰처럼: 왼쪽 가장자리에서 오른쪽으로 밀면 이전 화면 (지금 보이는 화면의 뒤로 버튼을 누름)
  const BACK = '#btnBack, .nav-back, [data-wback], [data-lback], [data-act="back"], [data-act="run-exit"]';
  const goBack = () => {
    const btn = [...document.querySelectorAll('.view.active ' + BACK.split(', ').join(', .view.active '))].reverse().find((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width) return false;
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return !!top && (top === el || el.contains(top));
    });
    if (btn) btn.click();
    return !!btn;
  };
  let from = null;
  addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    from = e.touches.length === 1 && t.clientX < 32 ? [t.clientX, t.clientY] : null;
  }, { capture: true, passive: true });
  addEventListener('touchmove', (e) => { // 가장자리에서 시작한 가로 밀기는 화면 스크롤로 넘기지 않음
    if (from && Math.abs(e.touches[0].clientX - from[0]) > Math.abs(e.touches[0].clientY - from[1]) && e.cancelable) e.preventDefault();
  }, { capture: true, passive: false });
  addEventListener('touchend', (e) => {
    if (!from) return;
    const t = e.changedTouches[0], dx = t.clientX - from[0], dy = t.clientY - from[1];
    from = null;
    if (dx > 70 && Math.abs(dy) < dx * .7 && goBack() && e.cancelable) e.preventDefault();
  }, { capture: true, passive: false });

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
