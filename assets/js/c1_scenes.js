/* 분류편 1 · 3D 장면 — 참고 그림 567장(REFS). 카드는 모자이크 그림만 쓴다. */
(function () {
  var I = REFS.items, N = I.length, CARD = '../assets/refs_mosaic/';
  var COL = ['#2458d6', '#e8590c', '#0f8f84', '#9c36b5', '#c9302c', '#b08900', '#5c6b7a', '#d6336c', '#2b8a3e', '#1098ad', '#7048e8', '#a0522d'];
  var rc = Space3D.rng(3), CARDSET = {}; while (Object.keys(CARDSET).length < 160) CARDSET[Math.floor(rc() * N)] = 1;
  var RES = I.map(function (x) { return [x.z[0] * 0.95, x.z[1] * 0.95, x.z[2] * 0.95]; }), PX = I.map(function (x) { return x.px; });
  var byCard = {}; I.forEach(function (x, i) { byCard[x.c] = i; });
  function el(tag, html, cls) { var e = document.createElement(tag); if (html != null) e.innerHTML = html; if (cls) e.className = cls; return e; }
  function scaffold(host, label, axes) {
    var box = el('div'), ctl = el('div', null, 'ctl'), out = el('div', null, 'out'); host.appendChild(box); host.appendChild(ctl); host.appendChild(out);
    var sp = new Space3D(box, { axes: axes || ['특징 축 1', '특징 축 2', '특징 축 3'], label: label }); return { sp: sp, ctl: ctl, out: out };
  }
  function btn(ctl, label, f) { var b = el('button', label); b.type = 'button'; b.addEventListener('click', f); ctl.appendChild(b); return b; }
  function sel(ctl, label, opts, f) { var l = el('label', label + ' '), s = el('select'); opts.forEach(function (o) { var op = el('option', o[1]); op.value = o[0]; s.appendChild(op); }); s.addEventListener('change', function () { f(s.value); }); l.appendChild(s); ctl.appendChild(l); return s; }
  function chk(ctl, label, f) { var l = el('label'), c = el('input'); c.type = 'checkbox'; c.addEventListener('change', function () { f(c.checked); }); l.appendChild(c); l.appendChild(document.createTextNode(' ' + label)); ctl.appendChild(l); return c; }
  function item(i, p, color, o) { o = o || {}; return { p: p, img: CARD + I[i].c, card: o.card == null ? !!CARDSET[i] : o.card, color: color, r: o.r || 3, op: o.op, ring: o.ring }; }
  function gray(b) { var v = Math.round(40 + b * 200); return 'rgb(' + v + ',' + v + ',' + v + ')'; }
  function heat(t) { t = Math.max(0, Math.min(1, t)); var r = Math.round(36 + t * (201 - 36)), g = Math.round(88 + t * (48 - 88)), b = Math.round(214 + t * (44 - 214)); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
  function sq(a, b, d) { var s = 0; for (var j = 0; j < d; j++) s += (a[j] - b[j]) * (a[j] - b[j]); return s; }
  function kmeans(d, K, seed) {
    var rr = Space3D.rng(seed || 7), Z = I.map(function (x) { return x.z; }), cs = [Z[Math.floor(rr() * N)].slice(0, d)];
    while (cs.length < K) { var D = Z.map(function (z) { return Math.min.apply(null, cs.map(function (c) { return sq(z, c, d); })); }), tot = D.reduce(function (a, b) { return a + b; }, 0), x = rr() * tot, k = 0; while ((x -= D[k]) > 0 && k < N - 1) k++; cs.push(Z[k].slice(0, d)); }
    var st = { cs: cs, d: d, K: K, it: 0 };
    st.assign = function () { st.a = Z.map(function (z) { var b = 0, bd = 1e9; st.cs.forEach(function (c, k) { var v = sq(z, c, d); if (v < bd) { bd = v; b = k; } }); return b; }); };
    st.update = function () { return st.cs.map(function (c, k) { var s = new Array(d).fill(0), n = 0; Z.forEach(function (z, i) { if (st.a[i] === k) { n++; for (var j = 0; j < d; j++) s[j] += z[j]; } }); return n ? s.map(function (v) { return v / n; }) : c; }); };
    st.step = function () { var nx = st.update(), mv = nx.some(function (c, k) { return sq(c, st.cs[k], d) > 1e-10; }); st.cs = nx; st.assign(); st.it++; return mv; };
    st.J = function () { return Z.reduce(function (s, z, i) { return s + sq(z, st.cs[st.a[i]], d); }, 0); };
    st.c3 = function () { return st.cs.map(function (c, k) { var s = [0, 0, 0], n = 0; I.forEach(function (x, i) { if (st.a[i] === k) { n++; s[0] += RES[i][0]; s[1] += RES[i][1]; s[2] += RES[i][2]; } }); return n ? s.map(function (v) { return v / n; }) : [0, 0, 0]; }); };
    st.assign(); return st;
  }
  function majority(a, K, lab) { var out = []; for (var k = 0; k < K; k++) { var c = {}; a.forEach(function (x, i) { if (x === k) c[lab[i]] = (c[lab[i]] || 0) + 1; }); var best = -1, bn = 0, tot = 0; for (var w in c) { tot += c[w]; if (c[w] > bn) { bn = c[w]; best = +w; } } out.push({ lab: best, n: tot, hit: bn }); } return out; }
  function legend(host, rows) { var L = host.querySelector('.legend') || host.appendChild(el('div', null, 'legend')); L.innerHTML = rows.map(function (r) { return '<span><i style="background:' + r[0] + '"></i>' + r[1] + '</span>'; }).join(''); }

  var S = {};
  /* 1부: 픽셀 지도 ↔ 특징 지도 */
  S.c1_pixel = function (host) {
    var g = scaffold(host, '참고 그림 567장을 픽셀 숫자와 미리 학습된 특징으로 놓은 두 지도', ['축 1', '축 2', '축 3']), mode = 'res', u = 1, color = 'bright';
    function pos(i) { var a = PX[i], b = RES[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
    function draw() {
      g.sp.items = I.map(function (x, i) { var c = color === 'bright' ? gray(x.b) : COL[(mode === 'res' ? x.cr : x.cp) % 12]; return item(i, pos(i), c); });
      g.sp.render();
      g.out.innerHTML = '지금 지도: <b>' + (mode === 'res' ? '미리 학습된 특징(ResNet-50)' : '픽셀') + '</b> · 색: ' + (color === 'bright' ? '그림의 평균 밝기(어두울수록 짙은 회색)' : '그 지도에서 지은 무리 12개') +
        '<br>무리별 평균 밝기의 퍼짐 — 픽셀 무리 <b>0.144</b> · 특징 무리 <b>0.067</b> · 두 방식 무리의 일치 지수 <b>0.04</b>(0이면 무관, 1이면 같음)' +
        '<br>' + (mode === 'px' ? '픽셀 지도에서는 밝은 그림과 어두운 그림이 갈립니다. 그림 종류보다 밝기·배경이 자리를 정합니다.' : '특징 지도에서는 밝기가 섞여 있고, 그림 종류끼리 모입니다.');
    }
    function go(m) { if (m === mode) return; var from = u, to = m === 'res' ? 1 : 0; mode = m; g.sp.tween(function (t) { u = from + (to - from) * t; draw(); }, 900); }
    btn(g.ctl, '픽셀 지도', function () { go('px'); }); btn(g.ctl, '특징 지도', function () { go('res'); });
    sel(g.ctl, '색', [['bright', '밝기'], ['cl', '무리']], function (v) { color = v; draw(); });
    draw();
  };
  /* 2부: 겹친 그림 */
  S.c1_dups = function (host) {
    var g = scaffold(host, '지문으로 찾은 겹친 그림을 이은 지도'), pairs = [];
    I.forEach(function (x, i) { if (x.dup && byCard['m_' + ('000' + x.dup).slice(-4) + '.webp'] != null) pairs.push([i, byCard['m_' + ('000' + x.dup).slice(-4) + '.webp']]); });
    var on = {}; pairs.forEach(function (p) { on[p[0]] = on[p[1]] = 1; });
    g.sp.items = I.map(function (x, i) { return item(i, RES[i], on[i] ? '#c9302c' : '#c3cbd3', { card: !!on[i] || !!CARDSET[i], op: on[i] ? 1 : 0.5 }); });
    g.sp.extras = function (api, layer) { if (layer === 'front') pairs.forEach(function (p) { api.line(RES[p[0]], RES[p[1]], { stroke: '#c9302c', 'stroke-width': 2 }); }); };
    g.sp.render();
    g.out.innerHTML = '지문(64자리) 차이 6 이하로 같은 그림으로 본 쌍 <b>' + pairs.length + '쌍</b> — 568장에서 12장을 지워 556장이 남았습니다(읽기 거절 1장은 지도에서 뺌).<br>같은 그림은 거의 같은 자리에 겹쳐 놓입니다. 눈으로 보면 지문이 놓친 같은 그림이 다섯 묶음 더 있습니다(다시 저장하며 조금 잘리거나 크기가 바뀐 그림).';
  };
  /* 3부: k-평균 */
  S.c1_kmeans = function (host) {
    var g = scaffold(host, '참고 그림 567장을 이름표 없이 무리 12개로 짓기'), km = kmeans(16, 12), gt = 0, pile = [], u = 0, placed = false, r = Space3D.rng(11);
    for (var i = 0; i < N; i++) pile.push([(r() - 0.5) * 0.6, -0.95 + r() * 0.25, (r() - 0.5) * 0.6]);
    function pos(i, c3) { var p = [pile[i][0] + (RES[i][0] - pile[i][0]) * u, pile[i][1] + (RES[i][1] - pile[i][1]) * u, pile[i][2] + (RES[i][2] - pile[i][2]) * u]; if (gt && c3) { var c = c3[km.a[i]]; p = p.map(function (v, j) { return v + (c[j] - v) * gt * 0.65; }); } return p; }
    function draw() {
      var c3 = placed ? km.c3() : null;
      g.sp.items = I.map(function (x, i) { return item(i, pos(i, c3), !placed && u < 0.01 ? '#c3cbd3' : COL[km.a[i]]); });
      g.sp.extras = function (api, layer) { if (layer === 'front' && placed && !gt) c3.forEach(function (c, k) { api.flag(c, COL[k]); }); };
      g.sp.render();
      if (!placed) { g.out.innerHTML = u < 0.01 ? '이름표 없는 그림 567장이 한 더미에 있습니다. <b>‘특징 재서 놓기’</b>를 눌러 보세요.' : '그림마다 특징을 재서 자리로 옮기는 중…'; return; }
      var nx = km.update(), mv = nx.some(function (c, k) { return sq(c, km.cs[k], 16) > 1e-10; }), M = majority(km.a, 12, I.map(function (x) { return x.cr; }));
      g.out.innerHTML = '반복 <b>' + km.it + '번</b> · 거리 제곱의 합 <b>' + km.J().toFixed(1) + '</b> · ' + (mv ? '아직 깃발이 움직입니다.' : '깃발이 멈췄습니다.') +
        (mv ? '' : '<br>무리마다 가장 많은 그림 종류(7부에서 사람이 붙인 이름): ' + M.map(function (m, k) { return '<span style="color:' + COL[k] + '">■</span>' + (REFS.clusterNames[m.lab] || '?') + ' ' + m.n; }).join(' · '));
    }
    function place(cb) { if (placed) { if (cb) cb(); return; } g.sp.tween(function (t) { u = t; draw(); }, 1100, function () { placed = true; draw(); if (cb) cb(); }); }
    btn(g.ctl, '특징 재서 놓기', function () { place(); });
    btn(g.ctl, '한 걸음', function () { gt = 0; place(function () { km.step(); draw(); }); });
    btn(g.ctl, '끝까지', function () { gt = 0; place(function () { for (var q = 0; q < 100 && km.step(); q++); draw(); }); });
    btn(g.ctl, '무리로 모으기', function () { place(function () { g.sp.tween(function (t) { gt = t; draw(); }, 900); }); });
    btn(g.ctl, '처음부터', function () { km = kmeans(16, 12); u = 0; gt = 0; placed = false; draw(); });
    draw();
  };
  /* 4부: 축 수 바꾸기 */
  S.c1_reduce = function (host) {
    var g = scaffold(host, '특징 축 수를 바꾸며 무리 짓기'), d = 3;
    function draw() {
      var km = kmeans(d, 12); for (var q = 0; q < 100 && km.step(); q++);
      var M = majority(km.a, 12, I.map(function (x) { return x.cr; })), hit = M.reduce(function (s, m) { return s + m.hit; }, 0);
      g.sp.items = I.map(function (x, i) { return item(i, RES[i], COL[km.a[i]]); }); g.sp.render();
      g.out.innerHTML = '특징 <b>' + d + '축</b>으로 무리 12개 · 50축으로 지은 무리와 같은 무리에 든 그림 <b>' + hit + '/' + N + '</b>' +
        '<br>앞 3축이 담는 퍼짐: 특징 <b>25%</b> · 픽셀 <b>42%</b>. 지도는 3축으로 그리고, 가르기는 더 많은 축으로 합니다.';
    }
    sel(g.ctl, '쓰는 축', [['3', '3개'], ['8', '8개'], ['16', '16개']], function (v) { d = +v; draw(); }); draw();
  };
  /* 5부: 이상 탐지와 카테고리 필터 */
  S.c1_anomaly = function (host) {
    var g = scaffold(host, '연구실 그림을 정상으로 배운 이상 점수와 카테고리 필터'), score = 'ar', pick = {};
    var CATS = ['노출', '미성년', '교복 느낌', '실존 인물', '텍스트·로고', '유명 작품 인물', '정상'];
    var vals = I.map(function (x) { return x[score]; }), lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    function hasPick(x) { var ks = Object.keys(pick).filter(function (k) { return pick[k]; }); if (!ks.length) return null; return ks.some(function (k) { return k === '정상' ? !x.cat.length : x.cat.indexOf(k) >= 0; }); }
    function draw() {
      vals = I.map(function (x) { return x[score]; }); lo = Math.min.apply(null, vals); hi = Math.max.apply(null, vals);
      var nsel = 0;
      g.sp.items = I.map(function (x, i) { var h = hasPick(x), t = (x[score] - lo) / (hi - lo); if (h) nsel++;
        return item(i, RES[i], heat(t), { card: h == null ? !!CARDSET[i] : (h && nsel <= 200), op: h === false ? 0.12 : 0.9, r: h ? 4 : 3 }); });
      g.sp.render();
      var key = score === 'ar' ? '복원 오차' : '가까운 5장 거리', ks = Object.keys(pick).filter(function (k) { return pick[k] && k !== '정상'; });
      g.out.innerHTML = '색: 이상 점수(' + key + ') — 파랑은 연구실 그림과 가깝고, 빨강은 멂 · 연구실 그림 대 외부 그림을 가르는 힘 <b>' + REFS.labVsRefs + '</b>' +
        (ks.length ? '<br>' + ks.map(function (k) { var a = REFS.auroc[k]; return a ? '<b>' + k + '</b> ' + a.n + '장 · 골라내는 힘(AUROC) <b>' + a[key] + '</b>' : ''; }).join(' · ') : '<br>카테고리를 골라 보세요. 0.5는 동전 던지기, 1.0은 완벽입니다.') +
        '<br>방침 위반 전체(노출 또는 미성년+교복) ' + REFS.auroc['방침 위반(노출 또는 미성년+교복)'].n + '장 · <b>' + REFS.auroc['방침 위반(노출 또는 미성년+교복)'][key] + '</b> — 멀다고 다 위반은 아닙니다.';
    }
    sel(g.ctl, '점수', [['ar', '복원 오차'], ['ak', '가까운 5장 거리']], function (v) { score = v; draw(); });
    CATS.forEach(function (c) { chk(g.ctl, c, function (on) { pick[c] = on; draw(); }); });
    legend(host, [[heat(0), '연구실 그림과 가까움'], [heat(0.5), '중간'], [heat(1), '멂'], ['#c3cbd3', '카드: 모자이크(어려 보임+노출은 색 블록)']]);
    draw();
  };
  /* 6부: 자기지도(준비 중) */
  S.c1_selfsup = function (host) {
    if (typeof C1SS === 'undefined') { host.textContent = '자료를 불러오지 못했습니다.'; return; }
    var g = scaffold(host, '연구실 얼굴 550장 — 픽셀 주성분 지도와 자기지도로 배운 특징 지도', ['축 1', '축 2', '축 3']), mode = 'self', u = 1;
    var CC = { haru: '#d6336c', sia: '#3d3d52', moa: '#b08900', doctor: '#7048e8' }, NM = { haru: '하루', sia: '시아', moa: '모아', doctor: '박사' };
    function draw() {
      var A = C1SS.pixel, B = C1SS.self;
      g.sp.items = C1SS.lab.map(function (w, i) { var a = A[i], b = B[i], t = mode === 'self' ? u : 1 - u; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], img: '../assets/faces/f_' + ('000' + (i + 1)).slice(-4) + '.webp', card: i % 4 === 0, color: CC[w], r: 3 }; });
      g.sp.render();
      var r = C1SS.res, P = r.pixel, S2 = r.self;
      g.out.innerHTML = '<table class="small"><tr><th></th><th>흔든 두 장 맞히기<br><small>시험 ' + r.n_te + '장 중 짝 찾기</small></th><th>같은 인물 이웃<br><small>1-NN 시험 정확도</small></th><th>무리 4개 순도</th></tr>'
        + '<tr><td>픽셀 주성분 16축</td><td>' + P.match + '%</td><td>' + P.knn + '%</td><td>' + P.purity + '%</td></tr>'
        + '<tr><td><b>자기지도 특징 16축</b></td><td><b>' + S2.match + '%</b></td><td>' + S2.knn + '%</td><td>' + S2.purity + '%</td></tr></table>'
        + '<p>이름표 없이 배운 특징은 <b>흔든 같은 얼굴을 알아보는 힘</b>이 ' + P.match + '% → ' + S2.match + '%로 크게 늘었습니다. 그러나 <b>같은 인물끼리 모으는 힘</b>은 나아지지 않았습니다(' + P.knn + '% → ' + S2.knn + '%). 배운 문제(같은 그림 맞히기)와 우리가 원하는 일(인물 가르기)이 다르면 이런 일이 생깁니다 — 결과를 있는 그대로 적습니다.</p>';
    }
    var b1 = btn(g.ctl, '자기지도 특징 지도', function () { mode = 'self'; anim(); }), b2 = btn(g.ctl, '픽셀 지도', function () { mode = 'pixel'; anim(); });
    function anim() { var t0 = performance.now(); u = 0; (function f(t) { u = Math.min(1, (t - t0) / 700); draw(); if (u < 1) requestAnimationFrame(f); })(t0); }
    legend(host, Object.keys(CC).map(function (k) { return [CC[k], NM[k] + ' (색은 채점용 · 학습에는 쓰지 않음)']; }));
    draw();
  };
  /* 7부: 무리 이름 */
  S.c1_names = function (host) {
    var g = scaffold(host, '무리마다 사람이 붙인 이름으로 칠한 지도'), cnt = {};
    I.forEach(function (x) { cnt[x.cr] = (cnt[x.cr] || 0) + 1; });
    g.sp.items = I.map(function (x, i) { return item(i, RES[i], COL[x.cr]); }); g.sp.render();
    legend(host, REFS.clusterNames.map(function (n, k) { return [COL[k], n + ' ' + (cnt[k] || 0)]; }));
    g.out.innerHTML = '무리 12개(특징 50축 k-평균)에 사람이 모음판을 보고 이름을 붙였습니다. 이 이름이 분류 2에서 정답(이름표)이 됩니다.';
  };
  document.querySelectorAll('[data-scene]').forEach(function (h) { var f = S[h.dataset.scene]; if (f) f(h); });
})();
