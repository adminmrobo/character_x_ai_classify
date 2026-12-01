/* 분류편 5 · 자기 개선 — 자기 판정만 믿으면. 새로 작성. 자료: C2(특징), C5(빌드 때 돌린 가짜 이름표 세대 실험, 씨앗 5개 평균) */
(function () {
  var D = C2, E = C5, Z = D.z, NM = E.names, TEI = E.te, YT = E.y, CARD = '../../assets/cards_a/';
  var KO = { haru: '하루', sia: '시아', moa: '모아', doctor: '박사', fly: '초파리', bot: '주판봇', judges: '평가단' };
  var COL = { haru: '#e86fa0', sia: '#2b2f3a', moa: '#c9a77a', doctor: '#0f8f84', fly: '#2458d6', bot: '#b08900', judges: '#7a4fb5' };
  var lo = [9, 9, 9], hi = [-9, -9, -9]; Z.forEach(function (z) { for (var j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], z[j]); hi[j] = Math.max(hi[j], z[j]); } });
  function to3(z) { return [0, 1, 2].map(function (j) { return Math.max(-1.3, Math.min(1.3, ((z[j] - lo[j]) / (hi[j] - lo[j]) - 0.5) * 1.8)); }); }
  function el(t, h, c) { var e = document.createElement(t); if (h != null) e.innerHTML = h; if (c) e.className = c; return e; }
  function scaffold(host, label, axes) { var box = el('div'), ctl = el('div', null, 'ctl'), out = el('div', null, 'out'), grid = el('div', null, 'grid'); host.appendChild(box); host.appendChild(ctl); host.appendChild(out); host.appendChild(grid);
    return { sp: new Space3D(box, { axes: axes || ['특징 축 1', '특징 축 2', '특징 축 3'], label: label }), ctl: ctl, out: out, grid: grid }; }
  function sel(ctl, label, opts, v0, f) { var l = el('label', label + ' '), s = el('select'); opts.forEach(function (o) { var op = el('option', o[1]); op.value = o[0]; if (String(o[0]) === String(v0)) op.selected = true; s.appendChild(op); }); s.addEventListener('change', function () { f(s.value); }); l.appendChild(s); ctl.appendChild(l); return s; }
  function rng(ctl, label, a, b, step, v0, f) { var l = el('label', label + ' '), r = el('input'), v = el('b', String(v0)); r.type = 'range'; r.min = a; r.max = b; r.step = step; r.value = v0; r.addEventListener('input', function () { v.textContent = r.value; f(+r.value); }); l.appendChild(r); l.appendChild(v); ctl.appendChild(l); return r; }
  function pct(x) { return (x * 100).toFixed(1) + '%'; }
  function key(tau, rare) { return tau + '_' + (rare ? 'doctor' : 'none'); }
  var TAUOPT = E.taus.map(function (t) { return [t, String(t)]; });
  function curveSvg(series, w, h, ymin, ymax, mark) { var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;max-width:' + w + 'px;background:#fff">', mx = series[0].v.length - 1;
    function X(k) { return 34 + k / mx * (w - 44); } function Yy(v) { return h - 22 - (v - ymin) / (ymax - ymin) * (h - 34); }
    for (var k = 0; k <= mx; k += 2) s += '<text x="' + (X(k) - 3) + '" y="' + (h - 6) + '" font-size="10">' + k + '</text>';
    s += '<text x="0" y="12" font-size="10">' + ymax + '</text><text x="0" y="' + (h - 22) + '" font-size="10">' + ymin + '</text><line x1="34" y1="' + (h - 22) + '" x2="' + (w - 10) + '" y2="' + (h - 22) + '" stroke="#9aa5b1"/>';
    if (mark != null) s += '<line x1="' + X(mark) + '" y1="6" x2="' + X(mark) + '" y2="' + (h - 22) + '" stroke="#e8590c" stroke-dasharray="3 3"/>';
    series.forEach(function (sr) { s += '<polyline fill="none" stroke="' + sr.c + '" stroke-width="2.5"' + (sr.d ? ' stroke-dasharray="5 4"' : '') + ' points="' + sr.v.map(function (v, k) { return X(k).toFixed(1) + ',' + Yy(v).toFixed(1); }).join(' ') + '"/>'; });
    return s + '</svg><div class="small">' + series.map(function (sr) { return '<span style="color:' + sr.c + '">■</span> ' + sr.name; }).join(' · ') + ' (가로: 세대)</div>'; }
  function mapPred(sp, pred, focus) { sp.items = TEI.map(function (i, k) { var c = NM[pred[k]], f = focus != null && YT[k] === focus; return { p: to3(Z[i]), img: CARD + D.file[i], card: f ? k % 2 === 0 : k % 9 === 0, color: COL[c], r: f ? 5 : 3, op: focus != null && !f ? 0.35 : 1, ring: f && pred[k] !== YT[k] ? '#e8590c' : null }; }); sp.render(); }
  function legend() { return NM.map(function (c) { return '<span style="color:' + COL[c] + '">●</span> ' + KO[c]; }).join(' · '); }
  function peak(v) { var b = 0; for (var k = 1; k < v.length; k++) if (v[k] > v[b] + 1e-9) b = k; return b; }
  var S = {};

  /* 1부: 가짜 이름표로 다시 배우기 */
  S.c5_pseudo = function (host) {
    var g = scaffold(host, '시험 그림 434장 — 색 = 그 세대 판별기의 판정'), tau = 0.8, gen = 0;
    function draw() { var R = E.sweep[key(tau, false)], A = R.avg[gen]; mapPred(g.sp, R.pred[gen]);
      g.out.innerHTML = '확신 기준 <b>' + tau + '</b> · <b>' + gen + '세대</b> → 붙인 가짜 이름표 <b>' + Math.round(A.n) + '</b>장(그중 외부 그림 ' + Math.round(A.refs_in) + '장) · 우리 그림에 붙은 가짜 이름표가 틀린 비율 <b>' + pct(A.perr) + '</b> · 시험 정확도 <b>' + pct(A.acc) + '</b><br><span class="small">처음 진짜 이름표는 인물마다 5장(35장)뿐. 세대마다 확신이 기준을 넘는 후보에 판별기의 답을 이름표로 붙이고 다시 배웁니다. 후보에는 우리 인물이 아닌 참고 그림 567장도 섞여 있습니다. ' + legend() + '</span>'; }
    sel(g.ctl, '확신 기준', TAUOPT, tau, function (v) { tau = +v; draw(); }); rng(g.ctl, '세대', 0, 10, 1, 0, function (x) { gen = x; draw(); }); draw();
  };
  /* 2부: 처음엔 오른다 */
  S.c5_rise = function (host) {
    var g = scaffold(host, '확신 기준별 시험 정확도 곡선(씨앗 5개 평균)'), tau = 0.75;
    function draw() { var cols = ['#c9302c', '#e8590c', '#b08900', '#2f9e44', '#2458d6', '#7a4fb5'], ser = E.taus.map(function (t, k) { return { name: '기준 ' + t, c: cols[k], v: E.sweep[key(t, false)].avg.map(function (a) { return a.acc; }) }; });
      var R = E.sweep[key(tau, false)].avg, pk = peak(R.map(function (a) { return a.acc; })); mapPred(g.sp, E.sweep[key(tau, false)].pred[pk]);
      var r0 = R[0].rec, r10 = R[10].rec, ch = NM.map(function (c, k) { return KO[c] + ' ' + pct(r0[k]) + '→' + pct(r10[k]); });
      g.grid.innerHTML = '<div style="width:100%">' + curveSvg(ser, 560, 210, 0.6, 0.85, pk) + '</div>';
      g.out.innerHTML = '기준 ' + tau + ': 0세대 ' + pct(R[0].acc) + ' → 가장 높은 ' + pk + '세대 <b>' + pct(R[pk].acc) + '</b> → 10세대 ' + pct(R[10].acc) + ' · 이름표 수 ' + Math.round(R[0].n) + ' → ' + Math.round(R[10].n) + ' · 평균 확신 ' + R[0].conf.toFixed(3) + ' → ' + R[10].conf.toFixed(3) +
        '<br>인물별 맞힘(0세대 → 10세대): ' + ch.join(' · '); }
    sel(g.ctl, '확신 기준', TAUOPT, tau, function (v) { tau = +v; draw(); }); draw();
  };
  /* 3부: 처음 실수가 굳는다 */
  S.c5_harden = function (host) {
    var g = scaffold(host, '모아 그림만 크게 — 주황 테두리 = 다른 인물로 판정된 모아'), tau = 0.9, gen = 0;
    function draw() { var R = E.sweep[key(tau, false)], A = R.avg[gen]; mapPred(g.sp, R.pred[gen], 2);
      var ms = R.avg.map(function (a) { return a.cm[2][1]; }), acc = R.avg.map(function (a) { return a.acc; }), conf = R.avg.map(function (a) { return a.conf; });
      g.grid.innerHTML = '<div style="width:100%">' + curveSvg([{ name: '시험 정확도', c: '#2f9e44', v: acc }, { name: '평균 확신', c: '#e8590c', v: conf, d: 1 }], 560, 190, 0.5, 0.9, gen) + '</div>';
      g.out.innerHTML = '확신 기준 ' + tau + ' · ' + gen + '세대 → 모아 그림을 시아로 본 수(씨앗 5개 합) <b>' + ms[gen] + '</b> (0세대 ' + ms[0] + ') · 모아 맞힘 ' + pct(A.rec[2]) + ' · 시아로 쏠린 판정 비율 ' + pct(A.share[1]) +
        '<br>틀린 가짜 이름표가 다음 세대의 정답이 되어, 실수가 같은 방향으로 커집니다(둘 다 앞치마를 두른 모아와 시아). 평균 확신은 ' + conf[0].toFixed(3) + ' → ' + conf[gen].toFixed(3) + '로 오르는데 정확도는 ' + pct(acc[0]) + ' → ' + pct(acc[gen]) + '.'; }
    sel(g.ctl, '확신 기준', TAUOPT, tau, function (v) { tau = +v; draw(); }); rng(g.ctl, '세대', 0, 10, 1, 0, function (x) { gen = x; draw(); }); draw();
  };
  /* 4부: 드문 인물이 흡수된다 */
  S.c5_rare = function (host) {
    var g = scaffold(host, '박사 그림만 크게 — 박사에게만 진짜 이름표 1장(노을처럼 드문 인물 흉내)'), tau = 0.8, gen = 0;
    function draw() { var R = E.sweep[key(tau, true)], A = R.avg[gen]; mapPred(g.sp, R.pred[gen], 3);
      var row = A.cm[3], tot = row.reduce(function (a, b) { return a + b; }, 0), where = NM.map(function (c, k) { return [row[k], c]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 3);
      var rec = R.avg.map(function (a) { return a.rec[3]; }), ent = R.avg.map(function (a) { var h = 0; a.share.forEach(function (p) { if (p > 0) h -= p * Math.log(p); }); return h / Math.log(7); });
      g.grid.innerHTML = '<div style="width:100%">' + curveSvg([{ name: '박사 맞힘', c: COL.doctor, v: rec }, { name: '판정의 다양성(1 = 일곱 인물 고르게)', c: '#7a4fb5', v: ent, d: 1 }], 560, 190, 0, 1, gen) + '</div>';
      g.out.innerHTML = '확신 기준 ' + tau + ' · ' + gen + '세대 → 박사 맞힘 <b>' + pct(A.rec[3]) + '</b> · 박사 그림의 판정(씨앗 5개 합): ' + where.map(function (w) { return KO[w[1]] + ' ' + w[0] + '/' + tot; }).join(' · ') +
        '<br>이름표가 적은 인물은 확신 기준을 넘는 그림이 적어 가짜 이름표를 거의 못 얻고, 다수 인물로 끌려갑니다.'; }
    sel(g.ctl, '확신 기준', TAUOPT, tau, function (v) { tau = +v; draw(); }); rng(g.ctl, '세대', 0, 10, 1, 0, function (x) { gen = x; draw(); }); draw();
  };
  /* 5부: 0편으로 돌아오다 */
  S.c5_rules = function (host) {
    var g = scaffold(host, '굳은 판별기를 깊이 3 나무(규칙 여덟 줄)로 옮겨 본다 — 박사가 드문 조건, 기준 0.8, 씨앗 1'), gen = '10';
    function draw() { var R = E.rules[gen], pred = E.sweep[key(0.8, true)].pred[+gen]; mapPred(g.sp, pred, 3);
      g.grid.innerHTML = '<table class="tbl"><tr><th>규칙</th><th>판정</th><th>그림 수</th></tr>' + R.leaves.map(function (L) { return '<tr><td>' + L.conds.join(' 그리고 ') + '</td><td>' + KO[L.cls] + '</td><td>' + L.n + '</td></tr>'; }).join('') + '</table>';
      var miss = NM.filter(function (c) { return R.classes.indexOf(c) < 0; });
      g.out.innerHTML = gen + '세대 판별기(정확도 ' + pct(R.acc) + ')를 규칙 여덟 줄로 옮기면 판별기 판정의 <b>' + pct(R.fid) + '</b>를 그대로 따라 합니다. 판별기가 내놓는 인물: ' + R.classes.map(function (c) { return KO[c]; }).join(' · ') + (miss.length ? ' — <b>' + miss.map(function (c) { return KO[c]; }).join(' · ') + '는 이제 아무 그림에도 붙지 않습니다</b>' : '') +
        '<br>분류 0에서 사람이 쓴 규칙표처럼, 이 판별기도 결국 \'이 구역이면 누구\'라는 규칙 몇 줄과 다르지 않게 됐습니다. 다만 그 규칙은 사람이 아니라 처음 실수가 정했습니다.'; }
    sel(g.ctl, '세대', [['0', '0세대(처음)'], ['10', '10세대(굳은 뒤)']], gen, function (v) { gen = v; draw(); }); draw();
  };
  /* 6부: 다시 넓히기 */
  var LV = E.levels.map(function (v) { return [v, String(v)]; });
  S.c5_fix = function (host) {
    var g = scaffold(host, '박사가 드문 조건 · 기준 0.8 — 세대마다 사람 손을 조금 섞는다'), hu = 0, fr = 0, ak = 0;
    function draw() { var P = E.presc[hu + '_' + fr + '_' + ak], base = E.presc['0_0_0'];
      g.grid.innerHTML = '<div style="width:100%">' + curveSvg([{ name: '처방 정확도', c: '#2f9e44', v: P.map(function (a) { return a.acc; }) }, { name: '처방 박사 맞힘', c: COL.doctor, v: P.map(function (a) { return a.rec[3]; }) }, { name: '처방 없음 정확도', c: '#9aa5b1', v: base.map(function (a) { return a.acc; }), d: 1 }, { name: '처방 없음 박사 맞힘', c: '#c3cbd3', v: base.map(function (a) { return a.rec[3]; }), d: 1 }], 560, 210, 0, 1) + '</div>';
      g.sp.items = []; g.sp.render();
      g.out.innerHTML = '사람이 다시 보기 ' + hu + '장 · 새 이름표 ' + fr + '장 · 헷갈리는 그림 묻기 ' + ak + '장 (세대마다, 사람 손 ' + (hu + fr + ak) + '장) → 10세대 뒤 정확도 <b>' + pct(P[10].acc) + '</b> (처방 없음 ' + pct(base[10].acc) + ') · 박사 맞힘 <b>' + pct(P[10].rec[3]) + '</b> (처방 없음 ' + pct(base[10].rec[3]) + ')'; }
    sel(g.ctl, '사람이 다시 보기', LV, 0, function (v) { hu = +v; draw(); }); sel(g.ctl, '새 이름표 섞기', LV, 0, function (v) { fr = +v; draw(); }); sel(g.ctl, '헷갈리는 그림 묻기', LV, 0, function (v) { ak = +v; draw(); }); draw();
  };
  /* 연습장 */
  S.c5_bench = function (host) {
    var wrap = el('div', null, 'bench'); host.appendChild(wrap); var done = {};
    function board(title, goal, color) { var b = el('section', null, 'wb ' + color); b.appendChild(el('h3', title)); b.appendChild(el('p', goal, 'goal')); var ctl = el('div', null, 'ctl'), out = el('div', null, 'out'); b.appendChild(ctl); b.appendChild(out); wrap.appendChild(b); return { ctl: ctl, out: out, b: b }; }
    function pass(k, ok, out, msg) { if (ok) done[k] = 1; else delete done[k]; out.innerHTML += '<br>' + (ok ? '<b class="pass">합격</b> ' : '<b class="fail">아직</b> ') + msg; var m = document.getElementById('bench-sum'); if (m) m.textContent = Object.keys(done).length + '/3'; }
    var A = board('1. 세대 시뮬레이터', '확신 기준을 골라 세대를 돌리고, 정확도가 0세대보다 올랐다가 꺾이기 시작하는 세대(가장 높은 세대)를 찾아 표시하기', 'blue'), tA = 0.95, gA = 0, tt = false;
    function drawA() { var v = E.sweep[key(tA, false)].avg.map(function (a) { return a.acc; }), pk = peak(v);
      A.out.innerHTML = '기준 ' + tA + ' · 표시한 세대 ' + gA + ' → 그 세대 정확도 ' + pct(v[gA]) + ' (0세대 ' + pct(v[0]) + ', 10세대 ' + pct(v[10]) + ')<br>' + v.map(function (x, k) { return k + ':' + (x * 100).toFixed(1); }).join(' ');
      pass('a', tt && pk > 0 && gA > 0 && Math.abs(v[gA] - v[pk]) < 0.0005 && v[10] < v[pk], A.out, '기준: 0세대보다 오른 뒤 꺾이는 곡선에서 가장 높은 세대'); }
    sel(A.ctl, '확신 기준', TAUOPT, tA, function (v) { tA = +v; tt = true; drawA(); }); rng(A.ctl, '굳기 시작하는 세대', 0, 10, 1, 0, function (x) { gA = x; tt = true; drawA(); }); drawA();
    var Bx = board('2. 처방 조합대', '박사가 드문 조건 · 기준 0.8 — 세대마다 사람 손 25장 이하로, 10세대 뒤 정확도를 0세대(' + pct(E.presc['0_0_0'][0].acc) + ') 이상으로 유지', 'blue'), p = [0, 0, 0], tB = false;
    function drawB() { var P = E.presc[p.join('_')], cost = p[0] + p[1] + p[2]; Bx.out.innerHTML = '사람 손 ' + cost + '장/세대 → 10세대 정확도 <b>' + pct(P[10].acc) + '</b>';
      pass('b', tB && cost <= 25 && P[10].acc >= E.presc['0_0_0'][0].acc, Bx.out, '기준: 사람 손 ≤ 25 · 정확도 유지'); }
    ['사람이 다시 보기', '새 이름표 섞기', '헷갈리는 그림 묻기'].forEach(function (nm, k) { sel(Bx.ctl, nm, LV, 0, function (v) { p[k] = +v; tB = true; drawB(); }); }); drawB();
    var C = board('3. 편향 계기판', '처방 없이 10세대 뒤 박사 그림이 가장 많이 흡수된 인물을 읽고, 박사 맞힘을 70% 이상으로 지키는 처방(사람 손 25장 이하) 고르기', 'blue'), ans = '', q = [0, 0, 0], tC = false;
    var row = E.sweep[key(0.8, true)].avg[10].cm[3], top = NM[row.indexOf(Math.max.apply(null, row))];
    function drawC() { var P = E.presc[q.join('_')], cost = q[0] + q[1] + q[2], rec = P[10].rec[3];
      C.out.innerHTML = '처방 없음 10세대 박사 그림의 판정(씨앗 5개 합): ' + NM.map(function (c, k) { return KO[c] + ' ' + row[k]; }).join(' · ') + '<br>내 답: ' + (ans ? KO[ans] : '—') + ' · 고른 처방(사람 손 ' + cost + '장) → 10세대 박사 맞힘 <b>' + pct(rec) + '</b>';
      pass('c', tC && ans === top && cost <= 25 && rec >= 0.7, C.out, '기준: 흡수한 인물을 맞게 읽기 · 박사 맞힘 ≥ 70% · 사람 손 ≤ 25'); }
    sel(C.ctl, '박사를 흡수한 인물', [['', '고르기']].concat(NM.map(function (c) { return [c, KO[c]]; })), '', function (v) { ans = v; tC = true; drawC(); });
    ['사람이 다시 보기', '새 이름표 섞기', '헷갈리는 그림 묻기'].forEach(function (nm, k) { sel(C.ctl, nm, LV, 0, function (v) { q[k] = +v; tC = true; drawC(); }); }); drawC();
    wrap.insertBefore(el('p', '합격한 작업대: <b id="bench-sum">0/3</b>', 'small'), wrap.firstChild);
  };
  document.querySelectorAll('[data-scene]').forEach(function (h) { var f = S[h.dataset.scene]; if (f) f(h); });
})();
