/* 분류편 0 · 규칙으로 가르기 — 3D 규칙 상자 장면과 연습장. 새로 작성. RuleCore(rule_core.js) 사용 */
(function () {
  var RC = RuleCore, D = RC.D, F = D.f, L = D.lab, n = F.length, P3 = F.map(RC.to3), CARD = '../../assets/faces/', NEWC = '../../assets/faces_new/';
  var NF = D.new.map(function (x) { return x.f; }), NL = D.new.map(function (x) { return x.lab; });
  var rc = Space3D.rng(3), CS = {}; while (Object.keys(CS).length < 140) CS[Math.floor(rc() * n)] = 1;
  var BOXC = { haru: '#e86fa0', sia: '#2b2f3a', moa: '#b08900' };
  function el(t, h, c) { var e = document.createElement(t); if (h != null) e.innerHTML = h; if (c) e.className = c; return e; }
  function scaffold(host, label) { var box = el('div'), ctl = el('div', null, 'ctl'), out = el('div', null, 'out'), grid = el('div', null, 'grid'); host.appendChild(box); host.appendChild(ctl); host.appendChild(out); host.appendChild(grid);
    return { sp: new Space3D(box, { axes: RC.FEAT, label: label }), ctl: ctl, out: out, grid: grid }; }
  function btn(ctl, label, f) { var b = el('button', label); b.type = 'button'; b.addEventListener('click', f); ctl.appendChild(b); return b; }
  function sel(ctl, label, opts, v0, f) { var l = el('label', label + ' '), s = el('select'); opts.forEach(function (o) { var op = el('option', o[1]); op.value = o[0]; if (o[0] == v0) op.selected = true; s.appendChild(op); }); s.addEventListener('change', function () { f(s.value); }); l.appendChild(s); ctl.appendChild(l); return s; }
  function rng(ctl, label, a, b, step, v0, f) { var l = el('label', label + ' '), r = el('input'), v = el('b', String(v0)); r.type = 'range'; r.min = a; r.max = b; r.step = step; r.value = v0; r.addEventListener('input', function () { v.textContent = r.value; f(+r.value); }); l.appendChild(r); l.appendChild(v); ctl.appendChild(l); return r; }
  function chk(ctl, label, v0, f) { var l = el('label'), c = el('input'); c.type = 'checkbox'; c.checked = !!v0; c.addEventListener('change', function () { f(c.checked); }); l.appendChild(c); l.appendChild(document.createTextNode(' ' + label)); ctl.appendChild(l); return c; }
  function fig(grid, src, cap, ring) { var f = el('figure'), im = el('img'); im.src = src; if (ring) im.style.borderColor = ring; f.appendChild(im); f.appendChild(el('figcaption', cap)); grid.appendChild(f); }
  function cards(pred, o) { o = o || {}; return F.map(function (f, i) { return { p: P3[i], img: CARD + D.name[i], card: o.card ? o.card(i) : !!CS[i], color: RC.WHO[pred ? pred[i] : L[i]][1], r: 3, op: o.op ? o.op(i) : 0.85, ring: o.ring ? o.ring(i) : (pred && pred[i] !== L[i] ? (pred[i] === 'unknown' ? '#9aa5b1' : '#c9302c') : null), title: RC.WHO[L[i]][0] }; }); }
  function line3(s) { return '맞힘 <b>' + s.ok + '</b> · 틀림 <b>' + s.wrong + '</b> · 모름 <b>' + s.unknown + '</b> / ' + s.n + '장 · 두 규칙 이상이 함께 맞는 그림 <b>' + s.conflict + '</b>'; }
  function ruleText(rules) { return rules.map(function (r, i) { return (i + 1) + '. ' + r[1].map(function (c) { var t = RC.FEAT[c[0]]; var lo = c[1] > -0.99 && c[1] !== 0; return (lo ? t + ' ≥ ' + c[1] : '') + (lo && c[2] < 0.99 ? ' 그리고 ' : '') + (c[2] < 0.99 ? t + ' < ' + c[2] : ''); }).join(' 그리고 ') + ' → <b>' + RC.WHO[r[0]][0] + '</b>'; }).join('<br>'); }
  var S = {};

  /* 1부: 규칙 = 조건과 결과 */
  S.c0_rule = function (host) {
    var g = scaffold(host, '얼굴 537장을 머리 영역의 세 숫자로 놓고, 사람이 쓴 규칙 상자로 가르기'), on = [true, true, true], pick = 0;
    function cur() { return D.rules.filter(function (r, i) { return on[i]; }); }
    function draw() { var rules = cur(), s = RC.score(rules, F, L);
      g.sp.items = cards(s.pred, { ring: function (i) { return i === pick ? '#e8590c' : (s.pred[i] !== L[i] ? (s.pred[i] === 'unknown' ? '#9aa5b1' : '#c9302c') : null); }, card: function (i) { return i === pick || !!CS[i]; } });
      g.sp.extras = function (api, layer) { if (layer === 'front') rules.forEach(function (r) { RC.drawBox(api, r, BOXC[r[0]]); }); }; g.sp.render();
      g.grid.innerHTML = ''; fig(g.grid, CARD + D.name[pick], '고른 얼굴 · 실제 ' + RC.WHO[L[pick]][0], '#e8590c');
      g.out.innerHTML = '<span class="small">규칙(위에서부터 차례로 봄)</span><br>' + ruleText(rules) + '<br>' + line3(s) +
        '<br>고른 얼굴: 밝기 ' + F[pick][0].toFixed(3) + ' · 붉은기 ' + F[pick][1].toFixed(3) + ' · 노란기 ' + F[pick][2].toFixed(3) + ' — <b>' + RC.why(rules, F[pick]) + '</b>'; }
    D.rules.forEach(function (r, i) { chk(g.ctl, RC.WHO[r[0]][0] + ' 규칙', true, function (c) { on[i] = c; draw(); }); });
    rng(g.ctl, '얼굴 번호', 0, n - 1, 1, 0, function (v) { pick = v; draw(); }); draw();
  };
  /* 2부: 순서와 충돌 */
  S.c0_order = function (host) {
    var g = scaffold(host, '같은 규칙 세 줄, 보는 순서만 바꾸기'), order = 0;
    var ORD = [[0, 1, 2], [1, 0, 2], [2, 1, 0]], NAME = ['모아 → 하루 → 시아', '하루 → 모아 → 시아', '시아 → 하루 → 모아'];
    function draw() { var rules = ORD[order].map(function (k) { return D.rules[k]; }), s = RC.score(rules, F, L), both = F.map(function (f) { return rules.filter(function (r) { return RC.match(r, f); }).length >= 2; });
      g.sp.items = cards(s.pred, { card: function (i) { return both[i] && i % 3 === 0 || !!CS[i] && !both[i] && i % 4 === 0; }, ring: function (i) { return both[i] ? '#e8590c' : null; } });
      g.sp.extras = function (api, layer) { if (layer === 'front') rules.forEach(function (r) { RC.drawBox(api, r, BOXC[r[0]]); }); }; g.sp.render();
      var moaAsHaru = 0; F.forEach(function (f, i) { if (L[i] === 'moa' && s.pred[i] === 'haru') moaAsHaru++; });
      g.out.innerHTML = '보는 순서: <b>' + NAME[order] + '</b><br>' + line3(s) + '<br>주황 테두리 = 두 상자에 함께 든 그림(126장). 순서를 바꿔도 이 수는 같지만, 그 그림들이 <b>누구로 판정되는지</b>가 바뀝니다. 모아를 하루로 판정한 수: <b>' + moaAsHaru + '</b>'; }
    sel(g.ctl, '보는 순서', NAME.map(function (t, i) { return [i, t]; }), 0, function (v) { order = +v; draw(); }); draw();
  };
  /* 3부: 조합 폭발 */
  S.c0_explode = function (host) {
    var g = scaffold(host, '특징 3개 × 값 v가지 = 작은 정육면체 v³개 — 규칙 하나가 하나를 덮는다'), v = 4, nf = 5, R = 100;
    function draw() { var tot = Math.pow(v, nf), cov = Math.min(R, tot) / tot, lat = Math.pow(v, 3), covL = Math.round(cov * lat), items = [], k = 0, rr = Space3D.rng(7), mark = {};
      while (Object.keys(mark).length < covL) mark[Math.floor(rr() * lat)] = 1;
      for (var a = 0; a < v; a++) for (var b = 0; b < v; b++) for (var c = 0; c < v; c++) { var p = [a, b, c].map(function (t) { return v === 1 ? 0 : (t / (v - 1) - 0.5) * 1.6; }); items.push({ p: p, card: false, color: mark[k] ? '#0f8f84' : '#d5dbe1', r: mark[k] ? 5 : 3, op: mark[k] ? 0.95 : 0.6 }); k++; }
      g.sp.items = items; g.sp.extras = null; g.sp.render();
      g.out.innerHTML = '특징 <b>' + nf + '</b>개 × 값 <b>' + v + '</b>가지 = 조합 <b>' + tot.toLocaleString() + '</b>가지 · 규칙 ' + R + '개가 하나씩 덮으면 <b>' + (cov * 100).toFixed(1) + '%</b>' +
        '<br>규칙 ' + R + '개가 서로 부딪칠 수 있는 짝: ' + R + ' × ' + (R - 1) + ' ÷ 2 = <b>' + (R * (R - 1) / 2).toLocaleString() + '</b>쌍 · 그림은 앞 세 특징만 보여 줍니다(초록 = 덮은 조합)'; }
    rng(g.ctl, '특징 수', 1, 8, 1, nf, function (x) { nf = x; draw(); }); rng(g.ctl, '값의 가짓수', 2, 6, 1, v, function (x) { v = x; draw(); }); rng(g.ctl, '규칙 수', 10, 400, 10, R, function (x) { R = x; draw(); }); draw();
  };
  /* 4부: 규칙 밖 = 모름 */
  S.c0_unknown = function (host) {
    var g = scaffold(host, '상자를 넓히면 모름은 줄고 틀림은 는다 — 처음 보는 화풍도 넣어 보기'), wide = 0, showNew = false;
    function widen(r) { return [r[0], r[1].map(function (c) { return [c[0], c[1] > -0.99 ? +(c[1] - wide).toFixed(3) : c[1], c[2] < 0.99 ? +(c[2] + wide).toFixed(3) : c[2]]; })]; }
    function draw() { var rules = D.rules.map(widen), s = RC.score(rules, F, L), sn = RC.score(rules, NF, NL);
      var items = showNew ? D.new.map(function (x, i) { return { p: RC.to3(x.f), img: NEWC + x.name, card: true, color: RC.WHO[sn.pred[i]][1], ring: sn.pred[i] === x.lab ? null : (sn.pred[i] === 'unknown' ? '#9aa5b1' : '#c9302c'), title: RC.WHO[x.lab][0] }; }) : cards(s.pred);
      g.sp.items = items; g.sp.extras = function (api, layer) { if (layer === 'front') rules.forEach(function (r) { RC.drawBox(api, r, BOXC[r[0]]); }); }; g.sp.render();
      g.out.innerHTML = '상자 넓히기 <b>' + wide.toFixed(2) + '</b><br>연구실 얼굴: ' + line3(s) + '<br>처음 보는 화풍(1편에서 받은 다시 그리기·갤러리 그림의 얼굴 ' + sn.n + '장): 맞힘 <b>' + sn.ok + '</b> · 틀림 <b>' + sn.wrong + '</b> · 모름 <b>' + sn.unknown + '</b>';
      g.grid.innerHTML = ''; if (showNew) D.new.forEach(function (x, i) { if (sn.pred[i] !== x.lab) fig(g.grid, NEWC + x.name, RC.WHO[x.lab][0] + ' → ' + RC.WHO[sn.pred[i]][0], '#c9302c'); }); }
    rng(g.ctl, '상자 넓히기', 0, 0.1, 0.01, 0, function (x) { wide = x; draw(); }); chk(g.ctl, '처음 보는 화풍 얼굴로 바꿔 보기', false, function (c) { showNew = c; draw(); }); draw();
  };
  /* 5부: 말로 다 적을 수 없는 판단 */
  S.c0_tacit = function (host) {
    var g = scaffold(host, '규칙이 틀린 얼굴들 — 사람 눈에는 바로 보이는데 세 숫자로는 갈리지 않는다'), s = RC.score(D.rules, F, L);
    g.sp.items = cards(s.pred, { card: function (i) { return s.pred[i] !== L[i] && s.pred[i] !== 'unknown'; }, op: function (i) { return s.pred[i] !== L[i] ? 0.9 : 0.25; } }); g.sp.render();
    F.forEach(function (f, i) { if (s.pred[i] !== L[i] && s.pred[i] !== 'unknown') fig(g.grid, CARD + D.name[i], RC.WHO[L[i]][0] + '인데 ' + RC.WHO[s.pred[i]][0], '#c9302c'); });
    g.out.innerHTML = '규칙이 다른 인물로 판정한 얼굴 <b>' + s.wrong + '</b>장(붉은 테두리 카드). 사람은 얼굴형·눈·장식을 함께 보고 곧바로 알아보지만, 그 판단을 규칙 몇 줄로 다 적기는 어렵습니다 — 작화 선생님의 "어딘가 이상해"도 같습니다.';
  };
  /* 연습장 */
  S.c0_bench = function (host) {
    var wrap = el('div', null, 'bench'); host.appendChild(wrap);
    var TF = D.test.map(function (k) { return F[k]; }), TL = D.test.map(function (k) { return L[k]; }), done = {};
    function board(title, goal, color) { var b = el('section', null, 'wb ' + color); b.appendChild(el('h3', title)); b.appendChild(el('p', goal, 'goal')); var ctl = el('div', null, 'ctl'), out = el('div', null, 'out'); b.appendChild(ctl); b.appendChild(out); wrap.appendChild(b); return { ctl: ctl, out: out, b: b }; }
    function pass(key, ok, out, msg) { if (ok) done[key] = 1; out.innerHTML += '<br>' + (ok ? '<b class="pass">합격</b> ' : '<b class="fail">아직</b> ') + msg; var m = document.getElementById('bench-sum'); if (m) m.textContent = Object.keys(done).length + '/4'; }
    /* 1. 규칙 작성대 */
    var A = board('1. 규칙 작성대', '규칙의 기준값을 직접 정해 시험 얼굴 18장 중 15장 이상 맞히기 — 규칙 세 줄로 이 시험지에서 낼 수 있는 가장 높은 점수가 15장입니다(규칙의 천장)', 'blue'), ra = RC.copyRules(D.rules), touched = false;
    ra[0][1][0][1] = 0.12; ra[1][1][0][1] = 0.12; ra[2][1][0][2] = 0.4;   /* 일부러 어긋난 시작값 */
    function drawA() { var s = RC.score(ra, TF, TL); A.out.innerHTML = ruleText(ra) + '<br>시험 18장: 맞힘 <b>' + s.ok + '</b> · 틀림 ' + s.wrong + ' · 모름 ' + s.unknown; pass('a', touched && s.ok >= 15, A.out, '기준: 15장 이상(직접 조작해야 판정)'); }
    [['모아: 노란기 ≥', 0, 0, 1], ['하루: 붉은기 ≥', 1, 0, 1], ['시아: 밝기 <', 2, 0, 2], ['시아: 붉은기 <', 2, 1, 2]].forEach(function (q) {
      rng(A.ctl, q[0], q[0].indexOf('밝기') > 0 ? 0.3 : -0.02, q[0].indexOf('밝기') > 0 ? 0.8 : 0.2, 0.01, ra[q[1]][1][q[2]][q[3]], function (x) { ra[q[1]][1][q[2]][q[3]] = x; touched = true; drawA(); }); });
    drawA();
    /* 2. 충돌 해결대 */
    var B = board('2. 충돌 해결대', '조건을 더해 두 규칙이 함께 맞는 그림을 0장으로, 맞힘은 420장 이상 유지(연구실 얼굴 537장)', 'blue'), ex = [false, false, false];
    function drawB() { var r = RC.copyRules(D.rules); if (ex[0]) r[1][1].push([2, -1, 0.02]); if (ex[1]) r[2][1].push([2, -1, 0.02]); if (ex[2]) r[2][1].push([0, 0, 0.3]);
      var s = RC.score(r, F, L); B.out.innerHTML = ruleText(r) + '<br>' + line3(s); pass('b', (ex[0] || ex[1] || ex[2]) && s.conflict === 0 && s.ok >= 420, B.out, '기준: 함께 맞는 그림 0장, 맞힘 420 이상'); }
    chk(B.ctl, '하루 규칙에 "노란기 < 0.02" 더하기', false, function (c) { ex[0] = c; drawB(); }); chk(B.ctl, '시아 규칙에 "노란기 < 0.02" 더하기', false, function (c) { ex[1] = c; drawB(); }); chk(B.ctl, '시아 규칙에 "밝기 ≥ 0.3" 더하기', false, function (c) { ex[2] = c; drawB(); }); drawB();
    /* 3. 폭발 계산기 */
    var C = board('3. 폭발 계산기', '특징 5개 × 값 4가지(1,024가지), 규칙 예산 100개. 규칙 하나가 정하는 특징 수를 줄여(나머지는 "상관없음") 덮는 비율 50% 이상 만들기', 'green'), sfix = 5, tC = false;
    function drawC() { var each = Math.pow(4, 5 - sfix), cov = Math.min(1, 100 * each / 1024), q = Math.pow(sfix / 5, 2), pc = Math.pow(q * 0.25 + (1 - q), 5);
      C.out.innerHTML = '규칙 하나가 정하는 특징 <b>' + sfix + '</b>개 → 규칙 하나가 덮는 조합 4^' + (5 - sfix) + ' = <b>' + each + '</b>가지 · 100개로 덮는 비율(겹침 없다고 칠 때) <b>' + (cov * 100).toFixed(1) + '%</b>' +
        '<br>대신 두 규칙이 같은 조합을 함께 덮을 가능성(규칙을 아무렇게나 쓸 때 어림) ≈ <b>' + (pc * 100).toFixed(1) + '%</b> → 4,950쌍 중 약 <b>' + Math.round(4950 * pc) + '</b>쌍';
      pass('c', tC && cov >= 0.5, C.out, '기준: 50% 이상 — 넓게 쓸수록 덮지만, 충돌도 함께 는다'); }
    rng(C.ctl, '규칙 하나가 정하는 특징 수', 1, 5, 1, 5, function (x) { sfix = x; tC = true; drawC(); }); drawC();
    /* 4. 예외 진단 데스크 */
    var E = board('4. 예외 진단 데스크', '규칙이 틀린 처음 보는 화풍 얼굴 다섯 장 — 가장 그럴듯한 원인 고르기', 'blue');
    var CASES = [['c1_r2_03.webp', 'a'], ['g1_g3_13.webp', 'b'], ['c1_r1_01.webp', 'c'], ['g1_g4_18.webp', 'd'], ['g1_g7_34.webp', 'e']];
    var OPT = [['', '고르세요'], ['a', '흑백 그림이라 머리색 숫자가 없다'], ['b', '분홍 배경이 머리 영역에 섞여 다른 인물의 색이 되었다'], ['c', '옅게 칠한 화풍이라 기준값을 살짝 넘었다'], ['d', '머리 위의 밝은 창·하늘이 머리 영역에 들어갔다(얼굴 자리 어긋남)'], ['e', '흰 머리띠와 밝은 머리색이 머리 영역을 하얗게 만들었다']];
    var ans = {}, gE = el('div', null, 'grid'); E.b.insertBefore(gE, E.out);
    function drawE() { var ok = CASES.filter(function (c, i) { return ans[i] === c[1]; }).length; E.out.innerHTML = '맞힌 원인 <b>' + ok + '</b>/5'; pass('d', ok === 5, E.out, '기준: 5/5'); }
    CASES.forEach(function (c, i) { var x = D.new.filter(function (q) { return q.name === c[0]; })[0], pred = RC.judge(D.rules, x.f), f = el('figure'), im = el('img'); im.src = NEWC + c[0]; f.appendChild(im);
      f.appendChild(el('figcaption', RC.WHO[x.lab][0] + ' → 판정 ' + RC.WHO[pred][0] + '<br><small>밝기 ' + x.f[0].toFixed(3) + ' · 붉은기 ' + x.f[1].toFixed(3) + ' · 노란기 ' + x.f[2].toFixed(3) + '</small>'));
      var s = el('select'); OPT.forEach(function (o) { var op = el('option', o[1]); op.value = o[0]; s.appendChild(op); }); s.addEventListener('change', function () { ans[i] = s.value; drawE(); }); f.appendChild(s); gE.appendChild(f); });
    drawE();
    var sum = el('p', '합격한 작업대: <b id="bench-sum">' + Object.keys(done).length + '/4</b>', 'small'); wrap.insertBefore(sum, wrap.firstChild);
  };
  document.querySelectorAll('[data-scene]').forEach(function (h) { var f = S[h.dataset.scene]; if (f) f(h); });
})();
