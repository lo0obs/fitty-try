/* ==========================================================
   Fitty — [운동] 탭 (Figma 729:5717 수정안 + 727:3209 / 727:3256 / 727:3343)
   - 상단 부위별 탭(하체 선택) → 부위별 운동 추천: 루틴 캐러셀(대표 이미지 + 제목)
   - 캐러셀을 넘기면 아래 운동 리스트도 같이 넘어감 (몸 부위 · 피드백 · 한 줄 설명)
   - 캐러셀 우측 하단 ▶ 루틴 시작 → 첫 운동 소개 + 촬영 세팅 안내 → [촬영하며 / 촬영 없이]
   - 진행 화면: 워치 움직임으로 자동 카운트 (옆에 워치 화면도 같이 표시)
   ========================================================== */
(() => {
  'use strict';
  const stage = document.querySelector('#workoutStage');
  const screen = stage && stage.querySelector('.wscreen');
  if (!screen) return;
  const $ = (s, r = screen) => r.querySelector(s);
  const $$ = (s, r = screen) => [...r.querySelectorAll(s)];

  /* ───────── 사진 + 관절 좌표 (lesson.js 와 같은 원본) ───────── */
  const PH = {
    press:   { src: 'assets/img/press.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.447, 0.398], lShoulder: [0.525, 0.397], rShoulder: [0.362, 0.422], chest: [0.4363, 0.4632], waist: [0.4477, 0.5373], lElbow: [0.545, 0.27], rElbow: [0.2853, 0.4904], lWrist: [0.545, 0.2], rWrist: [0.3658, 0.5481], lHip: [0.5008, 0.5828], rHip: [0.4099, 0.5906], lKnee: [0.5312, 0.7349], rKnee: [0.3846, 0.7383] } },
    lateral: { src: 'assets/img/lateral.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.4889, 0.3754], lShoulder: [0.5653, 0.3765], rShoulder: [0.4125, 0.3743], chest: [0.4889, 0.4343], waist: [0.4889, 0.5169], lElbow: [0.6772, 0.383], rElbow: [0.2783, 0.3825], lWrist: [0.85, 0.3886], rWrist: [0.151, 0.3844], lHip: [0.537, 0.5726], rHip: [0.4407, 0.5712], lKnee: [0.5468, 0.7294], rKnee: [0.4253, 0.7284] } },
    stand:   { src: 'assets/img/stand.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.5081, 0.3226], lShoulder: [0.5996, 0.323], rShoulder: [0.4167, 0.3221], chest: [0.507, 0.3825], waist: [0.5053, 0.4663], lElbow: [0.6193, 0.4329], rElbow: [0.3939, 0.4349], lWrist: [0.6247, 0.5335], rWrist: [0.3827, 0.537], lHip: [0.5555, 0.5219], rHip: [0.4528, 0.5225], lKnee: [0.5756, 0.6947], rKnee: [0.4318, 0.6905] } },
    kb:      { src: 'assets/main/kb.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.357, 0.399], lShoulder: [0.3914, 0.4087], rShoulder: [0.275, 0.437], chest: [0.3398, 0.4551], waist: [0.342, 0.5247], lElbow: [0.4181, 0.4946], rElbow: [0.2997, 0.4687], lWrist: [0.4266, 0.5735], rWrist: [0.3247, 0.3867], lHip: [0.3818, 0.5735], rHip: [0.305, 0.5687], lKnee: [0.3834, 0.7047], rKnee: [0.2731, 0.7116] } },
    pair:    { src: 'assets/main/pair.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.373, 0.4048], lShoulder: [0.4325, 0.4147], rShoulder: [0.3135, 0.3948], chest: [0.3679, 0.453], waist: [0.3609, 0.5206], lElbow: [0.4903, 0.4817], rElbow: [0.282, 0.3197], lWrist: [0.4359, 0.53], rWrist: [0.2876, 0.2487], lHip: [0.3955, 0.5706], rHip: [0.3168, 0.5608], lKnee: [0.4108, 0.6958], rKnee: [0.2928, 0.6994] } },
    row:     { src: 'assets/main/row.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.4715, 0.4337], lShoulder: [0.5415, 0.4326], rShoulder: [0.4015, 0.4348], chest: [0.4603, 0.4863], waist: [0.425, 0.595], lElbow: [0.578, 0.5327], rElbow: [0.3728, 0.5342], lWrist: [0.4694, 0.5395], rWrist: [0.3719, 0.5381], lHip: [0.4839, 0.6133], rHip: [0.3846, 0.6048], lKnee: [0.408, 0.6348], rKnee: [0.2653, 0.6171] } },
    facepull:{ src: 'assets/img/facepull.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.4274, 0.3986], lShoulder: [0.4789, 0.397], rShoulder: [0.376, 0.4003], chest: [0.4336, 0.4555], waist: [0.4423, 0.5351], lElbow: [0.5778, 0.3675], rElbow: [0.2477, 0.3894], lWrist: [0.4393, 0.3853], rWrist: [0.3109, 0.3904], lHip: [0.4876, 0.5856], rHip: [0.4085, 0.5907], lKnee: [0.5394, 0.7158], rKnee: [0.3509, 0.7259] } },
    squat:   { src: 'assets/img/squat.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.528, 0.4048], lShoulder: [0.6084, 0.4066], rShoulder: [0.4476, 0.4031], chest: [0.5358, 0.4688], waist: [0.5467, 0.5584], lElbow: [0.6002, 0.5405], rElbow: [0.3803, 0.5507], lWrist: [0.5041, 0.4587], rWrist: [0.3912, 0.4589], lHip: [0.6101, 0.6123], rHip: [0.4979, 0.6238], lKnee: [0.6233, 0.6567], rKnee: [0.3105, 0.6417] } },
    deadlift:{ src: 'assets/img/deadlift.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.6037, 0.412], lShoulder: [0.6263, 0.4084], rShoulder: [0.5811, 0.4156], chest: [0.5341, 0.441], waist: [0.4367, 0.4816], rElbow: [0.5399, 0.5419], rWrist: [0.5342, 0.6463], lHip: [0.3722, 0.5117], rHip: [0.3714, 0.5058], lKnee: [0.4951, 0.6425], rKnee: [0.471, 0.6306] } },
    lunge:    { src: 'assets/img/lunge.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.4938, 0.3997], lShoulder: [0.5368, 0.4043], rShoulder: [0.4507, 0.3951], chest: [0.4939, 0.4648], waist: [0.4941, 0.556], rElbow: [0.3479, 0.4837], rWrist: [0.4476, 0.567], lHip: [0.523, 0.6199], rHip: [0.4655, 0.6136], lKnee: [0.4385, 0.8088], rKnee: [0.7043, 0.6574] } },
    legpress: { src: 'assets/img/legpress.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.3492, 0.4829], lShoulder: [0.362, 0.4775], rShoulder: [0.3365, 0.4884], chest: [0.3883, 0.5205], waist: [0.4431, 0.5731], rElbow: [0.3914, 0.5823], rWrist: [0.4669, 0.6576], lHip: [0.4773, 0.6052], rHip: [0.4819, 0.611], rKnee: [0.624, 0.5245], foot: [0.76, 0.645] } },
    hipthrust: { src: 'assets/img/hipthrust.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.2505, 0.5136], lShoulder: [0.2698, 0.4968], rShoulder: [0.2313, 0.5304], lElbow: [0.3932, 0.5566], rElbow: [0.3298, 0.6104], lWrist: [0.4789, 0.5623], rWrist: [0.443, 0.6017], rHip: [0.575, 0.6], rKnee: [0.7825, 0.5745] } },
    bulgarian: { src: 'assets/img/bulgarian.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.4918, 0.4379], lShoulder: [0.5594, 0.4347], rShoulder: [0.4242, 0.4411], chest: [0.4919, 0.4951], waist: [0.4921, 0.5753], lElbow: [0.5712, 0.5513], rElbow: [0.4229, 0.5496], lWrist: [0.5808, 0.6477], rWrist: [0.4088, 0.6208], lHip: [0.5308, 0.6345], rHip: [0.4537, 0.623], lKnee: [0.6264, 0.7741], rKnee: [0.3451, 0.66] } },
    boxsquat: { src: 'assets/img/boxsquat.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.5777, 0.4267], lShoulder: [0.5976, 0.4204], rShoulder: [0.5577, 0.433], chest: [0.5915, 0.4778], waist: [0.6109, 0.5493], lElbow: [0.4571, 0.429], lWrist: [0.3441, 0.4248], lHip: [0.6311, 0.595], rHip: [0.6166, 0.5989], lKnee: [0.4644, 0.6552], rKnee: [0.4613, 0.6424] } },
    stepup:   { src: 'assets/img/stepup.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.4858, 0.3416], lShoulder: [0.5468, 0.3476], rShoulder: [0.4249, 0.3355], chest: [0.4847, 0.3934], waist: [0.483, 0.466], lElbow: [0.5602, 0.4636], rElbow: [0.4071, 0.4386], lWrist: [0.5711, 0.5331], rWrist: [0.4037, 0.5316], lHip: [0.514, 0.5204], rHip: [0.4498, 0.5083], lKnee: [0.4586, 0.6658], rKnee: [0.5913, 0.5291] } },
    wallsit:  { src: 'assets/img/wallsit.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.7611, 0.3583], lShoulder: [0.7922, 0.3621], rShoulder: [0.7301, 0.3545], chest: [0.7579, 0.4306], waist: [0.7533, 0.5318], lElbow: [0.6807, 0.4845], lWrist: [0.6614, 0.4709], lHip: [0.7633, 0.603], rHip: [0.7373, 0.5956], lKnee: [0.5117, 0.6612], rKnee: [0.5085, 0.6478] } },
    birddog:  { src: 'assets/img/birddog.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.3805, 0.5598], lShoulder: [0.4087, 0.5624], rShoulder: [0.3524, 0.5573], chest: [0.4364, 0.5722], waist: [0.562, 0.588], lElbow: [0.4143, 0.6663], lWrist: [0.3965, 0.756], lHip: [0.5728, 0.5928], rHip: [0.5608, 0.6094], lKnee: [0.6968, 0.5954], rKnee: [0.5949, 0.7277] } },
    deadbug:  { src: 'assets/img/deadbug.jpg?v=2', w: 1792, h: 2400, J: { neck: [0.2823, 0.7252], lShoulder: [0.2775, 0.7187], rShoulder: [0.287, 0.7317], chest: [0.3483, 0.7236], waist: [0.4408, 0.7213], lElbow: [0.3336, 0.6415], rElbow: [0.3355, 0.6435], rWrist: [0.3456, 0.5532], rHip: [0.4984, 0.7275], lKnee: [0.4923, 0.5811], rKnee: [0.4903, 0.5841] } },
  };
  const PART_J = { 무릎: ['lKnee', 'rKnee', 'lHip'], 엉덩이: ['lHip', 'rHip'], 허리: ['waist'], 발: ['lKnee', 'lHip'], 어깨: ['lShoulder', 'rShoulder'], 가슴: ['chest'], 팔꿈치: ['lElbow', 'rElbow', 'lShoulder'] };
  const jointOf = (p, part) => { const k = (PART_J[part] || ['chest']).find((j) => p.J[j]) || Object.keys(p.J)[0]; return p.J[k]; };
  // background-size: cover 로 W×H 상자에 그렸을 때 관절의 상자 내 위치(px)
  function coverPos(p, W, H, [x, y], fx = .5, fy = .5, zoom = 1) {
    const s = Math.max(W / p.w, H / p.h) * zoom, dw = p.w * s, dh = p.h * s;
    return [x * dw - (dw - W) * fx, y * dh - (dh - H) * fy];
  }

  /* ───────── 루틴 데이터: 부위 → 루틴 세트(캐러셀) → 운동 ───────── */
  // ex: [이름, 세트, 회, 무게, 사진, 부위, 피드백, 피드백 횟수, 한 줄 설명]
  const R = (title, sub, hero, min, ex) => ({ title, sub, hero, min, ex: ex.map(([name, sets, reps, kg, img, part, cue, n, line]) => ({ name, sets, reps, kg, img, part, cue, n, line })) });
  const ROUTINES = {
    전신: [
      R('전신 밸런스 강화', '자주 받은 피드백을 한 번에 교정해요', 'assets/workout/hero-full.jpg', 38, [
        ['케틀벨 숄더 프레스', 3, 12, '8kg', 'kb', '어깨', '힘 빼고', 14, '어깨를 내린 채 밀어 올리며 승모근 대신 어깨로 드는 감각을 익혀요'],
        ['고블릿 스쿼트', 3, 12, '16kg', 'squat', '무릎', '바깥으로', 20, '엉덩이 바깥 근육을 깨워 앉을 때 무릎이 안으로 모이지 않게 잡아줘요'],
        ['시티드 로우', 3, 12, '30kg', 'row', '허리', '반듯하게', 11, '코어를 고정한 채 당겨 허리 대신 등으로 끄는 감각을 익혀요'],
      ]),
    ],
    상체: [
      R('어깨 안정 강화', '프레스할 때 어깨가 솟는 걸 잡아줘요', 'assets/workout/hero-shoulder.jpg', 34, [
        ['케틀벨 숄더 프레스', 3, 12, '8kg', 'kb', '어깨', '힘 빼고', 14, '어깨를 내린 채 밀어 올리며 승모근 대신 어깨로 드는 감각을 익혀요'],
        ['사이드 레터럴 레이즈', 3, 15, '4kg', 'lateral', '어깨', '으쓱하지 말고', 9, '가벼운 무게로 어깨만 쓰는 연습을 해 으쓱하는 버릇을 줄여요'],
        ['덤벨 프레스', 3, 10, '12kg', 'press', '가슴', '좌우 같이', 6, '양손을 따로 밀어 좌우 힘 차이를 맞춰줘요'],
      ]),
      R('등 자세 교정', '앞으로 말린 어깨를 펴줘요', 'assets/workout/hero-back.jpg', 28, [
        ['시티드 로우', 3, 12, '30kg', 'row', '어깨', '뒤로 모으고', 8, '날개뼈를 뒤로 모으는 힘을 길러 말린 어깨를 펴줘요'],
        ['페이스 풀', 3, 15, '15kg', 'facepull', '팔꿈치', '높게', 5, '어깨 뒤쪽을 강화해 팔꿈치를 높게 유지하게 해줘요'],
      ]),
    ],
    하체: [
      R('무릎 고정 연습', '무릎이 안으로 모이는 걸 해결해요', 'assets/workout/hero-knee.jpg', 42, [
        ['고블릿 스쿼트', 4, 12, '16kg', 'squat', '무릎', '바깥으로', 20, '엉덩이 바깥 근육을 깨워 앉을 때 무릎이 안으로 모이지 않게 잡아줘요'],
        ['루마니안 데드리프트', 3, 10, '40kg', 'deadlift', '엉덩이', '뒤로', 5, '엉덩이를 뒤로 빼며 숙이는 동작을 익혀 허리가 먼저 굽지 않게 해줘요'],
        ['런지', 3, 10, '', 'lunge', '무릎', '발끝 넘지 않게', 8, '체중을 뒤꿈치에 싣는 연습으로 무릎이 앞으로 쏠리지 않게 해줘요'],
        ['레그 프레스', 3, 12, '80kg', 'legpress', '발', '뒤꿈치로 밀고', 4, '뒤꿈치로 미는 감각을 길러 스쿼트 때 무게 중심을 잡아줘요'],
      ]),
      R('엉덩이 힘 강화', '허리 대신 엉덩이를 쓰게 해줘요', 'assets/workout/hero-glute.jpg?v=2', 30, [
        ['힙 쓰러스트', 4, 12, '40kg', 'hipthrust', '엉덩이', '끝까지 조이고', 6, '엉덩이 힘만으로 들어 올려 허리 대신 엉덩이를 쓰게 해줘요'],
        ['불가리안 스플릿 스쿼트', 3, 10, '8kg', 'bulgarian', '무릎', '정면으로', 7, '한 다리씩 버티며 무릎이 안쪽으로 흔들리지 않게 잡아줘요'],
        ['굿모닝', 3, 12, '20kg', 'deadlift', '허리', '반듯하게', 12, '등을 편 채 숙이는 연습으로 허리가 말리지 않게 해줘요'],
      ]),
      R('하체 기초 근력', '무릎이 흔들리지 않게 기초를 다져요', 'assets/workout/hero-legbase.jpg', 25, [
        ['박스 스쿼트', 3, 15, '', 'boxsquat', '무릎', '바깥으로', 20, '박스로 깊이를 정해 무릎을 벌린 채 앉는 법을 익혀요'],
        ['스텝업', 3, 10, '6kg', 'stepup', '무릎', '천천히', 4, '천천히 내려오며 무릎을 조절하는 힘을 길러요'],
        ['월 싯', 3, 40, '초', 'wallsit', '허리', '벽에 붙이고', 5, '허리를 벽에 붙인 채 버티며 코어로 자세를 잡게 해줘요'],
      ]),
    ],
    허리: [
      R('허리 반듯하게', '허리가 구부러지는 걸 바로잡아요', 'assets/workout/hero-waist.jpg', 26, [
        ['버드독', 3, 12, '', 'birddog', '허리', '반듯하게', 12, '팔다리를 뻗어도 허리가 흔들리지 않게 코어를 길러요'],
        ['데드버그', 3, 12, '', 'deadbug', '허리', '바닥에 붙이고', 9, '다리를 내릴 때 허리가 뜨아요'],
        ['굿모닝', 3, 12, '20kg', 'deadlift', '허리', '반듯하게', 12, '등을 편 채 숙이는 연습으로 허리가 말리지 않게 해줘요'],
      ]),
    ],
  };
  ROUTINES.허리[0].ex[1].line = '허리를 바닥에 붙인 채 버티며 복부로 허리를 지키게 해줘요';
  const PARTS = ['전신', '상체', '하체', '허리'];
  let part = '하체', idx = 0;

  /* ───────── 아이콘 ───────── */
  const ic = {
    play: '<svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5.5v13a.8.8 0 0 0 1.2.7l10.4-6.5a.8.8 0 0 0 0-1.4L9.2 4.8A.8.8 0 0 0 8 5.5Z" fill="currentColor"/></svg>',
    check: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none"><path d="M5.5 12.5 10 17l8.5-9" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cam: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="13" height="12" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M16 10.5 21 8v8l-5-2.5" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    watch: '<img src="assets/workout/ic-watch.svg" width="14" height="14" alt="">',
    clock: '<svg class="w-ico" width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2.2"/><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    point: '<svg class="w-ico" width="14" height="14" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3.6" fill="currentColor"/></svg>',
    전신: '<svg class="w-ico" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="4.4" r="2.7"/><rect x="4.2" y="8.6" width="15.6" height="3.2" rx="1.6" opacity=".45"/><rect x="8.6" y="8.6" width="6.8" height="7.6" rx="2.6"/><rect x="8.7" y="14" width="2.8" height="7.6" rx="1.4" opacity=".45"/><rect x="12.5" y="14" width="2.8" height="7.6" rx="1.4" opacity=".45"/></svg>',
    상체: '<svg class="w-ico" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2.9"/><path d="M4 20.5v-3.6C4 12.9 7 10 10.8 10h2.4c3.8 0 6.8 2.9 6.8 6.9v3.6c0 .6-.4 1-1 1H5c-.6 0-1-.4-1-1Z" opacity=".45"/><path d="M8.6 10.6c.7-.4 1.4-.6 2.2-.6h2.4c.8 0 1.5.2 2.2.6l-.9 10.9H9.5l-.9-10.9Z"/></svg>',
    하체: '<svg class="w-ico" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 3.5c0-.6.4-1 1-1h8.8c.6 0 1 .4 1 1v8.1c0 .5-.4.9-.9.9h-3.6l-.9-3-.9 3H7.5c-.5 0-.9-.4-.9-.9V3.5Z"/><rect x="6.9" y="13.4" width="3.6" height="8.6" rx="1.8" opacity=".45"/><rect x="13.5" y="13.4" width="3.6" height="8.6" rx="1.8" opacity=".45"/></svg>',
    허리: '<svg class="w-ico" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6.5 2.5h11c-.3 4.2-2.6 6.4-2.6 9.5s2.3 5.3 2.6 9.5h-11c.3-4.2 2.6-6.4 2.6-9.5S6.8 6.7 6.5 2.5Z" opacity=".45"/><rect x="6.6" y="10.2" width="10.8" height="3.6" rx="1.8"/></svg>',
    home: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M4 10.2 12 4l8 6.2V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1v-8.8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    cal: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M8 3.5v4M16 3.5v4M4 10h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="9" cy="14" r="1" fill="currentColor"/><circle cx="12.5" cy="14" r="1" fill="currentColor"/></svg>',
    dumbbell: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M7 7v10M4.5 9v6M17 7v10M19.5 9v6M7 12h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };
  const meta = (e) => `${e.sets}세트 × ${e.reps}${e.kg === '초' ? '초' : '회'}${e.kg && e.kg !== '초' ? `, ${e.kg}` : ''}`;
  const cuePill = (e) => `<span class="w-cue"><b>${e.part}</b>${e.cue}<small>×${e.n}</small></span>`;

  // 썸네일: 사진을 확대해 해당 부위 쪽으로 맞추고 그 위에 점
  function thumbHTML(e, S = 92) {
    const p = PH[e.img], [jx, jy] = jointOf(p, e.part), zoom = 2.1;
    const s = Math.max(S / p.w, S / p.h) * zoom, dw = p.w * s, dh = p.h * s;
    const fx = Math.min(1, Math.max(0, (jx * dw - S / 2) / (dw - S))), fy = Math.min(1, Math.max(0, (jy * dh - S / 2) / (dh - S)));
    return `<span class="w-thumb" style="background-image:url(${p.src});background-size:${dw.toFixed(1)}px ${dh.toFixed(1)}px;background-position:${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%"></span>`;
  }

  /* ═════════════ 메인 ═════════════ */
  function mainHTML() {
    return `
      <div class="m-scroll w-main">
        <div class="ll-head wv" style="--i:0"><h1>운동</h1></div>
        <div class="w-parts wv" style="--i:1">${PARTS.map((p) => `<button class="w-part${p === part ? ' on' : ''}" data-wpart="${p}">${ic[p]}${p}</button>`).join('')}</div>
        <div class="sec-head wv" style="--i:2"><h3>부위별 운동 추천</h3><span class="w-rcount"></span></div>
        <div class="w-car-wrap wv" style="--i:3"><div class="w-car"></div></div>
        <div class="w-dots wv" style="--i:4"></div>
        <div class="w-lists wv" style="--i:5"><div class="w-track"></div></div>
        <div class="m-bottom-space"></div>
      </div>`;
  }
  function renderPart() {
    const list = ROUTINES[part];
    idx = 0;
    $('.w-rcount').textContent = `루틴 ${list.length}개`;
    $('.w-car').innerHTML = list.map((r, i) => `
      <i class="w-cglow" data-gi="${i}" style="--img:url(${r.hero})"><i></i><i></i></i>`).join('') + list.map((r, i) => `
      <div class="w-card" data-wi="${i}">
        <span class="w-hero" style="background-image:url(${r.hero})"></span>
        <span class="w-card-fade"></span>
        <span class="w-idx">${i + 1}/${list.length}</span>
        <div class="w-card-b">
          <span class="w-card-chip">피드백 ${r.ex.reduce((a, e) => a + e.n, 0)}개를 반영했어요</span>
          <strong>${r.title}</strong>
          <small>운동 ${r.ex.length}개<i></i>${ic.clock}약 ${r.min}분</small>
        </div>
        <button class="w-start" data-wstart="${i}" aria-label="루틴 시작">${ic.play}<span>운동 시작</span></button>
      </div>`).join('');
    $('.w-car').classList.toggle('one', list.length === 1); // #223 루틴이 1개면 카드를 꽉 차게
    $('.w-dots').innerHTML = list.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('');
    $('.w-track').innerHTML = list.map((r) => `
      <div class="w-list">
        <div class="w-list-h"><b>${ic.point}<em class="w-shine">${r.sub}</em></b><span>${ic.clock}약 ${r.min}분</span></div>
        ${r.ex.map((e, k) => `
          <div class="w-row" style="--k:${k}">
            ${thumbHTML(e)}
            <span class="w-info">
              <span class="w-name"><em>${k + 1}</em>${e.name}</span>
              <span class="w-line">${e.line}</span>
              <span class="w-meta">${meta(e)}</span>
            </span>
          </div>`).join('')}
      </div>`).join('');
    $('.w-car').scrollLeft = 0;
    syncCar();
  }
  // 카드 뒤 glow를 각 카드 위치에 맞춤 (스크롤 컨테이너 안이라 카드와 같이 움직임)
  function placeGlows() {
    $$('.w-card').forEach((c, i) => {
      const g = $(`.w-cglow[data-gi="${i}"]`);
      if (g && c.offsetWidth) Object.assign(g.style, { left: `${c.offsetLeft}px`, top: `${c.offsetTop}px`, width: `${c.offsetWidth}px`, height: `${c.offsetHeight}px` });
    });
  }
  // 캐러셀 스크롤 진행도에 맞춰 리스트도 같이 이동
  function syncCar() {
    const car = $('.w-car'), cards = $$('.w-card', car);
    if (!cards.length) return;
    const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 0;
    // 탭이 숨겨져 있으면 크기가 0 → 첫 카드 기준
    const prog = step > 0 ? Math.min(cards.length - 1, Math.max(0, car.scrollLeft / step)) : 0;
    const i = Math.round(prog);
    $('.w-track').style.transform = `translateX(${-prog * 100}%)`;
    const lists = $$('.w-list');
    // 높이는 지금 보이는 두 리스트 사이에서 보간
    const a = lists[Math.floor(prog)], b = lists[Math.ceil(prog)], t = prog - Math.floor(prog);
    if (a.offsetHeight) $('.w-lists').style.height = `${a.offsetHeight + (b.offsetHeight - a.offsetHeight) * t}px`;
    lists.forEach((l, k) => l.style.opacity = Math.max(.25, 1 - Math.abs(prog - k) * .75));
    if (i !== idx) idx = i;
    $$('.w-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
    cards.forEach((c, k) => c.classList.toggle('on', k === i));
    $$('.w-cglow').forEach((g, k) => g.classList.toggle('on', k === i));
    placeGlows();
  }

  /* ═════════════ 루틴 시작: 첫 운동 소개 + 촬영 세팅 ═════════════ */
  function introHTML(r) {
    const e = r.ex[0], p = PH[e.img];
    return `
      <div class="w-nav"><button class="nav-back" data-wback>${'<img src="assets/icon/back.svg" width="40" height="40" alt="">'}</button><span>${OPT.back}</span>
        <span class="w-watch-pill sync"><span class="w-sync-ico">${ic.watch}</span>워치 연결됨</span></div>
      <div class="w-intro-in">
        <p class="w-step"><b>1</b>/${r.ex.length}</p>
        <div class="w-intro-t"><h2>${e.name}</h2><p class="w-intro-meta">${meta(e)}</p></div>
        <div class="w-frame-wrap"><i class="w-frame-glow" style="background-image:url(${p.src})"></i>
        <div class="w-frame" style="background-image:url(${p.src})">
          <span class="w-frame-msg">${ic.cam}전신이 화면에 들어오게 세워 주세요</span>
        </div></div>
        <ol class="w-guide">
          <li><b>1</b><span><strong>휴대폰을 세로로 세워 주세요</strong><small>2~3m 앞, 허리 높이에 두면 좋아요</small></span></li>
          <li><b>2</b><span><strong>전신이 화면에 들어오게 맞춰 주세요</strong><small>머리부터 발끝까지 보여야 자세를 읽을 수 있어요</small></span></li>
          <li><b>3</b><span><strong>횟수는 워치가 자동으로 세요</strong><small>움직임으로 셀 테니 운동에만 집중하세요</small></span></li>
        </ol>
      </div>
      <div class="w-intro-btns">
        <button class="w-btn pri" data-wgo="cam">${ic.cam}촬영하며 시작</button>
        <button class="w-btn sec" data-wgo="plain">촬영 없이 시작</button>
      </div>`;
  }

  /* ═════════════ 진행: 워치 자동 카운트 ═════════════ */
  let OPT = { back: '운동' };
  const RUN = { r: null, e: 0, set: 1, c: 0, cam: false, paused: false, t0: 0, tPause: 0, tick: 0, last: 0, done: false };
  function runHTML() {
    return `
      <div class="w-run-bg"></div>
      <img class="w-mark a" src="assets/workout/fitty-mark.svg" alt=""><img class="w-mark b" src="assets/workout/fitty-mark.svg" alt="">
      <div class="w-run-top"></div><div class="w-run-bot"></div><div class="w-run-bot2"></div>
      <div class="w-joints"></div>
      <div class="w-nav"><button class="nav-back" data-wback>${'<img src="assets/icon/back.svg" width="40" height="40" alt="">'}</button><span>${OPT.back}</span>
        <span class="w-watch-pill live">${ic.watch}워치로 세는 중</span></div>
      <div class="w-run-head"><div class="w-prog" role="img"><div class="w-prog-seg"></div><small></small></div><b class="w-ex-name"></b><span><span class="w-ex-meta"></span><i></i><em class="w-time">0:00</em></span></div>
      <div class="w-count-box">
        <p class="w-say"></p>
        <span class="w-set">1세트</span>
        <p class="w-count"><span class="n">0</span><span class="of">/12</span></p>
      </div>
      <div class="w-toast"></div>
      <div class="w-ctrls">
        <button class="w-tile prev" data-wctl="reset"><img src="assets/workout/ic-prev.svg" width="36" height="36" alt=""><span>처음으로</span></button>
        <button class="w-tile" data-wctl="pause"><span class="w-ti"><i class="w-sq"></i><span class="i-pl">${ic.play}</span></span><span class="lb">일시정지</span></button>
        <button class="w-tile done" data-wctl="set"><img src="assets/workout/ic-done.svg" width="36" height="36" alt=""><span>세트 완료</span></button>
      </div>
      <div class="w-rest">
        <div class="w-rest-bg"><i class="bl b1"></i><i class="bl b2"></i><i class="bl b3"></i><i class="wh"></i><i class="wv w1"></i><i class="wv w2"></i><i class="wv w3"></i></div>
        <div class="w-rest-in">
          <span class="w-rest-chip"></span>
          <p class="w-rest-time">0:30</p>
          <p class="w-rest-cap"><b>휴식 중</b><span>끝나면 바로 이어서 시작해요</span></p>
          <p class="w-rest-next"></p>
        </div>
        <div class="w-rest-btns">
          <div class="w-rest-sub"><button class="w-btn sec" data-wrest-add>+10초</button><button class="w-btn sec" data-wquit>운동 끝내기</button></div>
          <button class="w-btn pri w-fill" data-wrest><span>바로 시작하기</span></button>
        </div>
      </div>
      <div class="w-fin">
        <div class="w-fin-glow"></div>
        <div class="w-confetti"></div>
        <div class="w-fin-in">
          <span class="w-fin-badge"><img src="assets/workout/fin-dumbbell.png" alt=""></span>
          <span class="w-fin-chip">루틴 완료</span>
          <h3 class="w-fin-title"></h3>
          <div class="w-fin-pose"></div>
          <ul class="w-fin-stats"></ul>
        </div>
        <button class="w-btn pri w-fin-ok" data-wfin>확인</button>
      </div>`;
  }
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  // 운동 중 자막: 수업에서 들은 피드백 한 줄(부위 단어만 연보라) + 그 부위 관절 강조
  const SAY = { '바깥으로': '바깥으로 밀어주고', '반듯하게': '반듯하게 유지', '힘 빼고': '힘 빼고 귀에서 멀리', '비대칭': '좌우 같이 밀어요', '좌우 같이': '좌우 같이 밀어요',
    '으쓱하지 말고': '으쓱하지 말고 내리고', '뒤로 모으고': '뒤로 모으고 당겨요', '높게': '높게 당겨요', '뒤로': '뒤로 빼면서', '정면으로': '정면으로 두고', '천천히': '천천히 내려와요' };
  const HI = { 어깨: ['lShoulder', 'rShoulder'], 무릎: ['lKnee', 'rKnee'], 허리: ['waist'], 가슴: ['chest'], 엉덩이: ['lHip', 'rHip'], 팔꿈치: ['lElbow', 'rElbow'], 발: ['foot'] };
  // 강조 점이 자막 글자를 가리는 자세에서는 점은 두고 자막을 점 위로 올림 (1.09 = 배경이 떠다니며 확대되는 평균 배율)
  function liftSay(run, marks, zoom = 1.09) {
    const say = $('.w-say', run), W = run.clientWidth, H = run.clientHeight, base = $('.w-count-box', run).offsetTop;
    const left = (W - say.offsetWidth) / 2 + 4, right = W - left, bot = base - 12, top = bot - say.offsetHeight;
    const hit = marks.map(([x, y]) => [W / 2 + (x - W / 2) * zoom, H / 2 + (y - H / 2) * zoom])
      .filter(([x, y]) => x + 7 > left && x - 7 < right && y + 12 > top && y - 12 < bot);
    if (hit.length) say.style.bottom = `calc(100% + ${Math.round(base - (Math.min(...hit.map((h) => h[1])) - 20))}px)`;
  }
  // 반복 영상이 있는 운동: 영상 요소를 미리 만들어 두고(전환 때 끊김 없게) 재사용
  const CLIPS = window.EX_CLIPS || {}, VID = {};
  for (const k in CLIPS) {
    const v = VID[k] = document.createElement('video');
    v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.src = CLIPS[k].src; v.poster = PH[k].src;
  }
  // 일어설 때 얼굴이 제목에 가리지 않게 영상을 아래 기준으로 줄임 (점도 같은 비율)
  const FIT = { squat: .82, deadlift: .9 };
  function clipPos(c, W, H, a) { const [x, y] = coverPos(c, W, H, a), s = c.fit || 1; return [W / 2 + (x - W / 2) * s, H - (H - y) * s]; }
  for (const k in CLIPS) CLIPS[k].fit = FIT[k] || 1;
  function clipNow() { const e = RUN.r && RUN.r.ex[RUN.e]; return RUN.cam && e && CLIPS[e.img] ? { c: CLIPS[e.img], v: VID[e.img], e } : null; }
  // 영상 재생·정지, 강조 점 따라가기, 일어선 순간에 1회 세기
  function clipTick() {
    const k = clipNow(); if (!k) return false;
    const { c, v, e } = k, run = $('.w-run'), live = !(RUN.paused || RUN.rest || RUN.done || !tabOn());
    if (live && v.paused) { v.playbackRate = 1.25; v.play().catch(() => {}); }
    if (!live && !v.paused) v.pause();
    const i = Math.round(v.currentTime * c.fps), W = run.clientWidth, H = run.clientHeight;
    run.querySelectorAll('.w-j[data-k]').forEach((d) => {
      const a = c.J[d.dataset.k], [x, y] = clipPos(c, W, H, a[Math.min(a.length - 1, i)]);
      d.style.left = `${x.toFixed(1)}px`; d.style.top = `${y.toFixed(1)}px`;
    });
    const t = v.currentTime, was = RUN.vt; RUN.vt = t;
    if (live && was != null && c.top.some((T) => was < T && t >= T) && RUN.c < e.reps) {
      RUN.c++; paint(); bump();
      if (RUN.c >= e.reps) setTimeout(() => { if (!RUN.done && RUN.c >= e.reps) completeSet(); }, 700);
    }
    return true;
  }
  function setEx() {
    const run = $('.w-run'), e = RUN.r.ex[RUN.e], p = PH[e.img];
    $('.w-ex-name', run).textContent = e.name;
    $('.w-ex-meta', run).textContent = meta(e);
    const say = $('.w-say', run);
    say.innerHTML = e.part ? `<em>${e.part}</em> ${SAY[e.cue] || e.cue}` : '';
    say.hidden = !e.part;
    const bg = $('.w-run-bg', run), clip = clipNow();
    bg.style.backgroundImage = RUN.cam ? `url(${p.src})` : '';
    bg.replaceChildren(...(clip ? [clip.v] : []));
    if (clip) { clip.v.style.transform = `translateX(-50%) scale(${clip.c.fit})`; bg.style.backgroundImage = ''; }
    run.classList.toggle('vclip', !!clip);
    RUN.vt = null;
    if (clip) { clip.v.pause(); try { clip.v.currentTime = 0; } catch (_) {} }
    // 촬영 화면: 관절 점 + 피드백 부위 강조
    const box = $('.w-joints', run);
    box.innerHTML = '';
    say.style.bottom = '';
    if (RUN.cam) {
      const W = run.clientWidth, H = run.clientHeight;
      // 몸의 반투명 관절 점은 없앰. 피드백 부위의 보라 점만, 횟수 숫자·자막보다 뒤 층에
      const marks = [];
      for (const k of HI[e.part] || []) {
        const tr = clip && clip.c.J[k];
        if (!tr && !p.J[k]) continue;
        const [x, y] = tr ? clipPos(clip.c, W, H, tr[0]) : coverPos(p, W, H, p.J[k]);
        marks.push(...(tr ? tr.map((a) => clipPos(clip.c, W, H, a)) : [[x, y]]));
        box.insertAdjacentHTML('beforeend', `<i class="w-j hi"${tr ? ` data-k="${k}"` : ''} style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px"></i>`);
      }
      liftSay(run, marks, clip ? 1 : 1.09);
    }
    paint();
  }
  function paint() {
    const run = $('.w-run'), e = RUN.r.ex[RUN.e];
    $('.w-set', run).textContent = `${RUN.set}세트`;
    rollTo($('.w-count .n', run), RUN.c);
    $('.w-count .of', run).textContent = `/${e.reps}`;
    progPaint(run, e);
    watchPaint();
  }
  // 운동 종류 진행도: 칸 하나 = 운동 하나, 지금 칸은 세트·횟수만큼 차오름
  function progPaint(run, e) {
    const n = RUN.r.ex.length, seg = $('.w-prog-seg', run);
    if (seg.children.length !== n) seg.innerHTML = '<i><u></u></i>'.repeat(n);
    const part = Math.min(1, (RUN.set - 1 + Math.min(1, RUN.c / (parseFloat(e.reps) || 1))) / e.sets);
    [...seg.children].forEach((s, i) => {
      s.className = i < RUN.e ? 'done' : i === RUN.e ? 'cur' : '';
      s.firstChild.style.width = i < RUN.e ? '100%' : i === RUN.e ? `${(part * 100).toFixed(1)}%` : '0%';
    });
    $('.w-prog small', run).innerHTML = `<em>${RUN.e + 1}</em>/${n}`;
    $('.w-prog', run).setAttribute('aria-label', `운동 ${n}개 중 ${RUN.e + 1}번째`);
  }
  // #229 숫자 룰렛: 자리마다 0~9 숫자 띠가 굴러가다 새 숫자에서 멈춤 (화면 카운트 · 워치 카운트)
  const ROLL_STRIP = `<span class="w-rs">${'01234567890'.split('').map((c) => `<i>${c}</i>`).join('')}</span>`;
  function setK(rs, k, snap) {
    rs.dataset.k = k % 10;
    rs.classList.toggle('snap', !!snap);
    rs.style.setProperty('--k', k);
    if (snap) void rs.offsetWidth;
  }
  function rollTo(el, v) {
    if (!el) return;
    const s = String(v), prev = el.dataset.v;
    if (prev === s) return;
    el.dataset.v = s;
    el.setAttribute('aria-label', s);
    if (!el.classList.contains('w-roll')) { el.classList.add('w-roll'); el.textContent = ''; }
    const up = prev == null || +s >= +prev;
    while (el.children.length > s.length) el.firstElementChild.remove();
    while (el.children.length < s.length) {
      const c = document.createElement('span');
      c.className = 'w-rd'; c.innerHTML = ROLL_STRIP;
      el.prepend(c); setK(c.firstChild, 0, true);
    }
    [...el.children].forEach((c, j) => {
      const rs = c.firstChild, d = +s[j];
      if (rs.style.getPropertyValue('--k') === '10') setK(rs, 0, true);
      const k = +rs.dataset.k;
      if (k === d) return;
      if (up && d < k) { // 9 → 0: 앞으로 계속 굴러 아래쪽 0에서 멈춘 뒤, 맨 위 0으로 몰래 되돌림
        setK(rs, 10);
        rs.addEventListener('transitionend', () => { if (rs.style.getPropertyValue('--k') === '10') setK(rs, 0, true); }, { once: true });
      } else setK(rs, d);
    });
  }
  function bump() {
    const n = $('.w-run .w-count');
    n.classList.remove('pop'); void n.offsetWidth; n.classList.add('pop');
  }
  function toast(msg) {
    const t = $('.w-run .w-toast');
    t.textContent = msg;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }
  function completeSet() {
    const e = RUN.r.ex[RUN.e];
    RUN.reps += RUN.c; RUN.sets++;
    const doneLabel = `${e.name} ${RUN.set}세트 완료`;
    if (RUN.set < e.sets) { RUN.set++; RUN.c = 0; paint(); startRest(doneLabel, `다음 세트(${RUN.set}/${e.sets})<i class="w-rn-vl"></i>${e.reps}${e.kg === '초' ? '초' : '회'}`, `${e.name} ${RUN.set}세트`); return; }
    if (RUN.e < RUN.r.ex.length - 1) {
      RUN.e++; RUN.set = 1; RUN.c = 0; setEx();
      const n = RUN.r.ex[RUN.e];
      startRest(doneLabel, `${n.name}<i class="w-rn-vl"></i>${meta(n)}`, `${n.name} 1세트`);
      return;
    }
    RUN.done = true;
    showFin();
    watchPaint();
  }
  // 세트 사이 쉬어가는 화면
  const REST = 30;
  function startRest(chip, next, start) {
    const run = $('.w-run');
    RUN.rest = true; RUN.restT0 = RUN.restS = performance.now();
    run.style.setProperty('--rp', 0);
    $('.w-rest-chip', run).textContent = chip;
    $('.w-rest-next', run).innerHTML = next;
    $('.w-rest-cap span', run).textContent = `끝나면 ${start}를 시작해요`;
    $('.w-rest-time', run).textContent = fmt(REST);
    run.classList.add('resting');
    watchPaint();
  }
  function endRest() {
    RUN.rest = false; RUN.last = performance.now() + 600;
    $('.w-run').classList.remove('resting');
    watchPaint();
  }
  // 결과 화면 (토스식) + 아래에서 올라오는 보라 콘페티
  function showFin() {
    const run = $('.w-run'), r = RUN.r;
    $('.w-fin-title', run).innerHTML = `${r.title}<br>루틴을 끝냈어요`;
    $('.w-fin-stats', run).innerHTML = [
      ['운동', `${r.ex.length}개`], ['세트', `${RUN.sets}세트`], ['반복', `${RUN.reps}회`], ['운동 시간', fmt(elapsed())],
    ].map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`).join('');
    // 자세 결과: 촬영하며 했을 때만 (피드백 부위를 잘 지킨 비율, 지난번 대비)
    const e0 = r.ex[0], seed = [...r.title].reduce((t, c) => t + c.charCodeAt(0), 0);
    const keep = 78 + seed % 15, gain = 4 + seed % 9;
    $('.w-fin-pose', run).innerHTML = RUN.cam
      ? `<span class="w-fp-k">‘${e0.part} ${e0.cue}’ 지킨 시간</span><b class="w-fp-v">${keep}%</b><span class="w-fp-d">지난번보다 ${gain}% 늘었어요</span>`
      : `<span class="w-fp-k">자세 결과</span><span class="w-fp-d">촬영하며 운동하면 자세를 잘 지켰는지 알려드려요</span>`;
    $('.w-fin-pose', run).classList.toggle('off', !RUN.cam);
    const C = ['#8480f8', '#aeb5f9', '#6c66f2', '#dadffc', '#9a96ff', '#5249b8'];
    $('.w-confetti', run).innerHTML = Array.from({ length: 18 }, (_, i) => {
      const x = Math.random() * 100, d = 2.8 + Math.random() * 2.2, dl = Math.random() * 1.6, w = 5 + Math.random() * 6;
      const sh = i % 3 === 0 ? 'border-radius:50%' : i % 3 === 1 ? 'border-radius:2px' : `border-radius:2px;height:${(w * .4).toFixed(1)}px`;
      return `<i style="left:${x.toFixed(1)}%;width:${w.toFixed(1)}px;height:${(w * 1.6).toFixed(1)}px;background:${C[i % C.length]};--d:${d.toFixed(2)}s;--dl:${dl.toFixed(2)}s;--x:${((Math.random() - .5) * 90).toFixed(0)}px;--r:${(Math.random() * 720 - 360).toFixed(0)}deg;${sh}"></i>`;
    }).join('');
    run.classList.add('fin');
  }
  // 운동 탭으로 돌아오면 하단 토스트
  function savedToast() {
    const t = $('.w-saved');
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  }
  const elapsed = () => ((RUN.paused ? RUN.tPause : performance.now()) - RUN.t0) / 1000;
  function loop(now) {
    if (!screen.classList.contains('w-running')) return;
    requestAnimationFrame(loop);
    if (RUN.done) { const k = clipNow(); if (k) k.v.pause(); return; }
    $('.w-run .w-time').textContent = fmt(elapsed());
    const wt = watch && watch.querySelector('.ww-time');
    if (wt) wt.textContent = fmt(elapsed());
    const clipped = clipTick();
    if (RUN.rest) {
      const left = Math.max(0, REST - (now - RUN.restT0) / 1000), gone = (now - RUN.restS) / 1000;
      $('.w-run .w-rest-time').textContent = fmt(Math.ceil(left));
      if (watch) { watch.querySelector('.ww-rest-t').textContent = fmt(Math.ceil(left)); watch.style.setProperty('--wr', (left / Math.max(0.001, gone + left)).toFixed(4)); }
      // #147 '바로 시작하기'가 남은 시간만큼 왼쪽부터 보라로 차오름 (+10초면 비율이 다시 줄어듦)
      $('.w-run').style.setProperty('--rp', Math.min(1, gone / Math.max(0.001, gone + left)).toFixed(4));
      if (left <= 0) endRest();
      RUN.last = now; return;
    }
    if (RUN.paused || !tabOn()) { RUN.last = now; return; }
    // 워치 움직임 → 약 1.8초마다 1회
    if (!clipped && now - RUN.last > 1800) {
      RUN.last = now;
      const e = RUN.r.ex[RUN.e];
      RUN.c++;
      paint(); bump();
      if (RUN.c >= e.reps) setTimeout(() => { if (!RUN.done && RUN.c >= e.reps) completeSet(); }, 700);
    }
  }
  function startRun(cam) {
    RUN.cam = cam; RUN.e = 0; RUN.set = 1; RUN.c = 0; RUN.paused = false; RUN.done = false; RUN.rest = false; RUN.reps = 0; RUN.sets = 0; RUN.quit = false;
    RUN.t0 = performance.now(); RUN.last = RUN.t0 + 1200;
    const run = $('.w-run');
    run.innerHTML = runHTML();
    run.classList.toggle('cam', cam);
    run.classList.remove('fin', 'paused', 'resting');
    screen.classList.add('w-running');
    screen.classList.remove('w-introing');
    setEx();
    stage.classList.add('w-watch-on');
    requestAnimationFrame(loop);
  }
  function stopRun() {
    screen.classList.remove('w-running', 'w-introing');
    stage.classList.remove('w-watch-on');
    const exit = OPT.onExit;
    OPT = { back: '운동' };
    if (exit) { setTimeout(exit, 200); return true; }
    return false;
  }
  window.__workout = {
    open(r, opt = {}) {
      OPT = { back: opt.back || '운동', onExit: opt.onExit };
      RUN.r = r;
      $('.w-intro').innerHTML = introHTML(r);
      screen.classList.add('w-introing');
    },
  };
  const tabOn = () => document.body.dataset.tab === 'workout';

  /* ═════════════ 워치 (휴대폰 옆) ═════════════ */
  let watch = null;
  function buildWatch() {
    const dev = stage.querySelector('.device');
    watch = document.createElement('div');
    watch.className = 'w-watch';
    watch.innerHTML = `
      <div class="ww-band t"><i class="ww-tip"></i></div>
      <div class="ww-band b"><i class="ww-holes"></i></div>
      <div class="ww-body"><div class="ww-crown"></div>
        <div class="ww-scr">
          <span class="ww-name"></span><span class="ww-time">0:00</span>
          <div class="ww-mid"><span class="ww-set"></span><p class="ww-count"><span class="n">0</span><span class="of">/12</span></p></div>
          <div class="ww-btns"><button class="ww-stop" data-wctl="pause" aria-label="일시정지"><i></i></button><button class="ww-done" data-wctl="set" aria-label="세트 완료"><img src="assets/workout/watch-done.svg" alt=""></button></div>
          <div class="ww-rest" aria-label="쉬는 중">
            <svg class="ww-ring" viewBox="0 0 184 224" aria-hidden="true"><defs><linearGradient id="wwRingG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef0ff"/><stop offset="1" stop-color="#a9a6ff"/></linearGradient></defs><rect class="tr" x="5" y="5" width="174" height="214" rx="40"/><rect class="bar" x="5" y="5" width="174" height="214" rx="40" pathLength="1"/></svg>
            <span class="ww-rest-k">휴식 중</span>
            <p class="ww-rest-t">0:30</p>
            <span class="ww-rest-n"></span>
            <div class="ww-rest-btns"><button class="ww-r-add" data-wrest-add aria-label="10초 더 쉬기">+10</button><button class="ww-r-go" data-wrest aria-label="바로 시작하기"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></button></div>
          </div>
        </div>
      </div>
      <p class="ww-cap">워치 화면 · 움직임으로 자동 카운트</p>`;
    dev.appendChild(watch);
    watch.addEventListener('click', onClick);
  }
  function watchPaint() {
    if (!watch || !RUN.r) return;
    const e = RUN.r.ex[RUN.e];
    // 중간에 '운동 끝내기' → 지금까지 실제로 한 세트·횟수를 보여줌 (루틴 전체 합계)
    watch.classList.toggle('quit', !!RUN.quit);
    watch.querySelector('.ww-name').textContent = RUN.quit ? RUN.r.title : e.name;
    watch.querySelector('.ww-set').textContent = RUN.quit ? `${RUN.sets}세트 완료` : RUN.done ? '완료' : RUN.rest ? '쉬는 중' : `${RUN.set}세트`;
    rollTo(watch.querySelector('.ww-count .n'), RUN.quit ? RUN.reps : RUN.done ? e.reps : RUN.c);
    watch.querySelector('.ww-count .of').textContent = RUN.quit ? '회' : `/${e.reps}`;
    watch.classList.toggle('paused', RUN.paused);
    // #239 쉬는 중 워치: 남은 휴식 시간 + 테두리 링 + 다음 세트
    watch.classList.toggle('resting', !!RUN.rest && !RUN.done);
    if (RUN.rest) watch.querySelector('.ww-rest-n').textContent = ($('.w-run .w-rest-cap span')?.textContent || '').replace(/^끝나면 /, '').replace(/를 시작해요$/, '');
  }

  /* ═════════════ 조립 · 입력 ═════════════ */
  screen.querySelector('.m-scroll')?.remove();
  screen.insertAdjacentHTML('afterbegin', mainHTML() + '<div class="w-intro"></div><div class="w-run"></div><div class="w-saved"><img src="assets/workout/fitty-symbol.svg" width="18" height="20" alt="">운동 내용이 저장됐어요.</div>');
  const tb = screen.querySelector('.tabbar');
  if (tb) tb.outerHTML = `<nav class="tabbar">
      <button class="tb" data-goto="main">${ic.home}<span>홈</span></button>
      <button class="tb" data-goto="lesson">${ic.cal}<span>수업</span></button>
      <button class="tb on" data-goto="workout">${ic.dumbbell}<span>운동</span></button>
    </nav>`;
  const cap = stage.querySelector('.m-cap');
  if (cap) cap.innerHTML = '<b>운동</b><span>부위별 루틴 → ▶ 루틴 시작 → 촬영 / 촬영 없이 → 워치 자동 카운트</span>';
  buildWatch();
  renderPart();
  $('.w-car').addEventListener('scroll', () => requestAnimationFrame(syncCar), { passive: true });

  function onClick(ev) {
    const q = (s) => ev.target.closest(s);
    let el;
    if ((el = q('[data-wpart]'))) {
      part = el.dataset.wpart;
      $$('.w-part').forEach((b) => b.classList.toggle('on', b === el));
      el.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      const m = $('.w-main');
      m.classList.remove('swap'); void m.offsetWidth; m.classList.add('swap');
      renderPart();
      return;
    }
    if ((el = q('[data-wstart]'))) {
      RUN.r = ROUTINES[part][+el.dataset.wstart];
      // 시연 녹화용(?wdemo=1): 운동 2개 · 1세트씩만
      if (new URLSearchParams(location.search).has('wdemo')) RUN.r = { ...RUN.r, ex: RUN.r.ex.slice(0, 2).map((e) => ({ ...e, sets: 1 })) };
      $('.w-intro').innerHTML = introHTML(RUN.r);
      screen.classList.add('w-introing');
      return;
    }
    if ((el = q('.w-card'))) { // 카드 탭 → 해당 카드로 이동
      const car = $('.w-car');
      car.scrollTo({ left: el.offsetLeft - $$('.w-card', car)[0].offsetLeft, behavior: 'smooth' });
      return;
    }
    if (q('[data-wfin]') || (q('[data-wback]') && RUN.done && screen.classList.contains('w-running'))) { if (!stopRun()) setTimeout(savedToast, 450); return; }
    // #237 쉬는 중 '운동 끝내기'도 완료 화면으로 (지금까지 한 만큼으로 결과 표시)
    if (q('[data-wquit]') && screen.classList.contains('w-running') && !RUN.done) {
      RUN.rest = false; $('.w-run').classList.remove('resting');
      RUN.done = true; RUN.quit = true; showFin(); watchPaint(); return;
    }
    if (q('[data-wback]') || q('[data-wquit]')) return stopRun();
    if (q('[data-wrest-add]')) { RUN.restT0 += 10000; return; }
    if (q('[data-wrest]')) return endRest();
    if ((el = q('[data-wgo]'))) return startRun(el.dataset.wgo === 'cam');
    if ((el = q('[data-wctl]'))) {
      if (RUN.done) return;
      const k = el.dataset.wctl;
      if (RUN.rest) { if (k === 'set') endRest(); return; }
      if (k === 'reset') { RUN.c = 0; paint(); toast('이번 세트를 처음부터 셀게요'); }
      if (k === 'set') completeSet();
      if (k === 'pause') {
        RUN.paused = !RUN.paused;
        if (RUN.paused) RUN.tPause = performance.now(); else RUN.t0 += performance.now() - RUN.tPause;
        $('.w-run').classList.toggle('paused', RUN.paused);
        $('.w-run [data-wctl="pause"] .lb').textContent = RUN.paused ? '이어서' : '일시정지';
        watchPaint();
      }
    }
  }
  screen.addEventListener('click', onClick);

  // 탭 진입 시 등장 애니메이션
  document.addEventListener('fitty:tab', (e) => {
    if (e.detail !== 'workout') return;
    const m = $('.w-main');
    m.classList.remove('play'); void m.offsetWidth; m.classList.add('play');
    requestAnimationFrame(syncCar);
  });
  $('.w-main').classList.add('play');
})();
