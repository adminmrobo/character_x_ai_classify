/* 분류편 0 · 단계 실험 패널 (1부). RuleCore(rule_core.js)의 얼굴 537장 자료를 그대로 쓴다. 외부 라이브러리 없음 */
(function () {
  var RC = RuleCore, D = RC.D, F = D.f, L = D.lab, N = F.length, CARD = '../assets/faces/';
  function el(t, h, c) { var e = document.createElement(t); if (h != null) e.innerHTML = h; if (c) e.className = c; return e; }
  function ctl(host) { var c = el('div', null, 'ctl'); host.appendChild(c); return c; }
  function out(host) { var o = el('div', null, 'out'); host.appendChild(o); return o; }
  function rng(c, label, a, b, step, v0, f) { var l = el('label', label + ' '), r = el('input'), v = el('b', String(v0)); r.type = 'range'; r.min = a; r.max = b; r.step = step; r.value = v0;
    r.addEventListener('input', function () { v.textContent = r.value; f(+r.value); }); l.appendChild(r); l.appendChild(v); c.appendChild(l); return r; }
  function bar(parts) { /* parts: [[값, 색, 이름]] */ var tot = parts.reduce(function (s, p) { return s + p[0]; }, 0) || 1;
    return '<div class="sbar">' + parts.map(function (p) { return p[0] ? '<span style="width:' + (p[0] / tot * 100).toFixed(1) + '%;background:' + p[1] + '" title="' + p[2] + ' ' + p[0] + '">' + (p[0] / tot > 0.08 ? p[2] + ' ' + p[0] : '') + '</span>' : ''; }).join('') + '</div>'; }
  var COL = { haru: '#e86fa0', sia: '#3d3d52', moa: '#c9a77a', unknown: '#b9c0c8' }, NM = { haru: '하루', sia: '시아', moa: '모아', unknown: '모름' };
  var S = {};

  /* 1-1 규칙 한 줄: IF 붉은기 ≥ t THEN 하루 */
  S.c0s_rule1 = function (h) {
    var o = out(h), c = ctl(h), t = 0.06;
    function draw() { var cnt = { haru: 0, moa: 0, sia: 0 };
      F.forEach(function (f, i) { if (f[1] >= t) cnt[L[i]]++; });
      var all = cnt.haru + cnt.moa + cnt.sia;
      o.innerHTML = '규칙: <b>IF 붉은기 ≥ ' + t.toFixed(2) + ' THEN 하루</b><br>하루라고 판정한 그림 <b>' + all + '</b>장 = 진짜 하루 <b>' + cnt.haru + '</b> · 모아 <b>' + cnt.moa + '</b> · 시아 <b>' + cnt.sia + '</b>' +
        bar([[cnt.haru, COL.haru, '하루'], [cnt.moa, COL.moa, '모아'], [cnt.sia, COL.sia, '시아']]) +
        '하루 176장 중 찾아낸 비율 <b>' + (cnt.haru / 176 * 100).toFixed(1) + '%</b> · 하루라고 한 것 중 진짜 하루 비율 <b>' + (all ? cnt.haru / all * 100 : 0).toFixed(1) + '%</b><br><span class="small">' +
        (cnt.moa + cnt.sia === 0 ? '섞임은 없지만, 하루도 많이 놓칩니다.' : (cnt.haru > 150 ? '하루는 거의 다 찾지만 다른 인물이 ' + (cnt.moa + cnt.sia) + '장 섞입니다.' : '섞임은 줄었지만 놓친 하루가 늘었습니다.')) + '</span>'; }
    rng(c, '기준값', 0, 0.25, 0.01, t, function (v) { t = v; draw(); }); draw();
  };

  /* 1-2 머리 영역 재기: 얼굴 그림을 캔버스에 그려 직접 평균을 낸다 */
  S.c0s_measure = function (h) {
    var row = el('div', null, 'mrow'), cv = el('canvas'), o = out(h), c = ctl(h), pick = 27; cv.width = 200; cv.height = 200; cv.className = 'mcv'; row.appendChild(cv); h.insertBefore(row, o);
    var ex = [[27, '하루 f_0030'], [3, '시아 f_0006'], [1, '모아 f_0002'], [99, '시아 f_0104(흰 모자)'], [0, '시아 f_0001']];
    var s = el('select'); ex.forEach(function (e) { var op = el('option', e[1]); op.value = e[0]; s.appendChild(op); }); var lb = el('label', '얼굴 '); lb.appendChild(s); c.appendChild(lb);
    var r = rng(c, '또는 번호', 0, N - 1, 1, pick, function (v) { pick = v; draw(); });
    s.addEventListener('change', function () { pick = +s.value; r.value = pick; r.nextSibling.textContent = pick; draw(); });
    function draw() { var im = new Image(); im.onload = function () {
        var x = cv.getContext('2d'), tmp = document.createElement('canvas'); tmp.width = 40; tmp.height = 40; var tx = tmp.getContext('2d'); tx.drawImage(im, 0, 0, 40, 40);
        var px = tx.getImageData(0, 0, 40, 40).data, sr = 0, sg = 0, sb = 0, n = 0;
        for (var yy = 2; yy < 12; yy++) for (var xx = 6; xx < 34; xx++) { var k = (yy * 40 + xx) * 4; sr += px[k]; sg += px[k + 1]; sb += px[k + 2]; n++; }
        var R = sr / n / 255, G = sg / n / 255, B = sb / n / 255;
        x.imageSmoothingEnabled = false; x.clearRect(0, 0, 200, 200); x.drawImage(im, 0, 0, 200, 200); x.strokeStyle = '#e8590c'; x.lineWidth = 3; x.strokeRect(6 * 5, 2 * 5, 28 * 5, 10 * 5);
        var f = F[pick];
        o.innerHTML = '<b>' + NM[L[pick]] + '</b> · ' + D.name[pick] + ' — 주황 테두리 안 점 <b>' + n + '</b>개의 평균<br>빨강 ' + R.toFixed(3) + ' · 초록 ' + G.toFixed(3) + ' · 파랑 ' + B.toFixed(3) +
          '<span class="swatch" style="background:rgb(' + Math.round(R * 255) + ',' + Math.round(G * 255) + ',' + Math.round(B * 255) + ')"></span><br>' +
          '밝기 = (' + R.toFixed(3) + ' + ' + G.toFixed(3) + ' + ' + B.toFixed(3) + ') ÷ 3 = <b>' + ((R + G + B) / 3).toFixed(3) + '</b><br>붉은기 = ' + R.toFixed(3) + ' − ' + G.toFixed(3) + ' = <b>' + (R - G).toFixed(3) + '</b> · 노란기 = ' + G.toFixed(3) + ' − ' + B.toFixed(3) + ' = <b>' + (G - B).toFixed(3) + '</b>' +
          '<br><span class="small">자료에 저장된 값: 밝기 ' + f[0].toFixed(3) + ' · 붉은기 ' + f[1].toFixed(3) + ' · 노란기 ' + f[2].toFixed(3) + ' (웹 그림 압축 탓에 소수 셋째 자리가 조금 다를 수 있습니다)</span>'; };
      im.src = CARD + D.name[pick]; }
    draw();
  };

  /* 1-3 기본값 바꾸기 */
  S.c0s_default = function (h) {
    var o = out(h), c = ctl(h), de = 'unknown';
    [['unknown', '모름'], ['sia', '시아'], ['moa', '모아'], ['haru', '하루']].forEach(function (d) { var b = el('button', '기본값 = ' + d[1]); b.type = 'button'; if (d[0] === de) b.className = 'on';
      b.addEventListener('click', function () { de = d[0]; c.querySelectorAll('button').forEach(function (x) { x.className = ''; }); b.className = 'on'; draw(); }); c.appendChild(b); });
    function draw() { var ok = 0, wr = 0, un = 0, unWho = { sia: 0, moa: 0, haru: 0 };
      F.forEach(function (f, i) { var p = RC.judge(D.rules, f); if (p === 'unknown') { unWho[L[i]]++; p = de; } if (p === 'unknown') un++; else if (p === L[i]) ok++; else wr++; });
      o.innerHTML = '규칙 세 줄(모아 → 하루 → 시아) + 기본값 <b>' + NM[de] + '</b><br>맞힘 <b>' + ok + '</b> · 틀림 <b>' + wr + '</b> · 모름 <b>' + un + '</b> / ' + N + '장' +
        bar([[ok, '#0f8f84', '맞힘'], [wr, '#c9302c', '틀림'], [un, '#b9c0c8', '모름']]) +
        '맞힌 비율 <b>' + (ok / N * 100).toFixed(1) + '%</b> · 틀린 비율 <b>' + (wr / N * 100).toFixed(1) + '%</b><br><span class="small">어느 규칙에도 안 맞은 85장의 실제 인물: 시아 ' + unWho.sia + ' · 모아 ' + unWho.moa + ' · 하루 ' + unWho.haru +
        (de === 'unknown' ? ' — 이 85장은 사람이 다시 볼 목록으로 남습니다.' : ' — 이 중 ' + NM[de] + '가 아닌 ' + (85 - unWho[de]) + '장이 조용히 틀림이 되었습니다.') + '</span>'; }
    draw();
  };

  /* 1-4 판정 영수증 */
  S.c0s_why = function (h) {
    var row = el('div', null, 'mrow'), im = el('img'), o = out(h), c = ctl(h), pick = 27; im.className = 'mcv'; row.appendChild(im); h.insertBefore(row, o);
    var pred = F.map(function (f) { return RC.judge(D.rules, f); });
    var groups = { ok: [], wrong: [], unk: [] }; pred.forEach(function (p, i) { (p === L[i] ? groups.ok : p === 'unknown' ? groups.unk : groups.wrong).push(i); });
    var ptr = { ok: 0, wrong: 0, unk: 0 };
    [['ok', '맞힌 얼굴'], ['wrong', '틀린 얼굴'], ['unk', '모름 얼굴']].forEach(function (g) { var b = el('button', g[1] + ' 다음'); b.type = 'button';
      b.addEventListener('click', function () { var a = groups[g[0]]; pick = a[ptr[g[0]] % a.length]; ptr[g[0]]++; draw(); }); c.appendChild(b); });
    var de = 'unknown', dbox = el('div', null, 'ctl'); h.appendChild(dbox); dbox.appendChild(el('span', '기본값: '));
    [['unknown', '모름'], ['sia', '시아'], ['moa', '모아'], ['haru', '하루']].forEach(function (d) { var bb = el('button', d[1]); bb.type = 'button'; if (d[0] === de) bb.className = 'on';
      bb.addEventListener('click', function () { de = d[0]; dbox.querySelectorAll('button').forEach(function (x) { x.className = ''; }); bb.className = 'on'; draw(); }); dbox.appendChild(bb); });
    var o2 = out(h);
    function drawD() { var ok = 0, wr = 0, un = 0; F.forEach(function (f, i) { var p = pred[i] === 'unknown' ? de : pred[i]; if (p === 'unknown') un++; else if (p === L[i]) ok++; else wr++; });
      o2.innerHTML = '기본값 <b>' + NM[de] + '</b>: 맞힘 <b>' + ok + '</b> · 틀림 <b>' + wr + '</b> · 모름 <b>' + un + '</b> / ' + N + bar([[ok, '#0f8f84', '맞힘'], [wr, '#c9302c', '틀림'], [un, '#b9c0c8', '모름']]) +
        '맞힌 비율 <b>' + (ok / N * 100).toFixed(1) + '%</b> · 틀린 비율 <b>' + (wr / N * 100).toFixed(1) + '%</b>' + (de === 'unknown' ? ' — 모름 85장은 사람이 다시 볼 목록입니다.' : ' — 모름이 사라진 대신 틀림이 늘었고, 늘어난 틀림은 따로 보이지 않습니다.'); }
    function draw() { drawD(); var f = F[pick], p = pred[pick], res = p === L[pick] ? '<b style="color:#0f8f84">맞힘</b>' : (p === 'unknown' ? '<b style="color:#7a8794">모름</b>' : '<b style="color:#c9302c">틀림</b>');
      im.src = CARD + D.name[pick];
      var lines = D.rules.map(function (r, k) { var okr = RC.match(r, f); return (k + 1) + '. ' + r[1].map(function (cn) { var nm = RC.FEAT[cn[0]], v = f[cn[0]].toFixed(3), t = [];
          if (cn[1] > -0.99 && cn[1] !== 0) t.push(nm + ' ' + v + (f[cn[0]] >= cn[1] ? ' ≥ ' : ' < ') + cn[1]); if (cn[2] < 0.99) t.push(nm + ' ' + v + (f[cn[0]] < cn[2] ? ' < ' : ' ≥ ') + cn[2]); return t.join(' 그리고 '); }).join(' 그리고 ') +
          ' → ' + NM[r[0]] + (okr ? ' <b>✔ 맞음</b>' : ' ✘'); });
      o.innerHTML = '실제 인물 <b>' + NM[L[pick]] + '</b> · ' + D.name[pick] + ' · 판정 <b>' + NM[p] + '</b> (' + res + ')<br><span class="small">위에서부터 차례로 봅니다. 처음 맞은 규칙에서 멈춥니다.</span><br>' + lines.join('<br>') +
        '<br>영수증: <b>' + RC.why(D.rules, f) + '</b><br><span class="small">맞힌 얼굴 ' + groups.ok.length + ' · 틀린 얼굴 ' + groups.wrong.length + ' · 모름 얼굴 ' + groups.unk.length + '</span>'; }
    draw();
  };


  /* 1-1 그림을 숫자 표로 펼치기 */
  S.c0s_pixels = function (h) {
    var row = el('div', null, 'mrow'), cv = el('canvas'), o = out(h), c = ctl(h), strip = el('canvas'), pick = 27, px = null, sel = [14, 4];
    cv.width = 240; cv.height = 240; cv.className = 'mcv'; cv.style.width = '240px'; cv.style.height = '240px'; cv.style.cursor = 'crosshair'; row.appendChild(cv); h.insertBefore(row, o);
    strip.width = 1600; strip.height = 3; strip.className = 'pxstrip'; h.insertBefore(strip, o);
    var ex = [[27, '하루 f_0030'], [3, '시아 f_0006'], [1, '모아 f_0002']];
    var s = el('select'); ex.forEach(function (e) { var op = el('option', e[1]); op.value = e[0]; s.appendChild(op); }); var lb = el('label', '얼굴 '); lb.appendChild(s); c.appendChild(lb);
    s.addEventListener('change', function () { pick = +s.value; load(); });
    cv.addEventListener('click', function (e) { var r = cv.getBoundingClientRect(); sel = [Math.floor((e.clientX - r.left) / r.width * 40), Math.floor((e.clientY - r.top) / r.height * 40)]; draw(); });
    function load() { var im = new Image(); im.onload = function () { var t = document.createElement('canvas'); t.width = 40; t.height = 40; var tx = t.getContext('2d'); tx.drawImage(im, 0, 0, 40, 40); px = tx.getImageData(0, 0, 40, 40).data; draw(); }; im.src = CARD + D.name[pick]; }
    function draw() { if (!px) return; var x = cv.getContext('2d'), k, i, j;
      for (j = 0; j < 40; j++) for (i = 0; i < 40; i++) { k = (j * 40 + i) * 4; x.fillStyle = 'rgb(' + px[k] + ',' + px[k + 1] + ',' + px[k + 2] + ')'; x.fillRect(i * 6, j * 6, 6, 6); }
      x.strokeStyle = '#e8590c'; x.lineWidth = 2; x.strokeRect(sel[0] * 6, sel[1] * 6, 6, 6);
      var sx = strip.getContext('2d'); for (i = 0; i < 1600; i++) { k = i * 4; sx.fillStyle = 'rgb(' + px[k] + ',0,0)'; sx.fillRect(i, 0, 1, 1); sx.fillStyle = 'rgb(0,' + px[k + 1] + ',0)'; sx.fillRect(i, 1, 1, 1); sx.fillStyle = 'rgb(0,0,' + px[k + 2] + ')'; sx.fillRect(i, 2, 1, 1); }
      k = (sel[1] * 40 + sel[0]) * 4; var n0 = (sel[1] * 40 + sel[0]) * 3 + 1, rows = '';
      for (j = -1; j <= 1; j++) { var cells = []; for (i = -1; i <= 1; i++) { var xx = sel[0] + i, yy = sel[1] + j; if (xx < 0 || yy < 0 || xx > 39 || yy > 39) { cells.push('—'); continue; } var q = (yy * 40 + xx) * 4; cells.push('(' + px[q] + ', ' + px[q + 1] + ', ' + px[q + 2] + ')'); } rows += '<tr><td>' + cells.join('</td><td>') + '</td></tr>'; }
      o.innerHTML = '<b>' + NM[L[pick]] + '</b> · ' + D.name[pick] + ' — 점 (' + sel[0] + ', ' + sel[1] + ')의 색: 빨강 <b>' + px[k] + '</b> · 초록 <b>' + px[k + 1] + '</b> · 파랑 <b>' + px[k + 2] + '</b>' +
        '<span class="swatch" style="background:rgb(' + px[k] + ',' + px[k + 1] + ',' + px[k + 2] + ')"></span><br>이 점의 숫자는 한 줄로 펼친 4,800개 중 <b>' + n0 + '~' + (n0 + 2) + '</b>번째입니다.' +
        '<table class="small" style="margin-top:6px"><tr><th colspan="3">고른 점과 이웃 점의 (빨강, 초록, 파랑)</th></tr>' + rows + '</table>' +
        '<span class="small">아래 띠: 위에서부터 빨강·초록·파랑 줄. 그림 1,600개 점을 왼쪽 위부터 한 줄로 늘어놓은 모습입니다. 어느 숫자에도 이름이 없습니다.</span>'; }
    load();
  };

  /* 1-3 플로우차트 따라가기 */
  S.c0s_flow = function (h) {
    var svgNS = 'http://www.w3.org/2000/svg', box = el('div'), o = out(h), c = ctl(h), pick = 27, only = false; h.insertBefore(box, o);
    var ex = [[27, '하루 f_0030'], [3, '시아 f_0006'], [1, '모아 f_0002'], [0, '시아 f_0001(틀림)'], [37, '하루 f_0041(모름)']];
    var s = el('select'); ex.forEach(function (e) { var op = el('option', e[1]); op.value = e[0]; s.appendChild(op); }); var lb = el('label', '얼굴 '); lb.appendChild(s); c.appendChild(lb);
    s.addEventListener('change', function () { pick = +s.value; draw(); });
    var b = el('button', '붉은기 한 줄만 쓰기'); b.type = 'button'; b.addEventListener('click', function () { only = !only; b.className = only ? 'on' : ''; draw(); }); c.appendChild(b);
    function rules() { return only ? [['haru', [[1, 0.06, 1.0]]]] : D.rules; }
    function txt(r) { return r[1].map(function (cn) { var nm = RC.FEAT[cn[0]], t = []; if (cn[1] > -0.99 && cn[1] !== 0) t.push(nm + ' ≥ ' + cn[1]); if (cn[2] < 0.99) t.push(nm + ' < ' + cn[2]); return t.join(' 그리고 '); }).join(' 그리고 '); }
    function draw() { var R = rules(), f = F[pick], n = R.length, W = 640, H = 70 + n * 70, hit = -1, i;
      for (i = 0; i < n; i++) if (RC.match(R[i], f)) { hit = i; break; }
      var cnt = R.map(function () { return { haru: 0, sia: 0, moa: 0, n: 0 }; }), unk = { haru: 0, sia: 0, moa: 0, n: 0 };
      F.forEach(function (ff, k) { for (var r = 0; r < n; r++) if (RC.match(R[r], ff)) { cnt[r][L[k]]++; cnt[r].n++; return; } unk[L[k]]++; unk.n++; });
      var g = '<svg class="flow" viewBox="0 0 ' + W + ' ' + H + '" xmlns="' + svgNS + '"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#5c6b7a"/></marker></defs>';
      g += '<rect x="230" y="6" width="180" height="34" rx="17" fill="#f4f6f9" stroke="#1f3a5f"/><text x="320" y="28" text-anchor="middle" font-size="13">사실: 밝기·붉은기·노란기</text>';
      for (i = 0; i < n; i++) { var y = 56 + i * 70, on = i <= (hit < 0 ? n - 1 : hit), yes = i === hit, col = on ? '#e8590c' : '#c3cbd3';
        g += '<line x1="320" y1="' + (y - 16) + '" x2="320" y2="' + y + '" stroke="' + col + '" stroke-width="' + (on ? 3 : 1.5) + '" marker-end="url(#ah)"/>';
        g += '<polygon points="320,' + y + ' 470,' + (y + 22) + ' 320,' + (y + 44) + ' 170,' + (y + 22) + '" fill="' + (yes ? '#fff1e6' : '#fff') + '" stroke="' + col + '" stroke-width="' + (on ? 2.5 : 1.5) + '"/>';
        g += '<text x="320" y="' + (y + 26) + '" text-anchor="middle" font-size="12">' + (i + 1) + '. ' + txt(R[i]) + '</text>';
        g += '<line x1="470" y1="' + (y + 22) + '" x2="510" y2="' + (y + 22) + '" stroke="' + (yes ? '#e8590c' : '#c3cbd3') + '" stroke-width="' + (yes ? 3 : 1.5) + '" marker-end="url(#ah)"/>';
        g += '<rect x="512" y="' + (y + 8) + '" width="120" height="28" rx="8" fill="' + COL[R[i][0]] + '" opacity="' + (yes ? 1 : 0.35) + '"/><text x="572" y="' + (y + 27) + '" text-anchor="middle" font-size="12" fill="#fff">예 → ' + NM[R[i][0]] + ' ' + cnt[i].n + '장</text>';
        g += '<text x="160" y="' + (y + 26) + '" text-anchor="end" font-size="11" fill="#5c6b7a">하루 ' + cnt[i].haru + ' · 시아 ' + cnt[i].sia + ' · 모아 ' + cnt[i].moa + '</text>'; }
      var yu = 56 + n * 70 - 10, uon = hit < 0;
      g += '<line x1="320" y1="' + (yu - 16) + '" x2="320" y2="' + yu + '" stroke="' + (uon ? '#e8590c' : '#c3cbd3') + '" stroke-width="' + (uon ? 3 : 1.5) + '" marker-end="url(#ah)"/>';
      g += '<rect x="260" y="' + yu + '" width="120" height="24" rx="8" fill="#b9c0c8" opacity="' + (uon ? 1 : 0.5) + '"/><text x="320" y="' + (yu + 17) + '" text-anchor="middle" font-size="12" fill="#fff">아니오 → 모름 ' + unk.n + '장</text></svg>';
      box.innerHTML = g; var f3 = f.map(function (v) { return v.toFixed(3); });
      var steps = []; for (i = 0; i < n; i++) { var ok = RC.match(R[i], f); steps.push('규칙 ' + (i + 1) + ' (' + txt(R[i]) + ') → ' + (ok ? '<b>참</b> → 결론 <b>' + NM[R[i][0]] + '</b>, 멈춤' : '거짓 → 다음 줄')); if (ok) break; }
      if (hit < 0) steps.push('남은 규칙 없음 → <b>모름</b>');
      o.innerHTML = '<b>' + NM[L[pick]] + '</b> · ' + D.name[pick] + ' — 사실: 밝기 ' + f3[0] + ' · 붉은기 ' + f3[1] + ' · 노란기 ' + f3[2] + '<br>' + steps.join('<br>') +
        '<br><span class="small">' + (only ? '붉은기 한 줄만: 하루라고 한 ' + cnt[0].n + '장 중 모아 ' + cnt[0].moa + '장 · 시아 ' + cnt[0].sia + '장이 섞입니다.' : '규칙 세 줄: 줄마다 왼쪽 숫자가 실제 인물입니다. 하루 규칙에 섞인 그림은 ' + (cnt[1].sia + cnt[1].moa) + '장뿐입니다.') + '</span>'; }
    draw();
  };

  document.querySelectorAll('[data-step]').forEach(function (h) { var f = S[h.dataset.step]; if (f) f(h); });
})();
