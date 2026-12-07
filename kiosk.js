/* 관객 체험용: 화면 크기 맞춤 · 1분 동안 터치가 없으면 처음 화면으로 · 촬영 안내에서 뒤로 = 홈 */
(() => {
  // 홈 화면 앱(아이폰)은 innerHeight 가 상태바 높이만큼 작게 나옴(844 → 797) → 실제 화면 크기를 기준으로
  const fitK = () => {
    const full = navigator.standalone && innerHeight >= innerWidth;
    const w = full ? Math.max(innerWidth, window.screen.width) : innerWidth, h = full ? Math.max(innerHeight, window.screen.height) : innerHeight;
    const st = document.documentElement.style;
    st.setProperty('--k', Math.min(w / 390, h / 844).toFixed(4));
    st.setProperty('--kh', `${h}px`);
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
