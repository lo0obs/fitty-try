// 자동 생성 (tools/build_kiosk.py)
const CACHE = 'fitty-3e8deeaaf8';
const FILES = ["app.js", "assets/fig/deadlift-sprite.webp", "assets/fig/deadlift.track.json", "assets/fig/facepull-sprite.webp", "assets/fig/facepull.track.json", "assets/fig/lateral-sprite.webp", "assets/fig/lateral.track.json", "assets/fig/press-sprite.webp", "assets/fig/press.track.json", "assets/fig/row-sprite.webp", "assets/fig/row.track.json", "assets/fig/squat-sprite.webp", "assets/fig/squat.track.json", "assets/fonts/Oswald-VariableFont_wght.ttf", "assets/fonts/PretendardVariable.ttf", "assets/fx/body-edge-v.png", "assets/fx/body-edge.png", "assets/fx/body-mask-v.png", "assets/fx/body-mask.png", "assets/fx/outline-rec.mp4", "assets/fx/outline-stand.mp4", "assets/habit/chest.jpg", "assets/habit/deadlift-cut.webp", "assets/habit/knee.jpg", "assets/habit/shoulder.jpg", "assets/habit/waist.jpg", "assets/icon/arrow-a.svg", "assets/icon/arrow-b.svg", "assets/icon/arrow-c.svg", "assets/icon/arrow-d.svg", "assets/icon/back.svg", "assets/icon/check-done.svg", "assets/icon/check.svg", "assets/icon/divider.svg", "assets/icon/joint.svg", "assets/icon/plus.svg", "assets/icon/record.svg", "assets/icon/ring-progress.svg", "assets/icon/ring-track.svg", "assets/icon/spinner.svg", "assets/icon/status.svg", "assets/icon/wave.svg", "assets/icons/ring-sticker.svg", "assets/img/birddog.jpg", "assets/img/boxsquat.jpg", "assets/img/bulgarian.jpg", "assets/img/cap-facepull.jpg", "assets/img/cap-lateral.jpg", "assets/img/cap-press.jpg", "assets/img/deadbug.jpg", "assets/img/deadlift.jpg", "assets/img/facepull.jpg", "assets/img/hipthrust.jpg", "assets/img/lateral.jpg", "assets/img/legpress.jpg", "assets/img/lunge.jpg", "assets/img/press.jpg", "assets/img/squat.jpg", "assets/img/stand.jpg", "assets/img/stepup.jpg", "assets/img/wallsit.jpg", "assets/lesson/pose-facepull.webp", "assets/lesson/pose-lateral.webp", "assets/lesson/pose-press.webp", "assets/main/dumbbell.jpg", "assets/main/dumbbell2.jpg", "assets/main/gym.jpg", "assets/main/kb.jpg", "assets/main/logo.svg", "assets/main/pair.jpg", "assets/main/row.jpg", "assets/main/silhouette.svg", "assets/pose/cap-rec.json", "assets/pose/cap-stand.json", "assets/video/body-turn-poster.png", "assets/video/body-turn-sprite.webp", "assets/video/body-turn.mov", "assets/video/body-turn.track.json", "assets/video/body-turn.webm", "assets/video/cap-rec.mp4", "assets/video/cap-stand.mp4", "assets/video/ex-deadlift.mp4", "assets/video/ex-squat.mp4", "assets/video/sticker-poster.jpg", "assets/video/sticker.mp4", "assets/watch/cam.png", "assets/watch/plus.svg", "assets/watch/ring-arc.svg", "assets/watch/ring-track.svg", "assets/watch/ticks.svg", "assets/workout/cam-bg.jpg", "assets/workout/fin-dumbbell.png", "assets/workout/fitty-mark.svg", "assets/workout/fitty-symbol.svg", "assets/workout/halo.svg", "assets/workout/hero-back.jpg", "assets/workout/hero-full.jpg", "assets/workout/hero-glute.jpg", "assets/workout/hero-knee.jpg", "assets/workout/hero-legbase.jpg", "assets/workout/hero-shoulder.jpg", "assets/workout/hero-waist.jpg", "assets/workout/ic-done.svg", "assets/workout/ic-prev.svg", "assets/workout/ic-watch.svg", "assets/workout/joint-hot.svg", "assets/workout/joint.svg", "assets/workout/stem.svg", "assets/workout/watch-done.svg", "capture-watch.css", "capture-watch.js", "ex-clips.js", "home.css", "home.js", "icon-180.png", "index.html", "kiosk.css", "kiosk.js", "lesson.css", "lesson.js", "main.css", "main.js", "manifest.webmanifest", "styles.css", "workout.css", "workout.js"];
// 하나씩 저장 → 도중에 끊겨도 받은 파일은 남고, 다시 설치할 때 이어받음. 전부 받아야 설치 완료
async function save() {
  const c = await caches.open(CACHE);
  for (const f of FILES) {
    if (await c.match(f)) continue;
    for (let tryN = 0; ; tryN++) {
      try {
        const r = await fetch(f, { cache: 'reload' });
        if (!r.ok) throw new Error(r.status);
        await c.put(f, r);
        break;
      } catch (e) {
        if (tryN >= 4) throw e;
        await new Promise((ok) => setTimeout(ok, 1500 * (tryN + 1)));
      }
    }
  }
}
self.addEventListener('install', (e) => e.waitUntil(save().then(() => self.skipWaiting())));
// 새 버전을 다 받은 뒤에야 이전 저장본을 지움
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const nav = e.request.mode === 'navigate';
    const hit = await c.match(nav ? 'index.html' : e.request, { ignoreSearch: true });
    if (!hit) return (await caches.match(e.request, { ignoreSearch: true })) || fetch(e.request);
    const range = e.request.headers.get('range'); // 아이폰 영상 재생은 일부 구간만 요청함
    if (!range) return hit;
    const buf = await hit.arrayBuffer();
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    const start = m[1] ? +m[1] : Math.max(0, buf.byteLength - +m[2]);
    const end = m[1] && m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
    return new Response(buf.slice(start, end + 1), { status: 206, headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'video/mp4', 'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
      'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
  })());
});
