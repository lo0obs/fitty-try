/* 촬영 보조 워치 (Figma 741:6615) — 촬영 탭 휴대폰 오른쪽.
   휴대폰 촬영 상태(S.phase)를 따라 4가지 화면으로 바뀜:
   촬영 준비 → 인식 중 → 촬영 시작(520:4150) · 촬영 중(520:4156) · 중지 → 이어서 기록(520:4141) · 수업 기록 중 %(520:4175) · 촬영 완료
   워치 버튼은 휴대폰의 같은 버튼을 누른 것과 똑같이 동작
   카메라 화면은 휴대폰에서 재생 중인 촬영 영상(#media video.on)을 매 프레임 그대로 옮겨 그림 */
(() => {
  const dev = document.getElementById('device');
  if (!dev) return;
  const fmt = (sec) => { sec = Math.floor(sec); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
  const R = 75.6, C = 2 * Math.PI * R;

  const el = document.createElement('div');
  el.className = 'c-watch';
  el.innerHTML = `
    <div class="ww-band t"><i class="ww-tip"></i></div>
    <div class="ww-band b"><i class="ww-holes"></i></div>
    <div class="ww-body"><div class="ww-crown"></div>
      <div class="ww-scr">
        <section class="cw-st cw-start" data-st="start">
          <div class="cw-cam"><canvas></canvas></div>
          <i class="cw-shade"></i>
          <span class="cw-clock">9:41</span>
          <span class="cw-ok"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5L9.5 17L19 7.5" stroke="#9AA0F8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>인식 완료</span>
          <button class="cw-btn cw-rdy" data-cw="cta">촬영 시작</button>
        </section>
        <section class="cw-st cw-prep" data-st="prep">
          <div class="cw-cam"><canvas></canvas></div>
          <i class="cw-shade cw-shade--full"></i>
          <span class="cw-clock">9:41</span>
          <div class="cw-mid"><span class="cw-phone"><i></i></span><b>촬영 준비</b><small>휴대폰을 세워 거치해주세요</small></div>
        </section>
        <section class="cw-st cw-scan" data-st="scan">
          <div class="cw-cam"><canvas></canvas></div>
          <i class="cw-shade cw-shade--full"></i>
          <span class="cw-clock">9:41</span>
          <div class="cw-mid"><span class="cw-spin"></span><b>인식 중</b><small>전신이 화면에 보이게 서주세요</small></div>
        </section>
        <section class="cw-st cw-rec" data-st="rec">
          <div class="cw-cam"><canvas></canvas></div>
          <i class="cw-shade"></i>
          <span class="cw-clock">9:41</span>
          <div class="cw-range"><span class="a">0:00</span><img src="assets/watch/ticks.svg" width="13" height="6" alt=""><span class="b">0:00</span></div>
          <div class="cw-ctl">
            <button class="cw-stop" data-cw="cta"><i></i>중지</button>
            <button class="cw-plus" data-cw="plus" aria-label="다음 운동"><img src="assets/watch/plus.svg" width="24" height="24" alt=""></button>
          </div>
        </section>
        <section class="cw-st cw-paused" data-st="paused">
          <div class="cw-cam"><canvas></canvas></div>
          <i class="cw-shade"></i>
          <div class="cw-info"><p class="t">오전 11:00~오후 12:30</p><p class="n">이채영</p></div>
          <button class="cw-btn" data-cw="cta">이어서 기록</button>
        </section>
        <section class="cw-st cw-save" data-st="saving">
          <i class="cw-shade"></i>
          <svg class="cw-ring" width="159.6" height="159.6" viewBox="0 0 159.6 159.6" fill="none" aria-hidden="true">
            <defs><linearGradient id="cwArc" x1="135.975" y1="-24.675" x2="34.65" y2="180.075" gradientUnits="userSpaceOnUse"><stop stop-color="#7271A3"/><stop offset="0.283654" stop-color="#3C3987"/><stop offset="1" stop-color="#8480F8"/></linearGradient></defs>
            <circle cx="79.8" cy="79.8" r="75.6" stroke-width="8.4" stroke="#222631"/>
            <circle class="cw-arc" cx="79.8" cy="79.8" r="75.6" stroke-width="8.4" stroke-linecap="round" stroke="url(#cwArc)" stroke-dasharray="0 ${C}" stroke-dashoffset="${C / 4}"/>
          </svg>
          <p class="cw-pct"><span class="v">0</span><small>%</small></p>
          <p class="cw-lbl">수업 기록 중</p>
        </section>
        <section class="cw-st cw-done" data-st="done">
          <i class="cw-glow"></i>
          <p class="cw-title">18회차 수업<br>기록을 마쳤어요</p>
          <button class="cw-btn" data-cw="ok">확인</button>
        </section>
      </div>
    </div>
    <p class="ww-cap">워치 화면 · 촬영 보조</p>`;
  dev.appendChild(el);

  const q = (s) => el.querySelector(s);
  const arc = q('.cw-arc'), pct = q('.cw-pct .v'), lbl = q('.cw-lbl'), ra = q('.cw-range .a'), rb = q('.cw-range .b');
  let shown = '', shownPh = '', last = '';

  // 휴대폰이 안내·준비 중이면 '촬영 준비', 인식 중이면 '인식 중', 인식이 끝나면 '촬영 시작'
  const stOf = (p) => (p === 'rec' ? 'rec' : p === 'paused' ? 'paused' : p === 'saving' ? 'saving' : p === 'scan' ? 'scan' : (p === 'guide' || p === 'prep') ? 'prep' : 'start');
  // 휴대폰 촬영 영상 → 워치 카메라 화면 (휴대폰과 같은 가로 폭, 머리~허벅지가 보이게)
  const ZOOM = 1, TOP = 0.12;
  function drawCam() {
    const v = document.querySelector('#media video.on');
    const cv = el.querySelector('.cw-st.on .cw-cam canvas');
    if (!v || !cv || v.readyState < 2) return;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const k = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * k)) { cv.width = Math.round(w * k); cv.height = Math.round(h * k); }
    const sw = v.videoWidth / ZOOM, sh = sw * h / w;
    const sx = (v.videoWidth - sw) / 2, sy = Math.min(v.videoHeight - sh, v.videoHeight * TOP);
    cv.getContext('2d').drawImage(v, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  }
  function tick() {
    drawCam();
    if (typeof S !== 'undefined' && S) {
      // 휴대폰이 성공 체크 화면으로 넘어가는 순간 워치도 같이
      const st = dev.querySelector('.screen.success') ? 'done' : stOf(S.phase);
      if (st !== shown) {
        el.querySelectorAll('.cw-st').forEach((s) => s.classList.toggle('on', s.dataset.st === st));
        el.dataset.st = shown = st;
      }
      if (S.phase !== shownPh) el.dataset.ph = shownPh = S.phase;
      const clip = S.clips[S.clips.length - 1];
      const p = Math.max(0, Math.min(1, S.progress || 0));
      const key = `${st}|${clip ? clip.start + '-' + Math.floor(clip.end) : ''}|${p.toFixed(3)}|${S.done}`;
      if (key !== last) {
        last = key;
        if (clip) { ra.textContent = fmt(clip.start); rb.textContent = fmt(clip.end); }
        // 패턴 한 주기 = 원 둘레(C) 로 맞춰야 12시 시작(offset C/4)에서 100%일 때 끝까지 채워짐
        arc.setAttribute('stroke-dasharray', `${(p * C).toFixed(2)} ${Math.max(0.01, (1 - p) * C).toFixed(2)}`);
        arc.style.opacity = p > 0.002 ? 1 : 0;
        pct.textContent = Math.round(p * 100);
        lbl.textContent = S.done ? '수업 기록 완료' : '수업 기록 중';
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // 워치 버튼 = 휴대폰의 같은 버튼
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cw]');
    if (!b) return;
    if (b.dataset.cw === 'plus') document.getElementById('plus')?.click();
    else if (b.dataset.cw === 'ok') document.getElementById('succOk')?.click();
    else if (S.phase === 'ready' || S.phase === 'rec' || S.phase === 'paused') document.getElementById('cta')?.click();
  });
})();
