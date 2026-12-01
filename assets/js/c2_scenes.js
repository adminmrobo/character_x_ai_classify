/* 분류편 2 · 지도학습 — 판별기 만들기. 3D 장면과 연습장. 새로 작성. 자료: C2(c2_data.js), RULE_DATA(4부 나무) */
(function () {
  var D = C2, Z = D.z, Y = D.y, n = D.n, TE = D.te, NM = D.names, CARD = '../../assets/cards_a/', MOS = '../../assets/refs_mosaic/';
  var KO = { haru: '하루', sia: '시아', moa: '모아', doctor: '박사', fly: '초파리', bot: '주판봇', judges: '평가단' };
  var COL = { haru: '#e86fa0', sia: '#2b2f3a', moa: '#c9a77a', doctor: '#0f8f84', fly: '#2458d6', bot: '#b08900', judges: '#7a4fb5', not: '#9aa5b1' };
  var ZR = D.refs.z, RC = D.refs.card;
  var lo = [9, 9, 9], hi = [-9, -9, -9]; Z.forEach(function (z) { for (var j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], z[j]); hi[j] = Math.max(hi[j], z[j]); } });
  function to3(z) { return [0, 1, 2].map(function (j) { return ((z[j] - lo[j]) / (hi[j] - lo[j]) - 0.5) * 1.8; }); }
  var P3 = Z.map(to3), rr = Space3D.rng(4), CS = {}; while (Object.keys(CS).length < 130) CS[Math.floor(rr() * n)] = 1;
  function el(t, h, c) { var e = document.createElement(t); if (h != null) e.innerHTML = h; if (c) e.className = c; return e; }
  function scaffold(host, label, axes) { var box = el('div'), ctl = el('div', null, 'ctl'), out = el('div', null, 'out'), grid = el('div', null, 'grid'); host.appendChild(box); host.appendChild(ctl); host.appendChild(out); host.appendChild(grid);
    return { sp: new Space3D(box, { axes: axes || ['특징 축 1', '특징 축 2', '특징 축 3'], label: label }), ctl: ctl, out: out, grid: grid }; }
  function btn(ctl, label, f) { var b = el('button', label); b.type = 'button'; b.addEventListener('click', f); ctl.appendChild(b); return b; }
  function sel(ctl, label, opts, v0, f) { var l = el('label', label + ' '), s = el('select'); opts.forEach(function (o) { var op = el('option', o[1]); op.value = o[0]; if (String(o[0]) === String(v0)) op.selected = true; s.appendChild(op); }); s.addEventListener('change', function () { f(s.value); }); l.appendChild(s); ctl.appendChild(l); return s; }
  function rng(ctl, label, a, b, step, v0, f) { var l = el('label', label + ' '), r = el('input'), v = el('b', String(v0)); r.type = 'range'; r.min = a; r.max = b; r.step = step; r.value = v0; r.addEventListener('input', function () { v.textContent = r.value; f(+r.value); }); l.appendChild(r); l.appendChild(v); ctl.appendChild(l); return r; }
  function chk(ctl, label, v0, f) { var l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = !!v0; c.addEventListener('change', function () { f(c.checked); }); l.appendChild(c); l.appendChild(document.createTextNode(' ' + label)); ctl.appendChild(l); return c; }
  function fig(grid, src, cap, ring) { var f = el('figure'), im = el('img'); im.src = src; if (ring) im.style.borderColor = ring; f.appendChild(im); f.appendChild(el('figcaption', cap)); grid.appendChild(f); }
  function pct(x) { return (x * 100).toFixed(1) + '%'; }
  function cards(color, o) { o = o || {}; return Z.map(function (z, i) { return { p: P3[i], img: CARD + D.file[i], card: o.card ? o.card(i) : !!CS[i], color: color(i), r: 3, op: o.op ? o.op(i) : 0.8, ring: o.ring ? o.ring(i) : null, title: KO[NM[Y[i]]] }; }); }
  function sq(a, b, d, s) { var t = 0; for (var j = 0; j < d; j++) { var v = (a[j] - b[j]) / (s ? s[j] : 1); t += v * v; } return t; }
  var SDV = (function () { var s = []; for (var j = 0; j < 16; j++) { var m = 0, v = 0; Z.forEach(function (z) { m += z[j] / n; }); Z.forEach(function (z) { v += (z[j] - m) * (z[j] - m) / n; }); s.push(Math.sqrt(v)); } return s; })();
  function sig(x) { return 1 / (1 + Math.exp(-x)); }
  /* 단순 로지스틱 학습(경사 하강, L2) — 3부·연습장 */
  function fitLogit(X, yb, it, lam) { var d = X[0].length, w = new Array(d).fill(0), b = 0, lr = 0.5; for (var t = 0; t < (it || 400); t++) { var gw = new Array(d).fill(0), gb = 0;
      for (var i = 0; i < X.length; i++) { var p = sig(X[i].reduce(function (s, v, j) { return s + v * w[j]; }, b)) - yb[i]; for (var j = 0; j < d; j++) gw[j] += p * X[i][j]; gb += p; }
      for (j = 0; j < d; j++) w[j] -= lr * (gw[j] / X.length + (lam || 1e-3) * w[j]); b -= lr * gb / X.length; } return { w: w, b: b }; }
  var S = {};

  /* 1부: 이름표와 일치도(모의 실험) */
  function simLabels(err, seed) { var r = Space3D.rng(seed); return Y.map(function (t) { return r() < err ? Math.floor(r() * 7) : t; }); }
  function kappa(a, b) { var po = 0, pa = new Array(7).fill(0), pb = new Array(7).fill(0); for (var i = 0; i < a.length; i++) { if (a[i] === b[i]) po++; pa[a[i]]++; pb[b[i]]++; } po /= a.length; var pe = 0; for (var c = 0; c < 7; c++) pe += pa[c] / a.length * pb[c] / a.length; return (po - pe) / (1 - pe); }
  S.c2_labels = function (host) {
    var g = scaffold(host, '세 위원(X1·X2·X3)이 같은 그림에 이름표를 붙인다 — 어긋난 그림은 주황 테두리'), err = 0.3, refs = false;
    function draw() { var A = simLabels(err, 11), B = simLabels(err, 22), C = simLabels(err, 33), k = (kappa(A, B) + kappa(A, C) + kappa(B, C)) / 3, dis = A.map(function (a, i) { return !(a === B[i] && a === C[i]); });
      g.sp.items = cards(function (i) { return COL[NM[A[i]]]; }, { ring: function (i) { return dis[i] ? '#e8590c' : null; } }).concat(refs ? ZR.map(function (z, i) { return { p: to3(z), img: MOS + RC[i], card: i % 6 === 0, color: COL.not, r: 3, op: 0.6 }; }) : []); g.sp.render();
      var nd = dis.filter(Boolean).length;
      g.out.innerHTML = '위원 한 명이 틀리게 붙이는 비율(모의 실험 예시값) <b>' + pct(err) + '</b> → 세 위원이 모두 같은 이름표를 붙인 그림 ' + (n - nd) + '/' + n + ' · 평균 코헨 카파 <b>' + k.toFixed(3) + '</b>' +
        (refs ? '<br>회색 = 참고 그림 ' + ZR.length + '장: 모두 "우리 인물 아님"이라는 <b>공짜 이름표</b>' : ''); }
    rng(g.ctl, '틀리게 붙이는 비율', 0, 0.6, 0.05, err, function (x) { err = x; draw(); }); chk(g.ctl, '참고 그림을 "아님"으로 넣기', false, function (c) { refs = c; draw(); }); draw();
  };
  /* 2부: 경계선(퍼셉트론) */
  S.c2_line = function (host) {
    var g = scaffold(host, '하루(분홍)와 아님(회색)을 가르는 면 — 틀릴 때만 면을 옮긴다'), w = [0, 0, 0], b = 0, steps = 0, X = P3, yb = Y.map(function (t) { return t === 0 ? 1 : -1; });
    function acc(sel_) { var ok = 0, c = 0; for (var i = 0; i < n; i++) { if (!sel_(i)) continue; c++; var s = w[0] * X[i][0] + w[1] * X[i][1] + w[2] * X[i][2] + b; if ((s >= 0 ? 1 : -1) === yb[i]) ok++; } return ok / c; }
    function step(m) { for (var q = 0; q < m; q++) { for (var i = 0; i < n; i++) { if (TE[i]) continue; var s = w[0] * X[i][0] + w[1] * X[i][1] + w[2] * X[i][2] + b; if ((s >= 0 ? 1 : -1) !== yb[i]) { for (var j = 0; j < 3; j++) w[j] += 0.1 * yb[i] * X[i][j]; b += 0.1 * yb[i]; } } steps++; } draw(); }
    function plane() { var nn = Math.hypot(w[0], w[1], w[2]); if (nn < 1e-9) return null; var j = [0, 1, 2].sort(function (a, c) { return Math.abs(w[c]) - Math.abs(w[a]); })[0], o = [0, 1, 2].filter(function (x) { return x !== j; }), C = [];
      [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]].forEach(function (u) { var p = [0, 0, 0]; p[o[0]] = u[0]; p[o[1]] = u[1]; p[j] = -(b + w[o[0]] * u[0] + w[o[1]] * u[1]) / w[j]; p[j] = Math.max(-1.2, Math.min(1.2, p[j])); C.push(p); }); return C; }
    function draw() { g.sp.items = cards(function (i) { return Y[i] === 0 ? COL.haru : '#c3cbd3'; }, { op: function (i) { return Y[i] === 0 ? 0.9 : 0.45; } });
      var C = plane(); g.sp.extras = function (api, layer) { if (layer === 'front' && C) api.plane(C, { fill: '#2458d6', opacity: 0.18, stroke: '#2458d6' }); }; g.sp.render();
      g.out.innerHTML = '퍼셉트론 ' + steps + '바퀴 · 앞 세 축만 쓸 때 훈련 정확도 <b>' + pct(acc(function (i) { return !TE[i]; })) + '</b> · 시험 <b>' + pct(acc(function (i) { return TE[i]; })) + '</b>' +
        '<br>같은 일을 특징 16축 로지스틱으로 하면 시험 <b>' + pct(D.R.lr_haru.test) + '</b>(모두 "아님"이라고만 해도 ' + pct(D.R.lr_haru.base) + ') — 3D에서는 면, 16축에서는 보이지 않는 면입니다.'; }
    btn(g.ctl, '한 바퀴', function () { step(1); }); btn(g.ctl, '열 바퀴', function () { step(10); }); btn(g.ctl, '처음부터', function () { w = [0, 0, 0]; b = 0; steps = 0; draw(); }); draw();
  };
  /* 3부: 가까운 이웃 */
  S.c2_knn = function (host) {
    var g = scaffold(host, '시험 그림 한 장의 가장 가까운 이웃 k장에게 투표를 받는다'), k = 5, std = false, q = 0, far = 0, TEI = []; for (var i = 0; i < n; i++) if (TE[i]) TEI.push(i);
    var TRI = []; for (i = 0; i < n; i++) if (!TE[i]) TRI.push(i);
    function nbrs(i, kk) { var s = std ? SDV : null; return TRI.map(function (j) { return [sq(Z[i], Z[j], 16, s), j]; }).sort(function (a, b) { return a[0] - b[0]; }).slice(0, kk); }
    function vote(nb) { var c = {}; nb.forEach(function (x) { c[Y[x[1]]] = (c[Y[x[1]]] || 0) + 1; }); var best = -1, bc = -1; for (var t in c) if (c[t] > bc) { bc = c[t]; best = +t; } return best; }
    var accCache = {};
    function accAll() { var key = k + '_' + std; if (accCache[key] != null) return accCache[key]; var ok = 0; TEI.forEach(function (i) { if (vote(nbrs(i, k)) === Y[i]) ok++; }); return accCache[key] = ok / TEI.length; }
    function draw() { var i = TEI[q], nb = nbrs(i, k), v = vote(nb), dmean = Math.sqrt(nb.reduce(function (s, x) { return s + x[0]; }, 0) / nb.length), unk = far > 0 && dmean > far;
      var set = {}; nb.forEach(function (x) { set[x[1]] = 1; });
      g.sp.items = cards(function (j) { return COL[NM[Y[j]]]; }, { card: function (j) { return j === i || !!set[j]; }, op: function (j) { return j === i || set[j] ? 1 : 0.25; }, ring: function (j) { return j === i ? '#e8590c' : null; } });
      g.sp.extras = function (api, layer) { if (layer === 'front') nb.forEach(function (x) { api.line(P3[i], P3[x[1]], { stroke: '#e8590c', opacity: 0.7 }); }); }; g.sp.render();
      g.grid.innerHTML = ''; fig(g.grid, CARD + D.file[i], '시험 그림 · 실제 ' + KO[NM[Y[i]]], '#e8590c'); nb.forEach(function (x) { fig(g.grid, CARD + D.file[x[1]], KO[NM[Y[x[1]]]]); });
      g.out.innerHTML = '이웃 ' + k + '장의 투표: <b>' + (unk ? '모르겠다(이웃이 너무 멂)' : KO[NM[v]]) + '</b> · 이웃까지 평균 거리 ' + dmean.toFixed(2) + (std ? ' · 축마다 크기를 맞춤(표준화)' : '') +
        '<br>시험 그림 ' + TEI.length + '장 전체 정확도(k=' + k + (std ? ', 표준화' : '') + '): <b>' + pct(accAll()) + '</b> — 훈련 그림은 자기 자신이 가장 가까운 이웃이라 k=1이면 훈련 정확도 100%'; }
    rng(g.ctl, '시험 그림 번호', 0, TEI.length - 1, 1, 0, function (x) { q = x; draw(); }); sel(g.ctl, 'k', [[1, 1], [3, 3], [5, 5], [15, 15]], 5, function (x) { k = +x; draw(); });
    chk(g.ctl, '축마다 크기 맞추기(표준화)', false, function (c) { std = c; draw(); }); rng(g.ctl, '이 거리보다 멀면 "모르겠다"', 0, 4, 0.1, 0, function (x) { far = x; draw(); }); draw();
  };
  /* 4부: 질문 나무 — 분류 0의 세 숫자로 */
  function cart(X, Yv, idx, depth, maxD, minLeaf) { var cnt = {}; idx.forEach(function (i) { cnt[Yv[i]] = (cnt[Yv[i]] || 0) + 1; }); var maj = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
    function gini(c, t) { var s = 1; for (var k in c) s -= Math.pow(c[k] / t, 2); return s; }
    if (depth >= maxD || idx.length < 2 * minLeaf || Object.keys(cnt).length === 1) return { leaf: maj, n: idx.length };
    var best = null; for (var f = 0; f < 3; f++) { var s = idx.slice().sort(function (a, b) { return X[a][f] - X[b][f]; }), L = {}, R = {}, nl = 0, nr = s.length; s.forEach(function (i) { R[Yv[i]] = (R[Yv[i]] || 0) + 1; });
      for (var p = 0; p < s.length - 1; p++) { var yv = Yv[s[p]]; L[yv] = (L[yv] || 0) + 1; R[yv]--; nl++; nr--; if (X[s[p]][f] === X[s[p + 1]][f] || nl < minLeaf || nr < minLeaf) continue;
        var gI = (nl * gini(L, nl) + nr * gini(R, nr)) / s.length; if (!best || gI < best.g) best = { g: gI, f: f, t: (X[s[p]][f] + X[s[p + 1]][f]) / 2 }; } }
    if (!best) return { leaf: maj, n: idx.length };
    return { f: best.f, t: best.t, l: cart(X, Yv, idx.filter(function (i) { return X[i][best.f] < best.t; }), depth + 1, maxD, minLeaf), r: cart(X, Yv, idx.filter(function (i) { return X[i][best.f] >= best.t; }), depth + 1, maxD, minLeaf) }; }
  function pred(t, x) { while (!t.leaf) t = x[t.f] < t.t ? t.l : t.r; return t.leaf; }
  function leaves(t, lo_, hi_, out) { if (t.leaf) { out.push({ lab: t.leaf, lo: lo_, hi: hi_, n: t.n }); return out; } var h = hi_.slice(); h[t.f] = t.t; leaves(t.l, lo_, h, out); var l = lo_.slice(); l[t.f] = t.t; leaves(t.r, l, hi_, out); return out; }
  function treeText(t, ind) { ind = ind || ''; if (t.leaf) return ind + '→ <b>' + ({ haru: '하루', sia: '시아', moa: '모아' })[t.leaf] + '</b> (' + t.n + '장)<br>'; var F = ['밝기', '붉은기', '노란기'];
    return ind + F[t.f] + ' &lt; ' + t.t.toFixed(3) + ' ?<br>' + treeText(t.l, ind + '&nbsp;&nbsp;예 ') + treeText(t.r, ind + '&nbsp;&nbsp;아니오 '); }
  var RD = typeof RULE_DATA !== 'undefined' ? RULE_DATA : null;
  function faceSplit() { var r = Space3D.rng(5), m = RD.f.length, idx = []; for (var i = 0; i < m; i++) idx.push(i); for (i = m - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; } var te = {}; idx.slice(0, 160).forEach(function (i) { te[i] = 1; }); return te; }
  S.c2_tree = function (host) {
    if (!RD) return; var g = scaffold(host, '분류 0의 세 숫자(머리 영역 색)로 나무를 배운다 — 사람이 쓴 규칙과 비교', RuleCore.FEAT), depth = 2, te = faceSplit();
    var FF = RD.f, LL = RD.lab, tr = []; FF.forEach(function (f, i) { if (!te[i]) tr.push(i); });
    function draw() { var t = cart(FF, LL, tr, 0, depth, 3), okT = 0, okS = 0, nT = 0, nS = 0; FF.forEach(function (f, i) { var ok = pred(t, f) === LL[i]; if (te[i]) { nS++; if (ok) okS++; } else { nT++; if (ok) okT++; } });
      var LF = leaves(t, [-1, -1, -1], [2, 2, 2], []), rs = RuleCore.score(RD.rules, FF, LL);
      g.sp.items = FF.map(function (f, i) { return { p: RuleCore.to3(f), img: '../../assets/faces/' + RD.name[i], card: i % 5 === 0, color: RuleCore.WHO[LL[i]][1], r: 3, op: 0.7, ring: pred(t, f) !== LL[i] ? '#c9302c' : null }; });
      g.sp.extras = function (api, layer) { if (layer === 'front') LF.forEach(function (lf) { RuleCore.drawBox(api, [lf.lab, [[0, lf.lo[0], lf.hi[0]], [1, lf.lo[1], lf.hi[1]], [2, lf.lo[2], lf.hi[2]]]], { haru: '#e86fa0', sia: '#2b2f3a', moa: '#b08900' }[lf.lab]); }); }; g.sp.render();
      g.out.innerHTML = '깊이 <b>' + depth + '</b> · 잎 ' + LF.length + '개 · 훈련 <b>' + pct(okT / nT) + '</b> · 시험 <b>' + pct(okS / nS) + '</b> — 분류 0의 사람이 쓴 규칙: 537장 중 ' + rs.ok + '장(' + pct(rs.ok / rs.n) + ', 모름 ' + rs.unknown + ')' +
        '<br><span class="small">' + treeText(t) + '</span>'; }
    rng(g.ctl, '나무 깊이', 1, 6, 1, depth, function (x) { depth = x; draw(); }); draw();
  };
  /* 5부: 작은 신경망과 소프트맥스 */
  function forward(z) { var h = D.nn.b1.map(function (b, k) { var s = b; for (var j = 0; j < 16; j++) s += z[j] * D.nn.W1[j][k]; return Math.max(0, s); });
    var o = D.nn.b2.map(function (b, c) { var s = b; for (var k = 0; k < h.length; k++) s += h[k] * D.nn.W2[k][c]; return s; }), m = Math.max.apply(null, o), e = o.map(function (v) { return Math.exp(v - m); }), t = e.reduce(function (a, b) { return a + b; }, 0); return e.map(function (v) { return v / t; }); }
  var PROB = Z.map(forward), PRED = PROB.map(function (p) { return p.indexOf(Math.max.apply(null, p)); });
  S.c2_nn = function (host) {
    var g = scaffold(host, '특징 16개 → 숨은 층 24개 → 일곱 인물 점수(확률) — 카드 색 = 신경망의 답'), q = 0, onlyWrong = false, TEI = []; for (var i = 0; i < n; i++) if (TE[i]) TEI.push(i);
    var wrong = TEI.filter(function (i) { return PRED[i] !== Y[i]; }).sort(function (a, b) { return Math.max.apply(null, PROB[b]) - Math.max.apply(null, PROB[a]); });
    function draw() { var list = onlyWrong ? wrong : TEI, i = list[Math.min(q, list.length - 1)], p = PROB[i];
      g.sp.items = cards(function (j) { return COL[NM[PRED[j]]]; }, { card: function (j) { return j === i || !!CS[j]; }, ring: function (j) { return j === i ? '#e8590c' : (TE[j] && PRED[j] !== Y[j] ? '#c9302c' : null); } }); g.sp.render();
      g.grid.innerHTML = ''; fig(g.grid, CARD + D.file[i], '실제 ' + KO[NM[Y[i]]] + ' → 답 ' + KO[NM[PRED[i]]], '#e8590c');
      g.out.innerHTML = p.map(function (v, c) { return '<span style="display:inline-block;width:52px">' + KO[NM[c]] + '</span><span style="display:inline-block;height:10px;width:' + Math.round(v * 220) + 'px;background:' + COL[NM[c]] + '"></span> ' + pct(v); }).join('<br>') +
        '<br>시험 정확도: 작은 신경망 <b>' + pct(D.R.nn.test) + '</b> · 한 층 선형(소프트맥스 회귀) ' + pct(D.R.lin7.test) + ' · 시험에서 틀린 ' + wrong.length + '장 중 가장 자신 있게 틀린 그림부터 보려면 아래를 켜세요.'; }
    rng(g.ctl, '그림 번호', 0, TEI.length - 1, 1, 0, function (x) { q = x; draw(); }); chk(g.ctl, '틀린 그림만(자신 있게 틀린 순)', false, function (c) { onlyWrong = c; q = 0; draw(); }); draw();
  };
  /* 6부: 외워 버리기 */
  S.c2_overfit = function (host) {
    var g = scaffold(host, '동작 그림(주황 테두리)을 빼고 배우면 — 연습한 그림만 외운다'), R = D.R;
    g.sp.items = cards(function (i) { return COL[NM[Y[i]]]; }, { ring: function (i) { return D.kind[i] === 'motion' ? '#e8590c' : null; }, card: function (i) { return !!CS[i]; } }); g.sp.render();
    g.out.innerHTML = '<table><tr><th>판별기</th><th>훈련(연습 문제)</th><th>시험(처음 보는 문제)</th></tr>' +
      '<tr><td>가까운 이웃 k=1</td><td>' + pct(R.knn1.train) + '</td><td>' + pct(R.knn1.test) + '</td></tr><tr><td>가까운 이웃 k=15</td><td>' + pct(R.knn15.train) + '</td><td>' + pct(R.knn15.test) + '</td></tr>' +
      '<tr><td>질문 나무 깊이 제한 없음</td><td>' + pct(R.treeNone.train) + '</td><td>' + pct(R.treeNone.test) + '</td></tr><tr><td>질문 나무 깊이 5</td><td>' + pct(R.tree5.train) + '</td><td>' + pct(R.tree5.test) + '</td></tr>' +
      '<tr><td>동작 그림 빼고 배운 k=1 → 동작 그림 시험</td><td>' + pct(R.style_knn1.seen) + '</td><td><b>' + pct(R.style_knn1.unseen) + '</b></td></tr><tr><td>동작 그림 빼고 배운 신경망 → 동작 그림 시험</td><td>' + pct(R.style_nn.seen) + '</td><td><b>' + pct(R.style_nn.unseen) + '</b></td></tr></table>' +
      '다섯 번 나눠 시험(교차 검증, 소프트맥스 회귀): ' + R.cv5.map(pct).join(' · ');
  };
  /* 7부: 정밀도·재현율 */
  function dscore(z) { var s = D.det.b; for (var j = 0; j < 16; j++) s += z[j] * D.det.w[j]; return sig(s); }
  var DS_L = Z.map(dscore), DS_R = ZR.map(dscore);
  function prAt(th) { var tp = 0, fp = 0, fn = 0; DS_R.forEach(function (s) { if (s >= th) tp++; else fn++; }); DS_L.forEach(function (s) { if (s >= th) fp++; }); return { tp: tp, fp: fp, fn: fn, p: tp / Math.max(1, tp + fp), r: tp / (tp + fn) }; }
  S.c2_pr = function (host) {
    var g = scaffold(host, '"우리 인물 아님" 검출기 — 기준을 옮기면 놓침과 헛경보가 바뀐다'), th = 0.5;
    function draw() { var m = prAt(th);
      g.sp.items = cards(function (i) { return DS_L[i] >= th ? '#c9302c' : '#c3cbd3'; }, { op: function () { return 0.5; } }).concat(ZR.map(function (z, i) { return { p: to3(z), img: MOS + RC[i], card: i % 5 === 0, color: DS_R[i] >= th ? '#0f8f84' : '#e8590c', r: 3, op: 0.85, ring: DS_R[i] >= th ? null : '#e8590c' }; })); g.sp.render();
      g.out.innerHTML = '기준 <b>' + th.toFixed(2) + '</b> · 걸러낸 그림 ' + (m.tp + m.fp) + '장 중 진짜 참고 그림 ' + m.tp + '장 → 정밀도 <b>' + m.p.toFixed(3) + '</b> · 참고 그림 ' + (m.tp + m.fn) + '장 중 걸러낸 ' + m.tp + '장 → 재현율 <b>' + m.r.toFixed(3) + '</b>' +
        '<br>헛경보(연구실 그림을 아님으로) ' + m.fp + '장 · 놓침 ' + m.fn + '장(주황) · 검출기 정확도(따로 떼어 둔 시험) ' + pct(D.R.det.test) +
        '<br>손 계산 예: 실패가 5%뿐이면 "모두 정상"만 외쳐도 정확도 95%. 걸러낸 25장 중 진짜 실패 18장 → 정밀도 18/25 = 0.72, 진짜 실패 20장 중 18장 → 재현율 18/20 = 0.9.'; }
    rng(g.ctl, '기준', 0.05, 0.95, 0.01, th, function (x) { th = x; draw(); }); draw();
  };
  /* 연습장 */
  S.c2_bench = function (host) {
    var wrap = el('div', null, 'bench'); host.appendChild(wrap); var done = {};
    function board(title, goal, color) { var b = el('section', null, 'wb ' + color); b.appendChild(el('h3', title)); b.appendChild(el('p', goal, 'goal')); var ctl = el('div', null, 'ctl'), out = el('div', null, 'out'); b.appendChild(ctl); b.appendChild(out); wrap.appendChild(b); return { ctl: ctl, out: out, b: b }; }
    function pass(key, ok, out, msg) { if (ok) done[key] = 1; else delete done[key]; out.innerHTML += '<br>' + (ok ? '<b class="pass">합격</b> ' : '<b class="fail">아직</b> ') + msg; var m = document.getElementById('bench-sum'); if (m) m.textContent = Object.keys(done).length + '/4'; }
    /* 1. 이름표 작업대 */
    var A = board('1. 이름표 작업대', '기준 문장을 골라 세 위원의 평균 일치도(코헨 카파)를 0.6 이상으로 — 모의 실험, 문장 하나가 틀리게 붙이는 비율을 줄인다(예시값)', 'blue'), opts = [0, 0, 0, 0], tA = false;
    var CUT = [['모자·안전모를 쓴 그림은 얼굴과 머리색으로 고른다', 0.08], ['흑백 그림은 머리 모양과 장식으로 고른다', 0.07], ['여러 인물이 있으면 가운데 인물로 고른다', 0.1], ['마음에 드는 인물로 고른다', -0.1]];
    function drawA() { var err = 0.45; CUT.forEach(function (c, i) { if (opts[i]) err -= c[1]; }); err = Math.max(0.02, Math.min(0.6, err)); var a = simLabels(err, 11), b = simLabels(err, 22), c = simLabels(err, 33), k = (kappa(a, b) + kappa(a, c) + kappa(b, c)) / 3;
      A.out.innerHTML = '틀리게 붙이는 비율 ' + pct(err) + ' → 평균 카파 <b>' + k.toFixed(3) + '</b>'; pass('a', tA && k >= 0.6, A.out, '기준: 0.6 이상'); }
    CUT.forEach(function (c, i) { chk(A.ctl, c[0], false, function (v) { opts[i] = v ? 1 : 0; tA = true; drawA(); }); }); drawA();
    /* 2. 경계선 작업대 */
    var B = board('2. 경계선 작업대', '특징 축 세 개를 골라 "하루인가" 경계면을 배우고, 시험 정확도 90% 이상 만들기', 'blue'), ax = [0, 1, 2], tB = false;
    function drawB() { var tri = [], tei = []; for (var i = 0; i < n; i++) (TE[i] ? tei : tri).push(i); var X = tri.map(function (i) { return ax.map(function (a) { return Z[i][a]; }); }), yb = tri.map(function (i) { return Y[i] === 0 ? 1 : 0; });
      var m = fitLogit(X, yb, 300, 1e-3), ok = 0; tei.forEach(function (i) { var s = m.b; ax.forEach(function (a, j) { s += m.w[j] * Z[i][a]; }); if ((s >= 0 ? 1 : 0) === (Y[i] === 0 ? 1 : 0)) ok++; });
      var accB = ok / tei.length; B.out.innerHTML = '고른 축 ' + ax.map(function (a) { return a + 1; }).join(' · ') + ' → 시험 정확도 <b>' + pct(accB) + '</b> (모두 "아님"이라고 하면 ' + pct(D.R.lr_haru.base) + ')'; pass('b', tB && accB >= 0.9, B.out, '기준: 90% 이상 — 560가지 조합 중 몇 개만 넘습니다'); }
    [0, 1, 2].forEach(function (j) { sel(B.ctl, '축 ' + (j + 1), Array.apply(null, { length: 16 }).map(function (_, a) { return [a, '특징 축 ' + (a + 1)]; }), ax[j], function (v) { ax[j] = +v; tB = true; drawB(); }); }); drawB();
    /* 3. 나무 작업대 */
    var C = board('3. 나무 작업대', '머리 영역 색 세 숫자로 질문 나무를 배워, 깊이 3 이하에서 시험 80% 이상', 'blue'), dC = 1, leafC = 3, tC = false;
    function drawC() { if (!RD) return; var te = faceSplit(), tr = []; RD.f.forEach(function (f, i) { if (!te[i]) tr.push(i); }); var t = cart(RD.f, RD.lab, tr, 0, dC, leafC), ok = 0, ns = 0;
      RD.f.forEach(function (f, i) { if (te[i]) { ns++; if (pred(t, f) === RD.lab[i]) ok++; } }); C.out.innerHTML = '깊이 ' + dC + ' · 잎 하나에 최소 ' + leafC + '장 → 시험 <b>' + pct(ok / ns) + '</b>'; pass('c', tC && dC <= 3 && ok / ns >= 0.8, C.out, '기준: 깊이 3 이하, 80% 이상'); }
    rng(C.ctl, '깊이', 1, 6, 1, 1, function (x) { dC = x; tC = true; drawC(); }); rng(C.ctl, '잎 하나의 최소 장수', 1, 40, 1, 3, function (x) { leafC = x; tC = true; drawC(); }); drawC();
    /* 4. 검사 데스크 */
    var E = board('4. 검사 데스크', '"우리 인물 아님" 검출기의 기준을 옮겨, 재현율 0.9 이상에서 정밀도를 가장 높게', 'green'), thE = 0.5, tE = false;
    var bestP = 0; for (var t = 0.01; t < 1; t += 0.01) { var m = prAt(t); if (m.r >= 0.9) bestP = Math.max(bestP, m.p); }
    function drawE() { var m = prAt(thE); E.out.innerHTML = '기준 ' + thE.toFixed(2) + ' → 재현율 <b>' + m.r.toFixed(3) + '</b> · 정밀도 <b>' + m.p.toFixed(3) + '</b> (재현율 0.9 이상에서 낼 수 있는 가장 높은 정밀도 ' + bestP.toFixed(3) + ')';
      pass('d', tE && m.r >= 0.9 && m.p >= bestP - 0.002, E.out, '기준: 재현율 0.9 이상 + 가장 높은 정밀도'); }
    rng(E.ctl, '기준', 0.01, 0.99, 0.01, 0.5, function (x) { thE = x; tE = true; drawE(); }); drawE();
    wrap.insertBefore(el('p', '합격한 작업대: <b id="bench-sum">0/4</b>', 'small'), wrap.firstChild);
  };
  document.querySelectorAll('[data-scene]').forEach(function (h) { var f = S[h.dataset.scene]; if (f) f(h); });
})();
