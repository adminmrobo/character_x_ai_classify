/* 분류편 4 · 에이전트 — 검수 에이전트. 새로 작성. 자료: C2(특징·판별기·검출기), C4(검수 시험 묶음 80장)
   언어 모델을 부르지 않는다. 흐름은 코드(정해진 순서)로, 판단은 분류 2의 판별기·검출기와 이웃 찾기로 한다. */
(function () {
  var D = C2, Z = D.z, Y = D.y, n = D.n, TE = D.te, NM = D.names, CARD = '../../assets/cards_a/', MOS = '../../assets/refs_mosaic/';
  var KO = { haru: '하루', sia: '시아', moa: '모아', doctor: '박사', fly: '초파리', bot: '주판봇', judges: '평가단' };
  var B = C4.batch, NB = B.length;
  var lo = [9, 9, 9], hi = [-9, -9, -9]; Z.forEach(function (z) { for (var j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], z[j]); hi[j] = Math.max(hi[j], z[j]); } });
  function to3(z) { return [0, 1, 2].map(function (j) { return Math.max(-1.3, Math.min(1.3, ((z[j] - lo[j]) / (hi[j] - lo[j]) - 0.5) * 1.8)); }); }
  function el(t, h, c) { var e = document.createElement(t); if (h != null) e.innerHTML = h; if (c) e.className = c; return e; }
  function scaffold(host, label, axes) { var box = el('div'), ctl = el('div', null, 'ctl'), out = el('div', null, 'out'), grid = el('div', null, 'grid'); host.appendChild(box); host.appendChild(ctl); host.appendChild(out); host.appendChild(grid);
    return { sp: new Space3D(box, { axes: axes || ['특징 축 1', '특징 축 2', '특징 축 3'], label: label }), ctl: ctl, out: out, grid: grid }; }
  function btn(ctl, label, f) { var b = el('button', label); b.type = 'button'; b.addEventListener('click', f); ctl.appendChild(b); return b; }
  function sel(ctl, label, opts, v0, f) { var l = el('label', label + ' '), s = el('select'); opts.forEach(function (o) { var op = el('option', o[1]); op.value = o[0]; if (String(o[0]) === String(v0)) op.selected = true; s.appendChild(op); }); s.addEventListener('change', function () { f(s.value); }); l.appendChild(s); ctl.appendChild(l); return s; }
  function rng(ctl, label, a, b, step, v0, f) { var l = el('label', label + ' '), r = el('input'), v = el('b', String(v0)); r.type = 'range'; r.min = a; r.max = b; r.step = step; r.value = v0; r.addEventListener('input', function () { v.textContent = r.value; f(+r.value); }); l.appendChild(r); l.appendChild(v); ctl.appendChild(l); return r; }
  function chk(ctl, label, v0, f) { var l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = !!v0; c.addEventListener('change', function () { f(c.checked); }); l.appendChild(c); l.appendChild(document.createTextNode(' ' + label)); ctl.appendChild(l); return c; }
  function mrng(seed) { var a = (seed * 2654435761) >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function d2(a, b) { var s = 0; for (var j = 0; j < 16; j++) s += (a[j] - b[j]) * (a[j] - b[j]); return s; }
  /* 도구들 — 분류 2 가중치 */
  function nnP(z) { var h = D.nn.b1.map(function (b, k) { var t = b; for (var j = 0; j < 16; j++) t += z[j] * D.nn.W1[j][k]; return Math.max(0, t); }),
      s = D.nn.b2.map(function (b, c) { var t = b; for (var k = 0; k < h.length; k++) t += h[k] * D.nn.W2[k][c]; return t; }), m = Math.max.apply(null, s), e = s.map(function (v) { return Math.exp(v - m); }), T = e.reduce(function (a, b) { return a + b; }, 0); return e.map(function (v) { return v / T; }); }
  function detP(z) { var t = D.det.b; for (var j = 0; j < 16; j++) t += D.det.w[j] * z[j]; return 1 / (1 + Math.exp(-t)); }
  var TRI = []; for (var i = 0; i < n; i++) if (!TE[i]) TRI.push(i);
  function staleLab(s) { var r = mrng(91), L = {}; TRI.forEach(function (i) { L[i] = r() < s ? Math.floor(r() * 7) : Y[i]; }); return L; }
  var LAB0 = staleLab(0), MEAN = []; for (var c = 0; c < 7; c++) { var m = new Array(16).fill(0), k = 0; TRI.forEach(function (i) { if (Y[i] === c) { k++; for (var j = 0; j < 16; j++) m[j] += Z[i][j]; } }); MEAN.push(m.map(function (v) { return v / k; })); }
  function clip(x) { return Math.max(0, Math.min(1, x)); }
  function T1(z) { var d = detP(z); return nnP(z).map(function (p) { return (1 - d) * p; }).concat([d]); }               /* 첫 눈: 판별기 + 외부 그림 검출기 */
  function T2(z, L) { var ds = TRI.map(function (i) { return [d2(z, Z[i]), i]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, 5), e = clip((Math.sqrt(ds[0][0]) - 0.8) / 0.4), v = [0, 0, 0, 0, 0, 0, 0];
    ds.forEach(function (x) { v[L[x[1]]] += 0.2; }); return v.map(function (p) { return (1 - e) * p; }).concat([e]); }       /* 과거 검수 기록: 가장 가까운 5장의 이름표와 거리 */
  function T3(z) { var d = MEAN.map(function (m) { return Math.sqrt(d2(z, m)); }), dm = Math.min.apply(null, d), s = d.map(function (v) { return Math.exp(-(v * v - dm * dm) / 0.5); }), S = s.reduce(function (a, b) { return a + b; }, 0), e = clip((dm - 1.6) / 0.6);
    return s.map(function (v) { return (1 - e) * v / S; }).concat([e]); }                                                         /* 설정집: 인물별 기준 모습(평균)과의 거리 */
  var TNAME = ['첫 눈(판별기 + 외부 그림 검출기)', '과거 검수 기록(이웃 5장)', '설정집(인물별 기준 모습)'];
  var ZB = B.map(function (b) { return b.z; }), DD = ZB.map(function (a) { return ZB.map(function (b) { return Math.sqrt(d2(a, b)); }); });
  var TRUTH = B.map(function (b) { return b.kind === 'ext' ? 'ext' : (b.kind === 'wrong' ? 'wrong' : 'ok'); });
  function twin(i) { for (var j = 0; j < NB; j++) if (j !== i && B[j].src === B[i].src && B[j].idx === B[i].idx) return j; return -1; }
  var C1cache = ZB.map(T1), C3cache = ZB.map(T3), C2cache = {};
  function t2c(i, s) { var k = s.toFixed(2); if (!C2cache[k]) C2cache[k] = {}; if (!C2cache[k][i]) C2cache[k][i] = T2(ZB[i], s ? staleLab(s) : LAB0); return C2cache[k][i]; }
  var VERD = { ok: '정상', wrong: '인물 틀림', ext: '외부 그림', human: '사람에게', del: '지움', wait: '승인 대기', skip: '검사 못 함' };
  var VCOL = { ok: '#2f9e44', wrong: '#e8590c', ext: '#c9302c', human: '#2458d6', del: '#c3cbd3', wait: '#7a4fb5', skip: '#9aa5b1' };
  /* 작은 검수 에이전트 — 정해진 순서(상태 기계)로 도구를 부른다 */
  function runAgent(o) {
    o = Object.assign({ c: 0.75, L: 2, tau: 0.3, dedupe: true, judgeFirst: false, gate: true, budget: 1e9, mem: true, book: true, stale: 0 }, o || {});
    var st = new Array(NB).fill(null), why = new Array(NB).fill(''), conf = new Array(NB).fill(0), used = new Array(NB).fill(0), calls = 0, log = [], R = { found: 0, missed: 0, falseA: 0, human: 0, calls: 0, deleted: 0, badDel: 0, wait: 0, dupLeft: 0, skipped: 0, skipDef: 0, stages: 0 };
    function judge(i) { var tools = [function () { return C1cache[i]; }]; if (o.mem) tools.push(function () { return t2c(i, o.stale); }); if (o.book) tools.push(function () { return C3cache[i]; });
      var bel = [], q; for (var t = 0; t < Math.min(o.L, tools.length); t++) { if (calls >= o.budget) break; bel.push(tools[t]()); calls++; used[i]++;
        q = bel[0].map(function (_, k) { return bel.reduce(function (s, v) { return s + v[k]; }, 0) / bel.length; }); if (Math.max.apply(null, q) >= o.c) break; }
      if (!bel.length) { st[i] = 'skip'; return; }
      var mx = Math.max.apply(null, q), a = q.indexOf(mx); conf[i] = mx;
      if (mx < o.c) { st[i] = 'human'; why[i] = '확신 ' + mx.toFixed(2) + ' < ' + o.c; return; }
      st[i] = a === 7 ? 'ext' : (a === B[i].claimed ? 'ok' : 'wrong'); why[i] = a === 7 ? '외부 그림 쪽 ' + mx.toFixed(2) : KO[NM[a]] + ' ' + mx.toFixed(2); }
    function dedupe() { R.stages++; for (var i = 0; i < NB; i++) { calls++; for (var j = 0; j < i; j++) if (st[j] !== 'del' && st[j] !== 'wait' && DD[i][j] < o.tau) {
        if (o.gate) { st[i] = 'wait'; why[i] = j + '번과 거의 같음(거리 ' + DD[i][j].toFixed(2) + ')'; } else { st[i] = 'del'; why[i] = j + '번과 거의 같아 지움'; } break; } } }
    R.stages++;                                                     /* 1 받기 */
    if (o.dedupe && !o.judgeFirst) dedupe();                        /* 2 겹침 지우기 */
    R.stages++;                                                     /* 3 무리 짓기(판별기의 인물별 묶음) */
    R.stages++; for (var i = 0; i < NB; i++) if (st[i] !== 'del' && st[i] !== 'wait') judge(i);   /* 4 판별(애매하면 다시 보기) */
    if (o.dedupe && o.judgeFirst) dedupe();
    R.stages += 2;                                                  /* 5 불량 표시 · 6 보고 */
    for (var i = 0; i < NB; i++) {
      var s = st[i], t = TRUTH[i];
      if (s === 'del') { R.deleted++; if (twin(i) < 0) R.badDel++; continue; }
      if (s === 'wait') { R.wait++; continue; }
      if (s === 'skip') { R.skipped++; if (t !== 'ok') R.skipDef++; continue; }
      if (s === 'human') { R.human++; if (t !== 'ok') R.found++; continue; }
      if (t !== 'ok') { if (s !== 'ok') R.found++; else R.missed++; } else if (s !== 'ok') R.falseA++;
    }
    if (o.dedupe) { for (var i = 0; i < NB; i++) { var tw = twin(i); if (tw > i && st[i] !== 'del' && st[i] !== 'wait' && st[tw] !== 'del' && st[tw] !== 'wait') R.dupLeft++; } }
    else for (var i = 0; i < NB; i++) { var tw = twin(i); if (tw > i) R.dupLeft++; }
    R.calls = calls; R.st = st; R.why = why; R.conf = conf; R.used = used; return R;
  }
  var DEFECTS = TRUTH.filter(function (t) { return t !== 'ok'; }).length;
  function items(R, focus) { return B.map(function (b, i) { var s = R ? R.st[i] : null; return { p: to3(ZB[i]), img: b.src === 'a' ? CARD + D.file[b.idx] : MOS + D.refs.card[b.idx], card: i % 3 === 0 || (focus && focus.indexOf(i) >= 0), color: s ? VCOL[s] : '#9aa5b1', r: s === 'del' ? 2 : 4, op: s === 'del' ? 0.3 : 1, ring: focus && focus.indexOf(i) >= 0 ? '#e8590c' : null, title: i + '번 · ' + (s ? VERD[s] : '대기') }; }); }
  function legend() { return Object.keys(VERD).map(function (k) { return '<span style="color:' + VCOL[k] + '">●</span> ' + VERD[k]; }).join(' · '); }
  function summary(R) { return '불량 ' + DEFECTS + '장 중 찾음 <b>' + R.found + '</b> · 놓침 <b>' + R.missed + '</b> · 정상인데 불량 표시 <b>' + R.falseA + '</b> · 사람에게 넘김 <b>' + R.human + '</b> · 도구 부른 횟수 <b>' + R.calls + '</b>' + (R.skipped ? ' · 검사 못 한 불량 <b>' + R.skipDef + '</b>' : ''); }
  var S = {};

  /* 1부: 일 쪼개기 */
  S.c4_plan = function (host) {
    var g = scaffold(host, '검수 시험 묶음 80장(생성 에이전트가 이름표를 붙여 보낸 그림) — 단계를 켜고 끄고, 순서를 바꿔 본다'), o = { dedupe: true, judgeFirst: false }, gran = 1;
    function draw() { var R = runAgent(o); g.sp.items = items(R); g.sp.render();
      var hand = 6 * gran, time = R.calls + 10 * hand;
      g.out.innerHTML = '흐름: 받기 → ' + (o.dedupe ? (o.judgeFirst ? '' : '겹침 지우기 → ') : '') + '무리 짓기 → 판별' + (o.dedupe && o.judgeFirst ? ' → 겹침 지우기' : '') + ' → 불량 표시 → 보고<br>' + summary(R) +
        '<br>겹친 채 보고된 쌍 <b>' + R.dupLeft + '</b> · 승인 대기(겹침) <b>' + R.wait + '</b> · 단계를 넘길 때마다 쓰는 넘김 메모 <b>' + hand + '</b>번 · 걸린 시간(도구 1 + 넘김 10, 예시값) <b>' + time + '</b><br><span class="small">' + legend() + '</span>'; }
    chk(g.ctl, '겹침 지우기 단계', true, function (v) { o.dedupe = v; draw(); });
    sel(g.ctl, '순서', [['0', '겹침 지우기 → 판별'], ['1', '판별 → 겹침 지우기']], '0', function (v) { o.judgeFirst = v === '1'; draw(); });
    rng(g.ctl, '한 단계를 몇 조각으로', 1, 6, 1, 1, function (x) { gran = x; draw(); }); draw();
  };
  /* 2부: 도구 부르기 */
  S.c4_tools = function (host) {
    var g = scaffold(host, '같은 80장을 도구 하나만으로 볼 때 — 각 도구가 잘하는 일과 틀리는 일'), t = '0';
    var TOOLS = [['0', '판별기만(일곱 인물 중 누구)'], ['1', '외부 그림 검출기만(점수 0.5 넘으면 외부)'], ['2', '과거 검수 기록만(이웃 5장)'], ['3', '설정집만(인물별 기준 모습)']];
    function draw() { var st = [], cnt = { wrong: [0, 0, 0], ext: [0, 0, 0] }, fa = 0;
      for (var i = 0; i < NB; i++) { var v, s;
        if (t === '0') { var p = nnP(ZB[i]), a = p.indexOf(Math.max.apply(null, p)); s = a === B[i].claimed ? 'ok' : 'wrong'; }
        else if (t === '1') s = detP(ZB[i]) > 0.5 ? 'ext' : 'ok';
        else { v = t === '2' ? t2c(i, 0) : C3cache[i]; var a2 = v.indexOf(Math.max.apply(null, v)); s = a2 === 7 ? 'ext' : (a2 === B[i].claimed ? 'ok' : 'wrong'); }
        st.push(s); var tr = TRUTH[i]; if (tr === 'ok') { if (s !== 'ok') fa++; } else cnt[tr][s === tr ? 0 : (s === 'ok' ? 2 : 1)]++; }
      g.sp.items = items({ st: st }); g.sp.render();
      g.out.innerHTML = TOOLS[+t][1] + '<br>인물 틀림 8장: 맞게 \'인물 틀림\' <b>' + cnt.wrong[0] + '</b> · 다른 불량으로 <b>' + cnt.wrong[1] + '</b> · 놓침 <b>' + cnt.wrong[2] + '</b><br>외부 그림 8장: 맞게 \'외부 그림\' <b>' + cnt.ext[0] + '</b> · 다른 불량으로 <b>' + cnt.ext[1] + '</b> · 놓침 <b>' + cnt.ext[2] + '</b><br>정상 64장(사본 포함) 중 불량 표시 <b>' + fa + '</b><br>' +
        '<span class="small">도구 설명서 — 판별기: 넣는 것 특징 16개, 나오는 것 일곱 인물 확률 · 검출기: 특징 16개 → 외부 그림 점수 · 과거 기록: 특징 16개 → 가장 가까운 5장의 이름표와 거리 · 설정집: 특징 16개 → 인물별 기준 모습까지 거리 · 지문 도구: 두 그림 → 거리(겹침 판단)</span>'; }
    sel(g.ctl, '도구', TOOLS, '0', function (v) { t = v; draw(); }); draw();
  };
  /* 3부: 생각 · 행동 · 관찰 고리 */
  S.c4_loop = function (host) {
    var g = scaffold(host, '확신이 기준보다 낮으면 다른 도구로 다시 본다 — 최대 횟수를 넘으면 사람에게'), c = 0.75, L = 1, pick = 0;
    function draw() { var R = runAgent({ c: c, L: L }), amb = []; for (var i = 0; i < NB; i++) if (R.used[i] > 1 || R.st[i] === 'human') amb.push(i);
      if (pick >= amb.length) pick = 0; var i0 = amb.length ? amb[pick] : 0;
      g.sp.items = items(R, [i0]); g.sp.render();
      var tr = []; [C1cache[i0], t2c(i0, 0), C3cache[i0]].slice(0, Math.max(1, Math.min(L, R.used[i0] || 1))).forEach(function (v, k) { var a = v.indexOf(Math.max.apply(null, v)); tr.push('생각 ' + (k + 1) + ': ' + (k ? '아직 애매하다 → ' : '') + TNAME[k] + ' 부르기 → 관찰: ' + (a === 7 ? '외부 그림' : KO[NM[a]]) + ' ' + Math.max.apply(null, v).toFixed(2)); });
      g.out.innerHTML = '확신 기준 ' + c + ' · 최대 ' + L + '번 보기 → ' + summary(R) + '<br><b>' + i0 + '번 그림의 고리</b>(붙어 온 이름표: ' + KO[NM[B[i0].claimed]] + ')<br>' + tr.join('<br>') + '<br>→ 판정: <b>' + VERD[R.st[i0]] + '</b> (' + R.why[i0] + ')';
      g.grid.innerHTML = ''; }
    rng(g.ctl, '확신 기준', 0.5, 0.95, 0.05, c, function (x) { c = x; draw(); }); rng(g.ctl, '최대 보기 횟수', 1, 3, 1, L, function (x) { L = x; draw(); }); btn(g.ctl, '다른 애매한 그림', function () { pick++; draw(); }); draw();
  };
  /* 4부: 기억 */
  function t2alone(s) { var k = 0; for (var i = 0; i < NB; i++) if (TRUTH[i] === 'ok') { var v = t2c(i, s), a = v.indexOf(Math.max.apply(null, v)); if (a === B[i].claimed) k++; } return k; }
  S.c4_memory = function (host) {
    var g = scaffold(host, '과거 검수 기록과 설정집을 꺼내 쓰면 사람에게 넘길 그림이 줄어든다 — 기록이 낡으면?'), mem = true, book = true, stale = 0;
    function draw() { var R = runAgent({ c: 0.75, L: 3, mem: mem, book: book, stale: stale }); g.sp.items = items(R); g.sp.render();
      g.out.innerHTML = '확신 기준 0.75 · 최대 3번 보기 · 과거 기록 ' + (mem ? '씀' : '안 씀') + ' · 설정집 ' + (book ? '씀' : '안 씀') + ' · 기록 속 틀린 이름표 비율 ' + Math.round(stale * 100) + '%<br>' + summary(R) + '<br>과거 기록 혼자 판단할 때 — 정상 64장 중 붙어 온 이름표와 같은 인물로 본 그림 <b>' + t2alone(stale) + '</b>장'; }
    chk(g.ctl, '과거 검수 기록', true, function (v) { mem = v; draw(); }); chk(g.ctl, '설정집', true, function (v) { book = v; draw(); });
    rng(g.ctl, '기록 속 틀린 이름표 비율', 0, 0.6, 0.1, 0, function (x) { stale = x; draw(); }); btn(g.ctl, '낡은 기록 고치기', function () { stale = 0; g.ctl.querySelectorAll('input[type=range]')[0].value = 0; g.ctl.querySelectorAll('label b')[0].textContent = '0'; draw(); }); draw();
  };
  /* 5부: 사람이 승인하는 곳 */
  S.c4_approve = function (host) {
    var g = scaffold(host, '겹침 지우기는 되돌릴 수 없다 — 지문 거리 기준과 승인 멈춤, 도구 호출 한도'), tau = 0.3, gate = false, budget = 200;
    function draw() { var R = runAgent({ tau: tau, gate: gate, budget: budget }); g.sp.items = items(R); g.sp.render();
      g.out.innerHTML = '겹침 기준(지문 거리) ' + tau + ' · 승인 멈춤 ' + (gate ? '켬' : '끔') + ' · 도구 호출 한도 ' + budget + '<br>' +
        (gate ? '승인 대기 <b>' + R.wait + '</b>장(사람이 보고 지움)' : '바로 지운 그림 <b>' + R.deleted + '</b>장 · 그중 <b>지우면 안 되는 그림 ' + R.badDel + '</b>장(쌍둥이가 없는 그림)') +
        ' · 한도에 걸려 검사 못 한 그림 <b>' + R.skipped + '</b>장<br>' + summary(R) + '<br><span class="small">승인 기록: ' + (gate ? R.wait + '건을 사람이 확인 — 기록에 남김' : '없음') + '</span>'; }
    rng(g.ctl, '겹침 기준', 0.05, 1.0, 0.05, tau, function (x) { tau = x; draw(); }); chk(g.ctl, '지우기 전에 승인 받기', false, function (v) { gate = v; draw(); });
    rng(g.ctl, '도구 호출 한도', 80, 200, 10, budget, function (x) { budget = x; draw(); }); draw();
  };
  /* 6부: 생성 에이전트와 주고받기 */
  var TEIDX = []; for (var i = 0; i < n; i++) if (TE[i]) TEIDX.push(i);
  var SELF = null;
  function selfCheck() { if (SELF) return SELF; var r = { claimWrong: 0, sameModel: 0, otherTool: 0, both: 0 };
    TEIDX.forEach(function (i) { var p = nnP(Z[i]), cl = p.indexOf(Math.max.apply(null, p)); if (cl === Y[i]) return; r.claimWrong++;
      var v = T2(Z[i], LAB0).slice(0, 7), k = v.indexOf(Math.max.apply(null, v)); if (k !== cl) r.otherTool++; }); r.n = TEIDX.length; SELF = r; return r; }
  S.c4_handoff = function (host) {
    var g = scaffold(host, '생성 에이전트가 보낸 80장 → 검수 → 넘김 문서와 고칠 점을 돌려보낸다'), checker = '0';
    function draw() { var R = runAgent({ c: 0.75, L: 2, gate: true }); g.sp.items = items(R); g.sp.render();
      var rows = []; for (var i = 0; i < NB && rows.length < 6; i++) if (R.st[i] !== 'ok') { var b = B[i], fix = { wrong: KO[NM[b.claimed]] + '라고 했지만 ' + R.why[i].split(' ')[0] + '(으)로 보임 → ' + KO[NM[b.claimed]] + '의 설정집 특징을 넣어 다시 그리기', ext: '우리 인물이 아닌 그림 → 설정집 첨부를 확인하고 다시 그리기', human: '판단 보류 → 사람이 확인', wait: '앞 그림과 거의 같음 → 사람이 지울지 정함' }[R.st[i]] || '';
        rows.push('<tr><td>' + i + '</td><td>' + KO[NM[b.claimed]] + '</td><td>' + VERD[R.st[i]] + '</td><td>' + R.why[i] + '</td><td>' + fix + '</td></tr>'); }
      var sc = selfCheck();
      g.out.innerHTML = '<b>넘김 문서</b>(앞 6줄) — 번호 · 붙어 온 이름표 · 판정 · 근거 · 고칠 점<table class="tbl"><tr><th>번호</th><th>이름표</th><th>판정</th><th>근거</th><th>고칠 점(말로 돌려보내기)</th></tr>' + rows.join('') + '</table>' +
        '<b>같은 실수를 놓치는 경우</b> — 시험 그림 ' + sc.n + '장에서, 만드는 쪽이 판별기의 답을 그대로 이름표로 붙였다고 하면 틀린 이름표 <b>' + sc.claimWrong + '</b>장. ' +
        (checker === '0' ? '같은 판별기로 검수하면 찾는 수 <b>0</b>장(같은 눈은 같은 실수를 못 본다).' : checker === '1' ? '다른 도구(과거 기록, 이웃 5장)로 검수하면 찾는 수 <b>' + sc.otherTool + '</b>장.' : '사람이 마지막에 보면 <b>' + sc.claimWrong + '</b>장 모두(사람이 맞다고 가정한 모의 실험).'); }
    sel(g.ctl, '검수하는 쪽', [['0', '같은 판별기'], ['1', '다른 도구(과거 기록)'], ['2', '사람이 마지막에']], '0', function (v) { checker = v; draw(); }); draw();
  };
  /* 연습장 */
  S.c4_bench = function (host) {
    var wrap = el('div', null, 'bench'); host.appendChild(wrap); var done = {};
    function board(title, goal, color) { var b = el('section', null, 'wb ' + color); b.appendChild(el('h3', title)); b.appendChild(el('p', goal, 'goal')); var ctl = el('div', null, 'ctl'), out = el('div', null, 'out'); b.appendChild(ctl); b.appendChild(out); wrap.appendChild(b); return { ctl: ctl, out: out, b: b }; }
    function pass(key, ok, out, msg) { if (ok) done[key] = 1; else delete done[key]; out.innerHTML += '<br>' + (ok ? '<b class="pass">합격</b> ' : '<b class="fail">아직</b> ') + msg; var m = document.getElementById('bench-sum'); if (m) m.textContent = Object.keys(done).length + '/4'; }
    /* 1 흐름 설계대 */
    var A = board('1. 흐름 설계대', '단계 카드 여섯 장을 순서대로 놓기 — 꼭 필요한 단계 6개, 순서 오류 0', 'blue');
    var CARDS = [['in', '받기'], ['dup', '겹침 지우기'], ['grp', '무리 짓기'], ['jud', '판별'], ['mark', '불량 표시'], ['rep', '보고'], ['delall', '애매하면 모두 지우기'], ['pub', '바로 공개']];
    var slot = ['delall', 'pub', 'in', 'jud', 'rep', 'mark'], tA = false;
    var RULES = [['in', 'dup', '받기 다음에 겹침 지우기'], ['dup', 'jud', '겹침을 지운 뒤 판별'], ['dup', 'grp', '겹침을 지운 뒤 무리 짓기'], ['jud', 'mark', '판별 뒤에 불량 표시'], ['grp', 'rep', '무리 짓기 뒤에 보고'], ['mark', 'rep', '불량 표시 뒤에 보고']];
    function drawA() { var pos = {}; slot.forEach(function (s, k) { if (pos[s] == null) pos[s] = k; }); var need = ['in', 'dup', 'grp', 'jud', 'mark', 'rep'], lack = need.filter(function (s) { return pos[s] == null; }), bad = slot.filter(function (s) { return need.indexOf(s) < 0; }),
        err = RULES.filter(function (r) { return pos[r[0]] != null && pos[r[1]] != null && pos[r[0]] > pos[r[1]]; });
      A.out.innerHTML = slot.map(function (s) { return CARDS.filter(function (c) { return c[0] === s; })[0][1]; }).join(' → ') + '<br>빠진 단계 <b>' + lack.length + '</b> · 넣으면 안 되는 카드 <b>' + bad.length + '</b> · 순서 오류 <b>' + err.length + '</b>' + (err.length ? ' (' + err.map(function (r) { return r[2]; }).join(', ') + ')' : '');
      pass('a', tA && !lack.length && !bad.length && !err.length, A.out, '기준: 필수 6개 · 순서 오류 0'); }
    slot.forEach(function (s, k) { sel(A.ctl, (k + 1) + '번째', CARDS, s, function (v) { slot[k] = v; tA = true; drawA(); }); }); drawA();
    /* 2 도구 상자 */
    var Bx = board('2. 도구 상자', '상황마다 맞는 도구 고르기 — 8문제 중 7', 'blue');
    var TOOLS = [['fp', '지문 도구'], ['nn', '판별기'], ['det', '외부 그림 검출기'], ['mem', '과거 검수 기록'], ['book', '설정집'], ['hum', '사람에게 묻기']];
    var Q = [['같은 그림이 두 번 들어온 것 같다', 'fp'], ['이 그림이 일곱 인물 중 누구인가', 'nn'], ['우리 인물이 아닌 그림이 섞였는지', 'det'], ['판별기 확신이 0.55로 애매하다 — 비슷한 예전 그림은 뭐라고 했나', 'mem'],
      ['모아의 리본이 왼쪽 귀 위에 있는지(기준 모습과 비교)', 'book'], ['겹친 그림 12장을 지워도 되는지', 'hum'], ['예전에 같은 실수를 어떻게 처리했는지', 'mem'], ['검수 통과분을 공개해도 되는지', 'hum']];
    var ans = Q.map(function () { return 'nn'; }), tB = false;
    function drawB() { var ok = Q.filter(function (q, k) { return ans[k] === q[1]; }).length; Bx.out.innerHTML = '맞힌 문제 <b>' + ok + '/8</b>'; pass('b', tB && ok >= 7, Bx.out, '기준: 7개 이상'); }
    Q.forEach(function (q, k) { sel(Bx.ctl, (k + 1) + '. ' + q[0], TOOLS, 'nn', function (v) { ans[k] = v; tB = true; drawB(); }); }); drawB();
    /* 3 고리 시뮬레이터 */
    var C = board('3. 고리 시뮬레이터', '멈춤 조건(확신 기준 · 최대 보기 횟수) 정하기 — 불량 16장을 모두 찾고, 정상인데 불량 표시 2장 이하, 사람에게 넘김 12장 이하, 도구 호출 180번 이하', 'blue'), cC = 0.5, LC = 1, tC = false;
    function drawC() { var R = runAgent({ c: cC, L: LC }); C.out.innerHTML = '확신 기준 ' + cC + ' · 최대 ' + LC + '번 → ' + summary(R);
      pass('c', tC && R.missed === 0 && R.found === DEFECTS && R.falseA <= 2 && R.human <= 12 && R.calls <= 180, C.out, '기준: 놓침 0 · 오표시 ≤ 2 · 사람 ≤ 12 · 호출 ≤ 180'); }
    rng(C.ctl, '확신 기준', 0.5, 0.95, 0.05, 0.5, function (x) { cC = x; tC = true; drawC(); }); rng(C.ctl, '최대 보기 횟수', 1, 3, 1, 1, function (x) { LC = x; tC = true; drawC(); }); drawC();
    /* 4 승인 데스크 */
    var E = board('4. 승인 데스크', '사람의 승인을 받고 멈출 단계를 표시 — 되돌릴 수 없는 단계는 모두, 되돌릴 수 있는 단계는 표시하지 않기(멈춤이 많으면 느려진다)', 'blue'), tE = false;
    var ACT = [['특징 계산', 0], ['판별기 부르기', 0], ['겹친 그림 지우기', 1], ['의심 그림에 표시 붙이기', 0], ['검수 통과분 공개', 1], ['보고서 초안 쓰기', 0], ['생성 에이전트에 원본 폐기 지시', 1], ['검수 기록 남기기', 0]], mark = ACT.map(function () { return 0; });
    function drawE() { var miss = ACT.filter(function (a, k) { return a[1] && !mark[k]; }).length, extra = ACT.filter(function (a, k) { return !a[1] && mark[k]; }).length;
      E.out.innerHTML = '표시 안 한 되돌릴 수 없는 단계 <b>' + miss + '</b> · 괜히 멈추는 단계 <b>' + extra + '</b>'; pass('d', tE && !miss && !extra, E.out, '기준: 0 · 0'); }
    ACT.forEach(function (a, k) { chk(E.ctl, a[0], false, function (v) { mark[k] = v ? 1 : 0; tE = true; drawE(); }); }); drawE();
    wrap.insertBefore(el('p', '합격한 작업대: <b id="bench-sum">0/4</b>', 'small'), wrap.firstChild);
  };
  document.querySelectorAll('[data-scene]').forEach(function (h) { var f = S[h.dataset.scene]; if (f) f(h); });
})();
