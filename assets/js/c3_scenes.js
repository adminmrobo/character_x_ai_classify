/* 분류편 3 · 강화학습 — 무엇부터 물어보고, 어떤 순서로 검수할까. 새로 작성. 자료: C2(특징·판별기), C3(빌드 때 실험) */
(function () {
  var D = C2, Z = D.z, Y = D.y, n = D.n, TE = D.te, NM = D.names, CARD = '../../assets/cards_a/', MOS = '../../assets/refs_mosaic/';
  var KO = { haru: '하루', sia: '시아', moa: '모아', doctor: '박사', fly: '초파리', bot: '주판봇', judges: '평가단' };
  var COL = { haru: '#e86fa0', sia: '#2b2f3a', moa: '#c9a77a', doctor: '#0f8f84', fly: '#2458d6', bot: '#b08900', judges: '#7a4fb5' };
  var lo = [9, 9, 9], hi = [-9, -9, -9]; Z.forEach(function (z) { for (var j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], z[j]); hi[j] = Math.max(hi[j], z[j]); } });
  function to3(z) { return [0, 1, 2].map(function (j) { return Math.max(-1.3, Math.min(1.3, ((z[j] - lo[j]) / (hi[j] - lo[j]) - 0.5) * 1.8)); }); }
  var P3 = Z.map(to3);
  function el(t, h, c) { var e = document.createElement(t); if (h != null) e.innerHTML = h; if (c) e.className = c; return e; }
  function scaffold(host, label, axes) { var box = el('div'), ctl = el('div', null, 'ctl'), out = el('div', null, 'out'), grid = el('div', null, 'grid'); host.appendChild(box); host.appendChild(ctl); host.appendChild(out); host.appendChild(grid);
    return { sp: new Space3D(box, { axes: axes || ['특징 축 1', '특징 축 2', '특징 축 3'], label: label }), ctl: ctl, out: out, grid: grid }; }
  function btn(ctl, label, f) { var b = el('button', label); b.type = 'button'; b.addEventListener('click', f); ctl.appendChild(b); return b; }
  function sel(ctl, label, opts, v0, f) { var l = el('label', label + ' '), s = el('select'); opts.forEach(function (o) { var op = el('option', o[1]); op.value = o[0]; if (String(o[0]) === String(v0)) op.selected = true; s.appendChild(op); }); s.addEventListener('change', function () { f(s.value); }); l.appendChild(s); ctl.appendChild(l); return s; }
  function rng(ctl, label, a, b, step, v0, f) { var l = el('label', label + ' '), r = el('input'), v = el('b', String(v0)); r.type = 'range'; r.min = a; r.max = b; r.step = step; r.value = v0; r.addEventListener('input', function () { v.textContent = r.value; f(+r.value); }); l.appendChild(r); l.appendChild(v); ctl.appendChild(l); return r; }
  function pct(x) { return (x * 100).toFixed(1) + '%'; }
  function mrng(seed) { var a = (seed * 2654435761) >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var TRI = [], TEI = []; for (var i = 0; i < n; i++) (TE[i] ? TEI : TRI).push(i);
  /* 페이지 안의 가벼운 학습기: 무리 중심(평균)과의 거리 → 확률(소프트맥스). 빌드 때 곡선은 로지스틱 회귀 */
  function centroids(lab) { var C = [], cnt = []; for (var c = 0; c < 7; c++) { C.push(new Array(16).fill(0)); cnt.push(0); } lab.forEach(function (i) { cnt[Y[i]]++; for (var j = 0; j < 16; j++) C[Y[i]][j] += Z[i][j]; });
    return C.map(function (v, c) { return cnt[c] ? v.map(function (x) { return x / cnt[c]; }) : null; }); }
  function probsC(C, z) { var s = C.map(function (c) { if (!c) return -1e9; var d = 0; for (var j = 0; j < 16; j++) d += (z[j] - c[j]) * (z[j] - c[j]); return -d / 2; }), m = Math.max.apply(null, s), e = s.map(function (v) { return Math.exp(v - m); }), T = e.reduce(function (a, b) { return a + b; }, 0); return e.map(function (v) { return v / T; }); }
  function accC(C) { var ok = 0; TEI.forEach(function (i) { var p = probsC(C, Z[i]); if (p.indexOf(Math.max.apply(null, p)) === Y[i]) ok++; }); return ok / TEI.length; }
  function margin(p) { var s = p.slice().sort(function (a, b) { return b - a; }); return s[0] - s[1]; }
  function seedLab(seed) { var r = mrng(seed), lab = []; for (var c = 0; c < 7; c++) { var pool = TRI.filter(function (i) { return Y[i] === c; }); while (lab.filter(function (i) { return Y[i] === c; }).length < 2) { var k = pool[Math.floor(r() * pool.length)]; if (lab.indexOf(k) < 0) lab.push(k); } } return lab; }
  function activeRun(strategy, budget, seed, eps) { var r = mrng(seed + 7), lab = seedLab(seed), labSet = {}; lab.forEach(function (i) { labSet[i] = 1; }); var C = centroids(lab), curve = [accC(C)], picks = [];
    for (var q = 0; q < budget; q++) { var pool = TRI.filter(function (i) { return !labSet[i]; }), pick;
      if (strategy === 'random' || (strategy === 'eps' && r() < eps)) pick = pool[Math.floor(r() * pool.length)];
      else { var best = 9; pool.forEach(function (i) { var mg = margin(probsC(C, Z[i])); if (mg < best) { best = mg; pick = i; } }); }
      lab.push(pick); labSet[pick] = 1; picks.push(pick); C = centroids(lab); curve.push(accC(C)); }
    return { curve: curve, picks: picks, lab: lab }; }
  function svgCurves(series, w, h, ymin) { var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;max-width:' + w + 'px;background:#fff">', mx = series[0].v.length - 1;
    series.forEach(function (sr) { s += '<polyline fill="none" stroke="' + sr.c + '" stroke-width="2.5" points="' + sr.v.map(function (v, k) { return (30 + k / mx * (w - 40)).toFixed(1) + ',' + (h - 20 - (v - ymin) / (1 - ymin) * (h - 30)).toFixed(1); }).join(' ') + '"/>'; });
    s += '<line x1="30" y1="' + (h - 20) + '" x2="' + (w - 10) + '" y2="' + (h - 20) + '" stroke="#9aa5b1"/><text x="30" y="' + (h - 4) + '" font-size="11">0</text><text x="' + (w - 40) + '" y="' + (h - 4) + '" font-size="11">물은 수 →</text>';
    return s + '</svg>' + series.map(function (sr) { return '<span style="color:' + sr.c + '">■</span> ' + sr.name; }).join(' · '); }
  var S = {};

  /* 1부: 상태 · 행동 · 보상 */
  S.c3_mdp = function (host) {
    var g = scaffold(host, '처음엔 14장(인물마다 2장)만 이름표가 있다. 한 장 물을 때마다 판별기가 바뀐다'), run = null, q = 0, seed = 1;
    function reset() { run = activeRun('random', 30, seed, 0); q = 0; draw(); }
    function draw() { var lab = run.lab.slice(0, 14 + q), set = {}; lab.forEach(function (i) { set[i] = 1; }); var newest = q ? run.picks[q - 1] : -1;
      g.sp.items = Z.map(function (z, i) { return { p: P3[i], img: CARD + D.file[i], card: !!set[i], color: set[i] ? COL[NM[Y[i]]] : '#dfe4ea', r: set[i] ? 4 : 2, op: set[i] ? 1 : 0.35, ring: i === newest ? '#e8590c' : null }; }); g.sp.render();
      var acc = run.curve[q], prev = q ? run.curve[q - 1] : null;
      g.out.innerHTML = '상태: 이름표 있는 그림 <b>' + (14 + q) + '</b>장 · 행동: 무작위로 한 장 묻기 · 보상: 시험 정확도가 바뀐 만큼 ' + (prev == null ? '—' : '<b>' + ((acc - prev) * 100 >= 0 ? '+' : '') + ((acc - prev) * 100).toFixed(1) + '점</b>') +
        '<br>지금 시험 정확도 <b>' + pct(acc) + '</b> (페이지 안 가벼운 학습기: 무리 평균과의 거리) — 지도학습은 정답을 받지만, 여기서는 "이 행동이 얼마나 좋았나"라는 점수만 받습니다.'; }
    btn(g.ctl, '한 장 묻기', function () { if (q < 30) { q++; draw(); } }); btn(g.ctl, '다섯 장', function () { q = Math.min(30, q + 5); draw(); }); btn(g.ctl, '처음부터', function () { seed++; reset(); }); reset();
  };
  /* 2부: 탐험과 활용 — 슬롯머신 */
  function bandit(p, eps, T, seed, ucb) { var r = mrng(seed), cnt = [0, 0, 0], sum = [0, 0, 0], best = p.indexOf(Math.max.apply(null, p)), hit = 0, tot = 0, hist = [];
    for (var t = 0; t < T; t++) { var a; if (ucb) { a = cnt.indexOf(0); if (a < 0) { var sc = cnt.map(function (c, k) { return sum[k] / c + Math.sqrt(2 * Math.log(t + 1) / c); }); a = sc.indexOf(Math.max.apply(null, sc)); } }
      else if (r() < eps || cnt.every(function (c) { return c === 0; })) a = Math.floor(r() * 3); else { var mean = cnt.map(function (c, k) { return c ? sum[k] / c : 0; }); a = mean.indexOf(Math.max.apply(null, mean)); }
      var rw = r() < p[a] ? 1 : 0; cnt[a]++; sum[a] += rw; tot += rw; if (a === best) hit++; hist.push(a); }
    return { cnt: cnt, sum: sum, hit: hit / T, tot: tot, hist: hist }; }
  var ARMS = [['expression', '표정 그림'], ['sheet', '설정 시트'], ['motion', '동작 그림']], AP = ARMS.map(function (a) { return C3.arms[a[0]]; });
  S.c3_bandit = function (host) {
    var g = scaffold(host, '레버 세 개(그림 종류) — 어느 종류에서 물어봐야 배울 거리가 많을까'), eps = 0.1, ucb = false, seed = 1, T = 100;
    function draw() { var b = bandit(AP, eps, T, seed, ucb), items = [], k = 0;
      b.hist.forEach(function (a, t) { items.push({ p: [(a - 1) * 0.8, -0.9 + t / T * 1.8, 0], card: false, color: ['#e86fa0', '#0f8f84', '#2458d6'][a], r: 3, op: 0.8 }); }); g.sp.items = items; g.sp.render();
      g.out.innerHTML = '숨은 보상 확률(처음 판별기가 틀리는 비율, 실제 계산): ' + ARMS.map(function (a, i) { return a[1] + ' ' + AP[i].toFixed(3); }).join(' · ') +
        '<br>' + (ucb ? '덜 골라 본 레버에 가산점(UCB)' : 'ε = ' + eps + ' — 열 번 중 ' + Math.round(eps * 10) + '번은 아무 레버나') + ' · 100번 중 가장 좋은 레버(설정 시트) <b>' + pct(b.hit) + '</b> · 고른 횟수 ' + ARMS.map(function (a, i) { return a[1] + ' ' + b.cnt[i]; }).join(' · ') + ' · 보상 합 ' + b.tot +
        '<br>그림: 세로 = 차례(아래에서 위로), 가로 = 고른 레버. ε = 0이면 처음 운 좋던 레버만 계속 당길 수 있습니다.'; }
    rng(g.ctl, 'ε(새 시도 비율)', 0, 1, 0.05, eps, function (x) { eps = x; ucb = false; draw(); }); btn(g.ctl, 'UCB로', function () { ucb = true; draw(); }); btn(g.ctl, '다른 씨앗', function () { seed++; draw(); }); draw();
  };
  /* 3부: 헷갈리는 것부터 */
  S.c3_uncertain = function (host) {
    var g = scaffold(host, '판별기가 가장 망설이는 그림(1등과 2등 확률이 비슷한 그림)부터 묻는다'), st = 'uncertain', bud = 40, seed = 1;
    function draw() { var a = activeRun('random', bud, seed, 0), b = activeRun('uncertain', bud, seed, 0), run = st === 'random' ? a : b, set = {}; run.picks.forEach(function (i) { set[i] = 1; });
      g.sp.items = Z.map(function (z, i) { return { p: P3[i], img: CARD + D.file[i], card: !!set[i], color: set[i] ? '#e8590c' : COL[NM[Y[i]]], r: set[i] ? 4 : 2, op: set[i] ? 1 : 0.3 }; }); g.sp.render();
      g.grid.innerHTML = '<div style="width:100%">' + svgCurves([{ name: '무작위', c: '#9aa5b1', v: a.curve }, { name: '헷갈리는 것부터', c: '#e8590c', v: b.curve }], 520, 170, 0.5) + '</div>';
      var cv = C3.curves; g.out.innerHTML = '페이지 안 실험(씨앗 ' + seed + ', ' + bud + '번): 무작위 ' + pct(a.curve[bud]) + ' · 헷갈리는 것부터 <b>' + pct(b.curve[bud]) + '</b>' +
        '<br>빌드 때 로지스틱 회귀·씨앗 20개 평균: 20번 물으면 무작위 ' + pct(cv.random[4]) + ' · 헷갈리는 것부터 ' + pct(cv.uncertain[4]) + ' — 전체 이름표(1,013장)의 95%(' + pct(C3.target) + ')까지 헷갈리는 것부터는 ' + C3.need.uncertain + '번, 무작위는 120번 안에 닿지 못함' +
        '<br>주황 카드 = 물어본 그림. 헷갈리는 것만 쫓으면 경계에 몰린 그림과 이상한 그림이 많이 모입니다.'; }
    sel(g.ctl, '지도에 보일 전략', [['uncertain', '헷갈리는 것부터'], ['random', '무작위']], st, function (v) { st = v; draw(); }); sel(g.ctl, '질문 수', [[20, 20], [40, 40], [60, 60]], bud, function (v) { bud = +v; draw(); }); btn(g.ctl, '다른 씨앗', function () { seed++; draw(); }); draw();
  };
  /* 4부: 나중 보상과 할인율 */
  S.c3_discount = function (host) {
    var g = scaffold(host, '보상이 몇 걸음 뒤에 온다면 — 지금 가치 = 보상 × γ^걸음', ['걸음', '지금 가치', '']), Rw = 10, gm = 0.9, k = 3;
    function draw() { var items = []; for (var t = 0; t <= 10; t++) items.push({ p: [-0.9 + t * 0.18, -0.9 + Math.pow(gm, t) * 1.8, 0], card: false, color: t === k ? '#e8590c' : '#2458d6', r: t === k ? 7 : 4, op: 1 }); g.sp.items = items; g.sp.render();
      g.out.innerHTML = '보상 ' + Rw + '이 ' + k + '걸음 뒤에 오면 지금 가치 = ' + Rw + ' × ' + gm + '<sup>' + k + '</sup> = <b>' + (Rw * Math.pow(gm, k)).toFixed(2) + '</b>' +
        '<br>손 계산: 10 × 0.9³ = 10 × 0.729 = 7.29 · 10 × 0.5³ = 10 × 0.125 = 1.25. γ가 크면 멀리 보고, 작으면 눈앞의 보상만 봅니다. 오늘 물은 그림이 다음 주 판별기를 키우는 몫도 이렇게 셉니다.'; }
    rng(g.ctl, '할인율 γ', 0.1, 1, 0.05, gm, function (x) { gm = x; draw(); }); rng(g.ctl, '걸음 수', 0, 10, 1, k, function (x) { k = x; draw(); }); draw();
  };
  /* 5부: 검수 순서 배우기 — Q-러닝 */
  var ROWS = [['suspect', '실패 의심'], ['unsure', '애매'], ['clean', '깨끗']];
  var FAIL = { suspect: 6, unsure: 3, clean: 1 }, PER = 50;   // 검수할 150장 중 숨은 실패 10장(검출기 점수 줄별 실제 비율 0.86 · 0.55 · 0.049에 맞춰 나눔)
  function qlearn(episodes, gamma, eps, seed) { var r = mrng(seed), Q = {}, hist = [];
    function key(done) { return done.join(''); } function get(s, a) { return (Q[s] && Q[s][a]) || 0; }
    for (var e = 0; e < episodes; e++) { var done = [0, 0, 0], ret = 0, t = 0;
      while (done.indexOf(0) >= 0) { var s = key(done), cand = [0, 1, 2].filter(function (a) { return !done[a]; }), a;
        if (r() < eps) a = cand[Math.floor(r() * cand.length)]; else { a = cand[0]; cand.forEach(function (c) { if (get(s, c) > get(s, a)) a = c; }); }
        var rw = 0; for (var k = 0; k < FAIL[ROWS[a][0]]; k++) if (r() < 0.9) rw++;   /* 한 줄을 다 보면 그 줄의 실패를 대부분(90%) 찾는다 */
        var nd = done.slice(); nd[a] = 1; var ns = key(nd), nb = [0, 1, 2].filter(function (x) { return !nd[x]; }).reduce(function (m, x) { return Math.max(m, get(ns, x)); }, 0);
        Q[s] = Q[s] || {}; Q[s][a] = get(s, a) + 0.1 * (rw + gamma * nb - get(s, a)); ret += Math.pow(gamma, t) * rw; done = nd; t++; }
      hist.push(ret); }
    return { Q: Q, hist: hist }; }
  function greedyOrder(Q) { if (!Q['000'] || Object.keys(Q['000']).length === 0) return null; var done = [0, 0, 0], order = []; while (order.length < 3) { var s = done.join(''), cand = [0, 1, 2].filter(function (a) { return !done[a]; }), a = cand[0]; cand.forEach(function (c) { if (((Q[s] || {})[c] || 0) > ((Q[s] || {})[a] || 0)) a = c; }); order.push(a); done[a] = 1; } return order; }
  S.c3_q = function (host) {
    var g = scaffold(host, '검수할 150장을 세 줄(검출기 점수)로 나눴다. 어느 줄부터 볼지 해 보면서 배운다', ['줄', '에피소드', 'Q 값']), ep = 0, seed = 1;
    function draw() { var res = qlearn(ep, 0.9, 0.2, seed), Q = res.Q['000'] || {}, ord = greedyOrder(res.Q), items = [];
      [0, 1, 2].forEach(function (a) { items.push({ p: [(a - 1) * 0.8, -0.9 + Math.min(1.8, (Q[a] || 0) / 12 * 1.8), 0], card: false, color: ['#c9302c', '#e8590c', '#0f8f84'][a], r: 9, op: 1 }); }); g.sp.items = items; g.sp.render();
      g.out.innerHTML = '에피소드 <b>' + ep + '</b>번 해 봄 · 처음 상태의 Q 값: ' + ROWS.map(function (r, a) { return r[1] + ' ' + (Q[a] || 0).toFixed(2); }).join(' · ') +
        '<br>지금 Q표가 고르는 순서: <b>' + (ord ? ord.map(function (a) { return ROWS[a][1]; }).join(' → ') : '아직 정하지 못함(해 본 적 없음)') + '</b> (숨은 실패: 실패 의심 줄 6 · 애매 3 · 깨끗 1, γ = 0.9)' +
        '<br>Q(상태, 행동) ← Q + 0.1 × (보상 + γ × 다음 상태의 가장 큰 Q − Q). 표가 커지면 표 대신 판별기 점수(모델)로 Q를 어림합니다.'; }
    btn(g.ctl, '에피소드 1번', function () { ep++; draw(); }); btn(g.ctl, '+20번', function () { ep += 20; draw(); }); btn(g.ctl, '처음부터', function () { ep = 0; seed++; draw(); }); draw();
  };
  /* 6부: 보상을 잘못 정하면 */
  var STRAT = { easy: { suspect: 50, unsure: 10, clean: 0 }, even: { suspect: 20, unsure: 20, clean: 20 } };
  function evalStrat(s) { var found = 0, hard = 0, missedHard = 0; ['suspect', 'unsure', 'clean'].forEach(function (r) { var f = FAIL[r] * s[r] / PER; found += f; if (r !== 'suspect') { hard += f; missedHard += FAIL[r] - f; } }); return { found: found, hard: hard, missedHard: missedHard }; }
  function score(e, a, b, c) { return a * e.found + c * e.hard - b * e.missedHard; }
  S.c3_goodhart = function (host) {
    var g = scaffold(host, '"찾은 실패 수"만 보상하면 쉬운 줄만 본다 — 60장 검수 예산', ['찾은 실패', '어려운 실패', '점수']), b = 0, c = 0;
    function draw() { var E = evalStrat(STRAT.easy), V = evalStrat(STRAT.even), se = score(E, 1, b, c), sv = score(V, 1, b, c);
      g.sp.items = [{ p: [E.found / 7 * 1.6 - 0.8, E.hard / 4 * 1.6 - 0.8, Math.max(-1, Math.min(1, se / 8))], card: false, color: '#c9302c', r: 10, op: 1 }, { p: [V.found / 7 * 1.6 - 0.8, V.hard / 4 * 1.6 - 0.8, Math.max(-1, Math.min(1, sv / 8))], card: false, color: '#0f8f84', r: 10, op: 1 }]; g.sp.render();
      g.out.innerHTML = '<b style="color:#c9302c">쉬운 줄만</b>(실패 의심 50 + 애매 10): 찾은 실패 ' + E.found.toFixed(1) + ' · 어려운 실패 ' + E.hard.toFixed(1) + ' · 놓친 어려운 실패 ' + E.missedHard.toFixed(1) + ' → 점수 <b>' + se.toFixed(2) + '</b>' +
        '<br><b style="color:#0f8f84">골고루</b>(20 · 20 · 20): 찾은 실패 ' + V.found.toFixed(1) + ' · 어려운 실패 ' + V.hard.toFixed(1) + ' · 놓친 어려운 실패 ' + V.missedHard.toFixed(1) + ' → 점수 <b>' + sv.toFixed(2) + '</b>' +
        '<br>보상 = 찾은 실패 × 1 + 어려운 실패 × c − 놓친 어려운 실패 × b. 재는 것이 목표가 되면(굿하트) 잰 것만 좋아집니다. 사람이 가끔 직접 보는 까닭입니다(분류 4).'; }
    rng(g.ctl, '놓친 어려운 실패 벌점 b', 0, 2, 0.1, 0, function (x) { b = x; draw(); }); rng(g.ctl, '어려운 실패 가산 c', 0, 2, 0.1, 0, function (x) { c = x; draw(); }); draw();
  };
  /* 연습장 */
  S.c3_bench = function (host) {
    var wrap = el('div', null, 'bench'); host.appendChild(wrap); var done = {};
    function board(title, goal, color) { var b = el('section', null, 'wb ' + color); b.appendChild(el('h3', title)); b.appendChild(el('p', goal, 'goal')); var ctl = el('div', null, 'ctl'), out = el('div', null, 'out'); b.appendChild(ctl); b.appendChild(out); wrap.appendChild(b); return { ctl: ctl, out: out, b: b }; }
    function pass(key, ok, out, msg) { if (ok) done[key] = 1; else delete done[key]; out.innerHTML += '<br>' + (ok ? '<b class="pass">합격</b> ' : '<b class="fail">아직</b> ') + msg; var m = document.getElementById('bench-sum'); if (m) m.textContent = Object.keys(done).length + '/4'; }
    var A = board('1. 질문 예산 데스크', '질문 20번(씨앗 1)으로 판별기의 시험 정확도를 80% 이상 — 전략을 골라 보세요', 'blue'), sA = 'random', eA = 0.1, tA = false;
    function drawA() { var r = activeRun(sA, 20, 1, eA), acc = r.curve[20]; A.out.innerHTML = '전략 ' + { random: '무작위', uncertain: '헷갈리는 것부터', eps: 'ε-탐욕(ε=' + eA + ')' }[sA] + ' → 20번 뒤 시험 정확도 <b>' + pct(acc) + '</b> (처음 ' + pct(r.curve[0]) + ')'; pass('a', tA && acc >= 0.8, A.out, '기준: 80% 이상'); }
    sel(A.ctl, '전략', [['random', '무작위'], ['uncertain', '헷갈리는 것부터'], ['eps', 'ε-탐욕']], 'random', function (v) { sA = v; tA = true; drawA(); }); rng(A.ctl, 'ε', 0, 1, 0.1, 0.1, function (x) { eA = x; tA = true; drawA(); }); drawA();
    var Bd = board('2. 슬롯머신 데스크', 'ε를 골라 300번 중 가장 좋은 레버(설정 시트)를 70% 이상 고르기 — 씨앗 다섯 개 평균', 'blue'), eB = 1, tB = false;
    function drawB() { var h = 0; for (var s = 1; s <= 5; s++) h += bandit(AP, eB, 300, s, false).hit; h /= 5; Bd.out.innerHTML = 'ε = ' + eB + ' → 가장 좋은 레버를 고른 비율 <b>' + pct(h) + '</b>'; pass('b', tB && h >= 0.7, Bd.out, '기준: 70% 이상'); }
    rng(Bd.ctl, 'ε', 0, 1, 0.05, 1, function (x) { eB = x; tB = true; drawB(); }); drawB();
    var C = board('3. 검수 순서대', '세 줄을 볼 순서를 정해, 100장 안에 숨은 실패 10장 중 9장 이상 찾기(한 줄 50장, 실패 6 · 3 · 1)', 'blue'), ord = [2, 1, 0], tC = false;
    function drawC() { var left = 100, f = 0; ord.forEach(function (a) { var k = Math.min(PER, left); f += FAIL[ROWS[a][0]] * k / PER; left -= k; }); C.out.innerHTML = '순서 ' + ord.map(function (a) { return ROWS[a][1]; }).join(' → ') + ' → 100장 안에 찾은 실패(기댓값) <b>' + f.toFixed(1) + '</b>/10';
      pass('c', tC && f >= 9 - 1e-9 && new Set(ord).size === 3, C.out, '기준: 9장 이상, 세 줄을 한 번씩'); }
    [0, 1, 2].forEach(function (k) { sel(C.ctl, (k + 1) + '번째', ROWS.map(function (r, a) { return [a, r[1]]; }), ord[k], function (v) { ord[k] = +v; tC = true; drawC(); }); }); drawC();
    var E = board('4. 보상 설계대', '벌점 b와 가산 c를 정해, "쉬운 줄만" 전략이 "골고루"보다 낮은 점수를 받게', 'blue'), bE = 0, cE = 0, tE = false;
    function drawE() { var se = score(evalStrat(STRAT.easy), 1, bE, cE), sv = score(evalStrat(STRAT.even), 1, bE, cE); E.out.innerHTML = '쉬운 줄만 <b>' + se.toFixed(2) + '</b> · 골고루 <b>' + sv.toFixed(2) + '</b>'; pass('d', tE && se < sv, E.out, '기준: 쉬운 줄만 < 골고루 (b + c > 2.6이면 뒤집힘)'); }
    rng(E.ctl, 'b', 0, 2, 0.1, 0, function (x) { bE = x; tE = true; drawE(); }); rng(E.ctl, 'c', 0, 2, 0.1, 0, function (x) { cE = x; tE = true; drawE(); }); drawE();
    wrap.insertBefore(el('p', '합격한 작업대: <b id="bench-sum">0/4</b>', 'small'), wrap.firstChild);
  };
  document.querySelectorAll('[data-scene]').forEach(function (h) { var f = S[h.dataset.scene]; if (f) f(h); });
})();
