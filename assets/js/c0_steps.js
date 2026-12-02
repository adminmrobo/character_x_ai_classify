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

  /* 1-1 규칙 한 줄: IF 붉은빛 ≥ t THEN 하루 */
  S.c0s_rule1 = function (h) {
    var o = out(h), c = ctl(h), t = 0.06;
    function draw() { var cnt = { haru: 0, moa: 0, sia: 0 };
      F.forEach(function (f, i) { if (f[1] >= t) cnt[L[i]]++; });
      var all = cnt.haru + cnt.moa + cnt.sia;
      o.innerHTML = '규칙: <b>IF 붉은빛 ≥ ' + t.toFixed(2) + ' THEN 하루</b><br>하루라고 판정한 그림 <b>' + all + '</b>장 = 진짜 하루 <b>' + cnt.haru + '</b> · 모아 <b>' + cnt.moa + '</b> · 시아 <b>' + cnt.sia + '</b>' +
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
          '밝기 = (' + R.toFixed(3) + ' + ' + G.toFixed(3) + ' + ' + B.toFixed(3) + ') ÷ 3 = <b>' + ((R + G + B) / 3).toFixed(3) + '</b><br>붉은빛 = ' + R.toFixed(3) + ' − ' + G.toFixed(3) + ' = <b>' + (R - G).toFixed(3) + '</b> · 노란빛 = ' + G.toFixed(3) + ' − ' + B.toFixed(3) + ' = <b>' + (G - B).toFixed(3) + '</b>' +
          '<br><span class="small">자료에 저장된 값: 밝기 ' + f[0].toFixed(3) + ' · 붉은빛 ' + f[1].toFixed(3) + ' · 노란빛 ' + f[2].toFixed(3) + ' (웹 그림 압축 탓에 소수 셋째 자리가 조금 다를 수 있습니다)</span>'; };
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
    var b = el('button', '붉은빛 한 줄만 쓰기'); b.type = 'button'; b.addEventListener('click', function () { only = !only; b.className = only ? 'on' : ''; draw(); }); c.appendChild(b);
    function rules() { return only ? [['haru', [[1, 0.06, 1.0]]]] : D.rules; }
    function txt(r) { return r[1].map(function (cn) { var nm = RC.FEAT[cn[0]], t = []; if (cn[1] > -0.99 && cn[1] !== 0) t.push(nm + ' ≥ ' + cn[1]); if (cn[2] < 0.99) t.push(nm + ' < ' + cn[2]); return t.join(' 그리고 '); }).join(' 그리고 '); }
    function draw() { var R = rules(), f = F[pick], n = R.length, W = 640, H = 70 + n * 70, hit = -1, i;
      for (i = 0; i < n; i++) if (RC.match(R[i], f)) { hit = i; break; }
      var cnt = R.map(function () { return { haru: 0, sia: 0, moa: 0, n: 0 }; }), unk = { haru: 0, sia: 0, moa: 0, n: 0 };
      F.forEach(function (ff, k) { for (var r = 0; r < n; r++) if (RC.match(R[r], ff)) { cnt[r][L[k]]++; cnt[r].n++; return; } unk[L[k]]++; unk.n++; });
      var g = '<svg class="flow" viewBox="0 0 ' + W + ' ' + H + '" xmlns="' + svgNS + '"><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#5c6b7a"/></marker></defs>';
      g += '<rect x="230" y="6" width="180" height="34" rx="17" fill="#f4f6f9" stroke="#1f3a5f"/><text x="320" y="28" text-anchor="middle" font-size="13">사실: 밝기·붉은빛·노란빛</text>';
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
      o.innerHTML = '<b>' + NM[L[pick]] + '</b> · ' + D.name[pick] + ' — 사실: 밝기 ' + f3[0] + ' · 붉은빛 ' + f3[1] + ' · 노란빛 ' + f3[2] + '<br>' + steps.join('<br>') +
        '<br><span class="small">' + (only ? '붉은빛 한 줄만: 하루라고 한 ' + cnt[0].n + '장 중 모아 ' + cnt[0].moa + '장 · 시아 ' + cnt[0].sia + '장이 섞입니다.' : '규칙 세 줄: 줄마다 왼쪽 숫자가 실제 인물입니다. 하루 규칙에 섞인 그림은 ' + (cnt[1].sia + cnt[1].moa) + '장뿐입니다.') + '</span>'; }
    draw();
  };


  /* ── 2부 ── */
  var PERM = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  function scoreRules(R, pickFn) { var ok = 0, wr = 0, un = 0, mh = 0, pr = F.map(function (f, i) { var p = pickFn ? pickFn(f) : RC.judge(R, f); if (p === 'unknown') un++; else if (p === L[i]) ok++; else wr++; if (L[i] === 'moa' && p === 'haru') mh++; return p; });
    return { ok: ok, wr: wr, un: un, mh: mh, pred: pr }; }
  function ruleTxt(r) { return r[1].map(function (cn) { var nm = RC.FEAT[cn[0]], t = []; if (cn[1] > -0.99 && cn[1] !== 0) t.push(nm + ' ≥ ' + cn[1]); if (cn[2] < 0.99) t.push(nm + ' < ' + cn[2]); return t.join(' 그리고 '); }).join(' 그리고 '); }
  function cardsRow(h, idx, cap) { var g = el('div', null, 'grid'); idx.forEach(function (i) { var f = el('figure'), im = el('img'); im.src = CARD + D.name[i]; f.appendChild(im); f.appendChild(el('figcaption', cap(i))); g.appendChild(f); }); h.appendChild(g); return g; }

  /* 2-1 충돌 찾기 */
  S.c0s_conflict = function (h) {
    var o = out(h), R = D.rules, both = [], pair = {}, who = { haru: 0, sia: 0, moa: 0 }, per = R.map(function () { return 0; });
    F.forEach(function (f, i) { var ms = []; R.forEach(function (r, k) { if (RC.match(r, f)) { ms.push(k); per[k]++; } }); if (ms.length >= 2) { both.push(i); who[L[i]]++; var key = ms.map(function (k) { return NM[R[k][0]]; }).join('·'); pair[key] = (pair[key] || 0) + 1; } });
    o.innerHTML = '규칙마다 맞는 그림: ' + R.map(function (r, k) { return NM[r[0]] + ' 규칙 <b>' + per[k] + '</b>장'; }).join(' · ') +
      '<br>두 규칙 이상이 함께 맞는 그림(충돌): <b>' + both.length + '</b>장 (' + Object.keys(pair).map(function (k) { return k + ' ' + pair[k] + '장'; }).join(', ') + ') — 537장의 ' + (both.length / N * 100).toFixed(1) + '%' +
      '<br>충돌한 그림의 실제 인물: 모아 <b>' + who.moa + '</b> · 시아 <b>' + who.sia + '</b> · 하루 <b>' + who.haru + '</b>' + bar([[who.moa, COL.moa, '모아'], [who.sia, COL.sia, '시아'], [who.haru, COL.haru, '하루']]) +
      '<span class="small">아래 카드는 충돌한 그림 중 일부입니다(실제 인물 · 함께 맞은 규칙).</span>';
    var pick = both.filter(function (i, k) { return k % 9 === 0; }).slice(0, 14);
    cardsRow(h, pick, function (i) { return NM[L[i]] + ' · ' + R.filter(function (r) { return RC.match(r, F[i]); }).map(function (r) { return NM[r[0]]; }).join('·'); });
  };

  /* 2-2 순서 여섯 가지 */
  S.c0s_order6 = function (h) {
    var o = out(h), c = ctl(h), cur = 0, NAMES = PERM.map(function (pm) { return pm.map(function (k) { return NM[D.rules[k][0]]; }).join(' → '); });
    var all = PERM.map(function (pm) { return scoreRules(pm.map(function (k) { return D.rules[k]; })); });
    var s = el('select'); NAMES.forEach(function (n, i) { var op = el('option', n); op.value = i; s.appendChild(op); }); var lb = el('label', '보는 순서 '); lb.appendChild(s); c.appendChild(lb);
    s.addEventListener('change', function () { cur = +s.value; draw(); });
    function draw() { var r = all[cur];
      o.innerHTML = '순서 <b>' + NAMES[cur] + '</b>: 맞힘 <b>' + r.ok + '</b> · 틀림 <b>' + r.wr + '</b> · 모름 <b>' + r.un + '</b> · 모아를 하루로 판정 <b>' + r.mh + '</b>' + bar([[r.ok, '#0f8f84', '맞힘'], [r.wr, '#c9302c', '틀림'], [r.un, '#b9c0c8', '모름']]) +
        '<table class="small"><tr><th>순서</th><th>맞힘</th><th>틀림</th><th>모름</th><th>모아 → 하루</th></tr>' + all.map(function (x, i) { return '<tr' + (i === cur ? ' style="background:#fff1e6"' : '') + '><td>' + NAMES[i] + '</td><td>' + x.ok + '</td><td>' + x.wr + '</td><td>' + x.un + '</td><td>' + x.mh + '</td></tr>'; }).join('') + '</table>' +
        '<span class="small">어느 순서든 모름은 ' + r.un + '장으로 같습니다. 순서는 함께 맞은 그림을 누구에게 줄지만 바꿉니다.</span>'; }
    draw();
  };

  /* 2-3 구체성 */
  S.c0s_spec = function (h) {
    var o = out(h), c = ctl(h), LO = [0.15, -0.06, -0.12], HI = [0.95, 0.34, 0.16], R = RC.copyRules ? RC.copyRules(D.rules) : JSON.parse(JSON.stringify(D.rules));
    function vol(r) { var v = 1, parts = []; for (var k = 0; k < 3; k++) { var lo = LO[k], hi = HI[k]; r[1].forEach(function (cn) { if (cn[0] === k) { lo = Math.max(lo, cn[1]); hi = Math.min(hi, cn[2]); } }); var q = Math.max(0, hi - lo) / (HI[k] - LO[k]); v *= q; parts.push(q.toFixed(2)); } return [v, parts]; }
    rng(c, '모아 노란빛 기준', 0, 0.08, 0.01, 0.02, function (v) { R[0][1][0][1] = v; draw(); });
    rng(c, '하루 붉은빛 기준', 0, 0.2, 0.01, 0.06, function (v) { R[1][1][0][1] = v; draw(); });
    function draw() { var vs = R.map(function (r) { return vol(r); }), idx = [0, 1, 2].sort(function (a, b) { return vs[a][0] - vs[b][0]; }), ord = idx.map(function (k) { return R[k]; }), r = scoreRules(ord);
      var best = PERM.map(function (pm) { return scoreRules(pm.map(function (k) { return R[k]; })).ok; }).reduce(function (a, b) { return Math.max(a, b); });
      o.innerHTML = '<table class="small"><tr><th>규칙</th><th>조건</th><th>밝기·붉은빛·노란빛 비율</th><th>덮는 비율</th></tr>' + R.map(function (rr, k) { return '<tr><td>' + NM[rr[0]] + '</td><td>' + ruleTxt(rr) + '</td><td>' + vs[k][1].join(' × ') + '</td><td><b>' + vs[k][0].toFixed(3) + '</b></td></tr>'; }).join('') + '</table>' +
        '구체성 순서(작은 것부터): <b>' + idx.map(function (k) { return NM[R[k][0]]; }).join(' → ') + '</b> → 맞힘 <b>' + r.ok + '</b> · 틀림 <b>' + r.wr + '</b> · 모름 <b>' + r.un + '</b>' +
        '<br>여섯 순서를 다 돌렸을 때 가장 좋은 맞힘: <b>' + best + '</b> — 구체성 순서와의 차이 ' + (best - r.ok) + '장'; }
    draw();
  };

  /* 2-4 확신도 */
  S.c0s_cf = function (h) {
    var o = out(h), c = ctl(h), two = false, R = D.rules;
    function prec(test, who) { var n = 0, k = 0; F.forEach(function (f, i) { if (test(f)) { n++; if (L[i] === who) k++; } }); return [k, n, k / n]; }
    var P = { moa: prec(function (f) { return RC.match(R[0], f); }, 'moa'), haru: prec(function (f) { return RC.match(R[1], f); }, 'haru'), sia: prec(function (f) { return RC.match(R[2], f); }, 'sia') }, P2 = prec(function (f) { return f[1] >= 0.12; }, 'haru');
    var CF = { moa: +P.moa[2].toFixed(2), haru: +P.haru[2].toFixed(2), sia: +P.sia[2].toFixed(2) }, CF2 = +P2[2].toFixed(2), CFH = +(CF.haru + CF2 * (1 - CF.haru)).toFixed(3);
    var b = el('button', '하루 근거 하나 더 (붉은빛 ≥ 0.12)'); b.type = 'button'; b.addEventListener('click', function () { two = !two; b.className = two ? 'on' : ''; draw(); }); c.appendChild(b);
    function pickFn(f) { var sc = {}; if (RC.match(R[0], f)) sc.moa = CF.moa; if (RC.match(R[1], f)) sc.haru = CF.haru; if (two && f[1] >= 0.12) sc.haru = CFH; if (RC.match(R[2], f)) sc.sia = CF.sia; var best = 'unknown', v = -1; for (var k in sc) if (sc[k] > v) { v = sc[k]; best = k; } return best; }
    function draw() { var r = scoreRules(null, pickFn);
      o.innerHTML = '확신도(규칙이 맞힌 비율): 모아 ' + P.moa[0] + '/' + P.moa[1] + ' = <b>' + CF.moa + '</b> · 하루 ' + P.haru[0] + '/' + P.haru[1] + ' = <b>' + CF.haru + '</b> · 시아 ' + P.sia[0] + '/' + P.sia[1] + ' = <b>' + CF.sia + '</b>' +
        (two ? '<br>하루 근거 2(붉은빛 ≥ 0.12): ' + P2[0] + '/' + P2[1] + ' = <b>' + CF2 + '</b> → CF합 = ' + CF.haru + ' + ' + CF2 + ' × (1 − ' + CF.haru + ') = <b>' + CFH + '</b>' : '') +
        '<br>충돌하면 확신도가 큰 쪽을 고름: 맞힘 <b>' + r.ok + '</b> · 틀림 <b>' + r.wr + '</b> · 모름 <b>' + r.un + '</b> · 모아를 하루로 판정 <b>' + r.mh + '</b>' + bar([[r.ok, '#0f8f84', '맞힘'], [r.wr, '#c9302c', '틀림'], [r.un, '#b9c0c8', '모름']]) +
        '<span class="small">' + (two ? '근거 2는 근거 1(붉은빛 ≥ 0.06) 안에 들어 있는 같은 붉은빛입니다. 두 번 센 탓에 하루 확신도가 모아(' + CF.moa + ')를 넘어 모아 얼굴이 하루로 넘어갔습니다.' : '근거 하나씩만 쓰면 구체성 순서와 같은 결과입니다.') + '</span>'; }
    draw();
  };


  /* ── 3부 ── */
  function fmt(n) { return n >= 1e12 ? (n / 1e12).toFixed(2) + '조' : n >= 1e8 ? (n / 1e8).toFixed(1) + '억' : Math.round(n).toLocaleString(); }
  /* 3-1 규칙 폭발 계산기 */
  S.c0s_combo = function (h) {
    var o = out(h), c = ctl(h), nf = 5, v = 4, R = 100, FEATS = ['머리색', '눈색', '머리 장식', '의상', '화풍', '표정', '각도', '배경'];
    rng(c, '특징 수', 1, 8, 1, nf, function (x) { nf = x; draw(); }); rng(c, '값의 가짓수', 2, 6, 1, v, function (x) { v = x; draw(); }); rng(c, '규칙 수', 10, 1000, 10, R, function (x) { R = x; draw(); });
    function draw() { var tot = Math.pow(v, nf), cov = Math.min(1, R / tot), steps = [];
      for (var k = 1; k <= nf; k++) steps.push(FEATS[k - 1] + ' ' + Math.pow(v, k).toLocaleString());
      o.innerHTML = '특징 <b>' + nf + '</b>개(' + FEATS.slice(0, nf).join(' · ') + ') × 값 <b>' + v + '</b>가지 = ' + v + '<sup>' + nf + '</sup> = <b>' + tot.toLocaleString() + '</b>가지' +
        '<br><span class="small">특징을 하나씩 더할 때: ' + steps.join(' → ') + '</span>' +
        '<br>규칙 ' + R + '줄이 한 가지씩 덮으면 <b>' + (cov * 100).toFixed(1) + '%</b>' + bar([[Math.min(R, tot), '#0f8f84', '덮음'], [Math.max(0, tot - R), '#d5dbe1', '규칙 없음']]) +
        '예/아니오 조건 40개면 2<sup>40</sup> = <b>' + fmt(Math.pow(2, 40)) + '</b>가지'; }
    draw();
  };
  /* 3-2 짝과 질문 나무 */
  S.c0s_pairs = function (h) {
    var o = out(h), c = ctl(h), n = 10, b = 4, dd = 5;
    rng(c, '규칙 수', 2, 200, 1, n, function (x) { n = x; draw(); }); rng(c, '갈래 b', 2, 6, 1, b, function (x) { b = x; draw(); }); rng(c, '깊이 d', 1, 10, 1, dd, function (x) { dd = x; draw(); });
    function draw() { var pr = n * (n - 1) / 2, tree = 0, parts = []; for (var k = 0; k <= dd; k++) { tree += Math.pow(b, k); if (k <= 5) parts.push(Math.pow(b, k).toLocaleString()); }
      o.innerHTML = '규칙 <b>' + n + '</b>줄 → 부딪칠 수 있는 짝 ' + n + ' × ' + (n - 1) + ' ÷ 2 = <b>' + pr.toLocaleString() + '</b>쌍 (규칙 3줄이면 3쌍, 그중 1부에서 실제로 부딪친 짝 2쌍)' +
        '<br>질문 나무 갈래 <b>' + b + '</b> × 깊이 <b>' + dd + '</b> → 마디 ' + parts.join(' + ') + (dd > 5 ? ' + …' : '') + ' = <b>' + fmt(tree) + '</b>개 · 맨 아래 잎 ' + b + '<sup>' + dd + '</sup> = <b>' + fmt(Math.pow(b, dd)) + '</b>개'; }
    draw();
  };
  /* 3-3 점 하나 규칙: 열지도 + 고른 점 */
  S.c0s_pixrule = function (h) {
    var P = C0PX, row = el('div', null, 'mrow'), cv = el('canvas'), side = el('div'), o = out(h); cv.width = 240; cv.height = 240; cv.className = 'mcv'; cv.style.imageRendering = 'pixelated';
    row.appendChild(cv); row.appendChild(side); h.insertBefore(row, o);
    var x = cv.getContext('2d'), mn = 1, mx = 0; P.heat.forEach(function (v) { mn = Math.min(mn, v); mx = Math.max(mx, v); });
    for (var k = 0; k < 1600; k++) { var t = (P.heat[k] - mn) / (mx - mn), g = Math.round(255 * t); x.fillStyle = 'rgb(' + g + ',' + g + ',' + Math.round(g * 0.8 + 40) + ')'; x.fillRect((k % 40) * 6, Math.floor(k / 40) * 6, 6, 6); }
    x.strokeStyle = '#e8590c'; x.lineWidth = 3; x.strokeRect(P.pixel[0] * 6 - 2, P.pixel[1] * 6 - 2, 10, 10); x.strokeStyle = '#0f8f84'; x.lineWidth = 2; x.strokeRect(6 * 6, 2 * 6, 28 * 6, 10 * 6);
    side.innerHTML = '<span class="small">열지도: 그 점 하나로 가장 잘 맞힐 때의 학습 맞힌 비율(' + (mn * 100).toFixed(0) + '% 어두움 ~ ' + (mx * 100).toFixed(0) + '% 밝음)<br>주황 = 기계가 고른 점 · 청록 = 1부의 머리 영역</span>';
    var g = el('div', null, 'grid'); P.test_idx.slice(0, 12).forEach(function (i) { var f = el('figure'), c2 = el('canvas'); c2.width = 40; c2.height = 40; var im = new Image(); im.onload = function () { var q = c2.getContext('2d'); q.drawImage(im, 0, 0, 40, 40); q.strokeStyle = '#e8590c'; q.lineWidth = 1; q.strokeRect(P.pixel[0] - 1.5, P.pixel[1] - 1.5, 3, 3); }; im.src = CARD + D.name[i]; f.appendChild(c2); f.appendChild(el('figcaption', NM[L[i]])); g.appendChild(f); }); h.appendChild(g);
    var r = P.res;
    o.innerHTML = '기계가 고른 규칙: <b>점 (' + P.pixel[0] + ', ' + P.pixel[1] + ')의 ' + P.chname + ' ' + (P.dir < 0 ? '<' : '≥') + ' ' + P.t + '이면 하루</b> — 후보 최대 4,800 × ' + (P.ntr - 1) + ' = ' + (4800 * (P.ntr - 1)).toLocaleString() + '개 중에서 학습 그림으로 고름' +
      '<table class="small"><tr><th>규칙</th><th>학습 ' + P.ntr + '장</th><th>시험 ' + P.nte + '장</th></tr><tr><td>점 하나 규칙(기계가 고름)</td><td>' + r.pix.train + '%</td><td><b>' + r.pix.test + '%</b></td></tr><tr><td>머리 영역 붉은빛 ≥ 0.06(1부, 사람이 고름)</td><td>' + r.reg.train + '%</td><td><b>' + r.reg.test + '%</b></td></tr><tr><td>아무것도 안 보고 \'하루 아님\'</td><td>—</td><td>' + P.base + '%</td></tr></table>' +
      '<span class="small">아래 카드: 시험 그림 몇 장과 기계가 고른 점(주황). 하루 그림에서는 번·머리카락, 다른 그림에서는 대개 흰 배경에 놓입니다.</span>';
  };
  /* 3-4 옮겨 보기 */
  S.c0s_shift = function (h) {
    var P = C0PX, row = el('div', null, 'mrow'), cv = el('canvas'), o = out(h), c = ctl(h), axis = 'dx', dv = -3, face = P.test_idx[0];
    cv.width = 200; cv.height = 200; cv.className = 'mcv'; row.appendChild(cv); h.insertBefore(row, o);
    var s0 = el('select'); [['dx', '좌우로'], ['dy', '위아래로']].forEach(function (a) { var op = el('option', a[1]); op.value = a[0]; s0.appendChild(op); }); var lb = el('label', '방향 '); lb.appendChild(s0); c.appendChild(lb);
    s0.addEventListener('change', function () { axis = s0.value; draw(); });
    rng(c, '옮긴 점 수(− 왼쪽·위 / + 오른쪽·아래)', -4, 4, 1, dv, function (x) { dv = x; draw(); });
    var img = new Image(); img.onload = draw; img.src = CARD + D.name[face];
    function draw() { var k = P.shifts.indexOf(dv), a = P.res.pix[axis][k], b2 = P.res.reg[axis][k], q = cv.getContext('2d');
      q.imageSmoothingEnabled = false; q.fillStyle = '#fff'; q.fillRect(0, 0, 200, 200); var t = document.createElement('canvas'); t.width = 40; t.height = 40; var tx = t.getContext('2d'); tx.drawImage(img, 0, 0, 40, 40);
      var sx = axis === 'dx' ? dv : 0, sy = axis === 'dy' ? dv : 0; for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) q.drawImage(t, (sx + ox * 40) * 5, (sy + oy * 40) * 5, 200, 200);
      q.strokeStyle = '#e8590c'; q.lineWidth = 3; q.strokeRect(P.pixel[0] * 5 - 2, P.pixel[1] * 5 - 2, 9, 9); q.strokeStyle = '#0f8f84'; q.lineWidth = 2; q.strokeRect(30, 10, 140, 50);
      var rows = P.shifts.map(function (s, i) { return '<td' + (s === dv ? ' style="background:#fff1e6"' : '') + '>' + (s > 0 ? '+' : '') + s + '</td>'; }).join('');
      function line(arr) { return P.shifts.map(function (s, i) { return '<td' + (s === dv ? ' style="background:#fff1e6"' : '') + (arr[i] < P.base ? ' class="fail"' : '') + '>' + arr[i] + '</td>'; }).join(''); }
      o.innerHTML = (axis === 'dx' ? '좌우' : '위아래') + '로 <b>' + (dv > 0 ? '+' : '') + dv + '</b>점 옮긴 시험 그림 ' + P.nte + '장: 점 하나 규칙 <b>' + a + '%</b> · 머리 영역 규칙 <b>' + b2 + '%</b> · 기준 맞힘 ' + P.base + '%' +
        '<table class="small"><tr><th>옮긴 점</th>' + rows + '</tr><tr><td>점 하나</td>' + line(P.res.pix[axis]) + '</tr><tr><td>머리 영역</td>' + line(P.res.reg[axis]) + '</tr></table>' +
        '<span class="small">붉은 숫자 = 아무것도 안 보고 찍는 ' + P.base + '%보다 낮음. 그림의 주황 = 점 하나 규칙이 보는 자리, 청록 = 머리 영역.</span>'; }
  };


  /* ── 4부 ── */
  var NEWC = '../assets/faces_new/', STY = { ref: '참고 그림 화풍', watercolor: '수채화', retro80: '80년대 셀화', manga_bw: '흑백 만화', gloss: '광택 일러스트', rough: '러프 스케치', cg3d: '3D 렌더', semi: '반실사', chibi_sticker: '꼬마 스티커' };
  function widenR(w) { return D.rules.map(function (r) { return [r[0], r[1].map(function (cn) { return [cn[0], cn[1] > -0.99 ? +(cn[1] - w).toFixed(4) : cn[1], cn[2] < 0.99 ? +(cn[2] + w).toFixed(4) : cn[2]]; })]; }); }
  function sc3(R, FF, LL) { var ok = 0, wr = 0, un = 0; FF.forEach(function (f, i) { var p = RC.judge(R, f); if (p === 'unknown') un++; else if (p === LL[i]) ok++; else wr++; }); return [ok, wr, un]; }
  var NF = D.new.map(function (x) { return x.f; }), NL = D.new.map(function (x) { return x.lab; });
  /* 4-1 처음 보는 화풍 */
  S.c0s_newstyle = function (h) {
    var o = out(h), by = {}, tot = [0, 0, 0], bad = [];
    D.new.forEach(function (x) { var p = RC.judge(D.rules, x.f), k = p === x.lab ? 0 : (p === 'unknown' ? 2 : 1); by[x.style] = by[x.style] || [0, 0, 0]; by[x.style][k]++; tot[k]++; if (k) bad.push([x, p]); });
    o.innerHTML = '처음 보는 화풍 51장: 맞힘 <b>' + tot[0] + '</b> · 틀림 <b>' + tot[1] + '</b> · 모름 <b>' + tot[2] + '</b>' + bar([[tot[0], '#0f8f84', '맞힘'], [tot[1], '#c9302c', '틀림'], [tot[2], '#b9c0c8', '모름']]) +
      '<table class="small"><tr><th>화풍</th><th>장수</th><th>맞힘</th><th>틀림</th><th>모름</th></tr>' + Object.keys(by).map(function (k) { var v = by[k]; return '<tr><td>' + (STY[k] || k) + '</td><td>' + (v[0] + v[1] + v[2]) + '</td><td>' + v[0] + '</td><td>' + v[1] + '</td><td>' + v[2] + '</td></tr>'; }).join('') + '</table>' +
      '<span class="small">아래 카드: 모름·틀림으로 떨어진 그림 · (실제 인물 → 판정) · 붉은빛</span>';
    var g = el('div', null, 'grid'); bad.forEach(function (b) { var f = el('figure'), im = el('img'); im.src = NEWC + b[0].name; im.style.borderColor = b[1] === 'unknown' ? '#9aa5b1' : '#c9302c'; f.appendChild(im); f.appendChild(el('figcaption', (STY[b[0].style] || b[0].style) + '<br>' + NM[b[0].lab] + ' → ' + NM[b[1]] + ' · ' + b[0].f[1].toFixed(3))); g.appendChild(f); }); h.appendChild(g);
  };
  /* 4-2 넓히기 */
  S.c0s_widen = function (h) {
    var o = out(h), c = ctl(h), w = 0, WS = [0, 0.01, 0.02, 0.04, 0.06, 0.1];
    rng(c, '넓힌 폭', 0, 0.1, 0.01, w, function (x) { w = +x.toFixed(2); draw(); });
    function draw() { var R = widenR(w), a = sc3(R, F, L), b = sc3(R, NF, NL);
      o.innerHTML = '모든 경계를 <b>' + w.toFixed(2) + '</b>만큼 바깥으로 넓힘<br>연구실 537장: 맞힘 <b>' + a[0] + '</b> · 틀림 <b>' + a[1] + '</b> · 모름 <b>' + a[2] + '</b>' + bar([[a[0], '#0f8f84', '맞힘'], [a[1], '#c9302c', '틀림'], [a[2], '#b9c0c8', '모름']]) +
        '처음 보는 화풍 51장: 맞힘 <b>' + b[0] + '</b> · 틀림 <b>' + b[1] + '</b> · 모름 <b>' + b[2] + '</b>' + bar([[b[0], '#0f8f84', '맞힘'], [b[1], '#c9302c', '틀림'], [b[2], '#b9c0c8', '모름']]) +
        '<table class="small"><tr><th>폭</th>' + WS.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr><tr><td>연구실 맞힘·틀림·모름</td>' + WS.map(function (x) { var r = sc3(widenR(x), F, L); return '<td' + (x === w ? ' style="background:#fff1e6"' : '') + '>' + r.join('·') + '</td>'; }).join('') + '</tr><tr><td>새 화풍</td>' + WS.map(function (x) { var r = sc3(widenR(x), NF, NL); return '<td' + (x === w ? ' style="background:#fff1e6"' : '') + '>' + r.join('·') + '</td>'; }).join('') + '</tr></table>'; }
    draw();
  };
  /* 4-3 예외 규칙 */
  S.c0s_except = function (h) {
    var o = out(h), c = ctl(h), on = false, E1 = ['sia', [[0, 0.9, 1.0], [1, -1.0, 0.01]]], g = el('div', null, 'grid'); h.appendChild(g);
    var b = el('button', '예외 규칙 켜기: IF 밝기 ≥ 0.9 그리고 붉은빛 < 0.01 THEN 시아'); b.type = 'button'; b.addEventListener('click', function () { on = !on; b.className = on ? 'on' : ''; draw(); }); c.appendChild(b);
    function draw() { var R = on ? [E1].concat(D.rules) : D.rules, a = sc3(R, F, L), base = F.map(function (f) { return RC.judge(D.rules, f); }), now = F.map(function (f) { return RC.judge(R, f); }), gain = [], loss = [];
      F.forEach(function (f, i) { if (base[i] !== now[i]) { if (now[i] === L[i]) gain.push(i); else loss.push(i); } });
      o.innerHTML = (on ? '예외 규칙 <b>켬</b>' : '예외 규칙 <b>끔</b>(1부 규칙 세 줄)') + ': 맞힘 <b>' + a[0] + '</b> · 틀림 <b>' + a[1] + '</b> · 모름 <b>' + a[2] + '</b>' + bar([[a[0], '#0f8f84', '맞힘'], [a[1], '#c9302c', '틀림'], [a[2], '#b9c0c8', '모름']]) +
        (on ? '새로 맞힘 <b>' + gain.length + '</b>장(시아) · 새로 틀림 <b>' + loss.length + '</b>장(' + ['moa', 'haru'].map(function (w) { return NM[w] + ' ' + loss.filter(function (i) { return L[i] === w; }).length; }).join(' · ') + ')<br><span class="small">아래 카드: 초록 = 새로 맞힘, 빨강 = 새로 틀림. 규칙이 보는 것은 모자가 아니라 밝기와 붉은빛입니다.</span>' : '<span class="small">버튼을 눌러 예외 규칙을 켜 보세요.</span>');
      g.innerHTML = ''; if (on) gain.concat(loss).forEach(function (i) { var f = el('figure'), im = el('img'); im.src = CARD + D.name[i]; im.style.borderColor = L[i] === now[i] ? '#0f8f84' : '#c9302c'; f.appendChild(im); f.appendChild(el('figcaption', NM[L[i]] + ' → ' + NM[now[i]])); g.appendChild(f); }); }
    draw();
  };
  /* 4-4 퍼지 */
  S.c0s_fuzzy = function (h) {
    var svgNS = 'http://www.w3.org/2000/svg', box = el('div'), o = out(h), c = ctl(h), w = 0.01; h.insertBefore(box, o);
    function mge(x, t, w) { return Math.min(1, Math.max(0, (x - (t - w)) / (2 * w))); } function mlt(x, t, w) { return Math.min(1, Math.max(0, ((t + w) - x) / (2 * w))); }
    function deg(r, f) { var v = 1; r[1].forEach(function (cn) { if (cn[1] > -0.99) v = Math.min(v, mge(f[cn[0]], cn[1], w)); if (cn[2] < 0.99) v = Math.min(v, mlt(f[cn[0]], cn[2], w)); }); return v; }
    function fz(f) { var best = null, bv = -1; D.rules.forEach(function (r) { var v = deg(r, f); if (v > bv) { bv = v; best = r[0]; } }); return [bv >= 0.5 ? best : 'unknown', bv]; }
    rng(c, '부드럽게 할 폭 w', 0.005, 0.03, 0.005, w, function (x) { w = x; draw(); });
    function draw() { var W = 600, H = 170, x0 = 40, x1 = 580, lo = 0.02, hi = 0.10, X = function (v) { return x0 + (v - lo) / (hi - lo) * (x1 - x0); }, Y = function (m) { return 140 - m * 110; };
      var hard = 'M' + X(lo) + ',' + Y(0) + ' L' + X(0.06) + ',' + Y(0) + ' L' + X(0.06) + ',' + Y(1) + ' L' + X(hi) + ',' + Y(1), pts = [];
      for (var v = lo; v <= hi + 1e-9; v += 0.0005) pts.push(X(v).toFixed(1) + ',' + Y(mge(v, 0.06, w)).toFixed(1));
      var g = '<svg class="flow" viewBox="0 0 ' + W + ' ' + H + '" xmlns="' + svgNS + '"><line x1="' + x0 + '" y1="' + Y(0) + '" x2="' + x1 + '" y2="' + Y(0) + '" stroke="#5c6b7a"/><text x="' + x1 + '" y="' + (Y(0) + 18) + '" font-size="11" text-anchor="end">붉은빛</text>' +
        [0.02, 0.04, 0.06, 0.08, 0.10].map(function (t) { return '<text x="' + X(t) + '" y="' + (Y(0) + 14) + '" font-size="10" text-anchor="middle">' + t.toFixed(2) + '</text>'; }).join('') +
        '<text x="' + (x0 - 6) + '" y="' + (Y(1) + 4) + '" font-size="10" text-anchor="end">1</text><text x="' + (x0 - 6) + '" y="' + (Y(0) + 4) + '" font-size="10" text-anchor="end">0</text>' +
        '<path d="' + hard + '" fill="none" stroke="#9aa5b1" stroke-width="2" stroke-dasharray="5 4"/><polyline points="' + pts.join(' ') + '" fill="none" stroke="#e86fa0" stroke-width="3"/>' +
        [[0.0612, 'f_0019 0.0612'], [0.059, 'f_0375 0.059']].map(function (e, k) { var m = mge(e[0], 0.06, w); return '<circle cx="' + X(e[0]) + '" cy="' + Y(m) + '" r="5" fill="#93651a"/><text x="' + (X(e[0]) + (k ? -8 : 8)) + '" y="' + (Y(m) - 8) + '" font-size="11" text-anchor="' + (k ? 'end' : 'start') + '">' + e[1] + ' → ' + m.toFixed(2) + '</text>'; }).join('') +
        '<text x="' + X(0.03) + '" y="' + Y(1) + '" font-size="11" fill="#9aa5b1">점선 = 딱 끊는 경계</text><text x="' + X(0.03) + '" y="' + (Y(1) + 16) + '" font-size="11" fill="#e86fa0">분홍 = 퍼지 소속 정도</text></svg>';
      box.innerHTML = g; var ok = 0, wr = 0, un = 0, amb = 0;
      F.forEach(function (f, i) { var r = fz(f); if (r[1] > 0 && r[1] < 1) amb++; if (r[0] === 'unknown') un++; else if (r[0] === L[i]) ok++; else wr++; });
      o.innerHTML = '\'붉은빛 ≥ 0.06\'의 소속 정도(폭 ' + w + '): f_0019(0.0612) → <b>' + mge(0.0612, 0.06, w).toFixed(2) + '</b> · f_0375(0.059) → <b>' + mge(0.059, 0.06, w).toFixed(2) + '</b> — 딱 끊으면 1과 0' +
        '<br>퍼지 판정(가장 큰 정도, 0.5 미만이면 모름): 맞힘 <b>' + ok + '</b> · 틀림 <b>' + wr + '</b> · 모름 <b>' + un + '</b> · 경계 근처(가장 큰 정도가 1 미만) <b>' + amb + '</b>장' +
        '<br><span class="small">딱 끊는 판정: 맞힘 425 · 틀림 27 · 모름 85. 퍼지는 판정을 거의 바꾸지 않고, 경계 근처 그림을 찾아 줍니다.</span>'; }
    draw();
  };


  /* ── 5부 ── */
  var RECIPE = { haru: ['분홍 머리', '정수리 번 2개', '앞머리 가운데 남색 줄', '파란 눈'], sia: ['흑발', '머리 장식 없음', '회색 눈', '작은 은색 귀걸이'], moa: ['베이지 머리', '흰 프릴 머리띠', '왼쪽 귀 위 흰 리본', '호박색 눈'] };
  var MEAS = { '분홍 머리': true, '흑발': true, '베이지 머리': true };
  /* 5-1 틀린 27장과 선생님이 보는 표시 */
  S.c0s_tacit = function (h) {
    var o = out(h), g = el('div', null, 'grid'), pred = F.map(function (f) { return RC.judge(D.rules, f); }), wr = [], cnt = {};
    F.forEach(function (f, i) { if (pred[i] !== 'unknown' && pred[i] !== L[i]) { wr.push(i); var k = NM[L[i]] + ' → ' + NM[pred[i]]; cnt[k] = (cnt[k] || 0) + 1; } });
    function show(i) { var r = RECIPE[L[i]];
      o.innerHTML = (i == null ? '틀린 그림 <b>' + wr.length + '</b>장: ' + Object.keys(cnt).map(function (k) { return k + ' ' + cnt[k]; }).join(' · ') + '<br><span class="small">카드를 누르면 선생님이 보는 표시가 나옵니다.</span>' :
        '<b>' + D.name[i] + '</b> · 실제 <b>' + NM[L[i]] + '</b> → 규칙 판정 <b>' + NM[pred[i]] + '</b> · ' + RC.why(D.rules, F[i]) +
        '<table class="small"><tr><th>선생님이 보는 표시(' + NM[L[i]] + '의 고정값)</th><th>머리 영역 평균색으로 잴 수 있나</th></tr>' + r.map(function (t) { return '<tr><td>' + t + '</td><td>' + (MEAS[t] ? '<span class="pass">잴 수 있음 — 색</span>' : '<span class="fail">잴 수 없음 — 모양·위치</span>') + '</td></tr>'; }).join('') + '<tr><td>"어딘가 그 사람 같음"</td><td><span class="fail">말로도 적기 어려움</span></td></tr></table>'); }
    wr.forEach(function (i) { var f = el('figure'), im = el('img'); im.src = CARD + D.name[i]; im.style.borderColor = '#c9302c'; im.style.cursor = 'pointer'; im.addEventListener('click', function () { show(i); }); f.appendChild(im); f.appendChild(el('figcaption', NM[L[i]] + ' → ' + NM[pred[i]])); g.appendChild(f); });
    h.appendChild(g); show(null);
  };
  /* 5-2 내 규칙 한 줄 더하기 */
  S.c0s_addrule = function (h) {
    var o = out(h), c = ctl(h), who = 'sia', feat = 0, lo = 0.55, hi = 0.75, f2 = 1, hi2 = 0.04, use2 = true, pos = 'bottom';
    function sel2(label, opts, v0, fn) { var l = el('label', label + ' '), s = el('select'); opts.forEach(function (o2) { var op = el('option', o2[1]); op.value = o2[0]; if (String(o2[0]) === String(v0)) op.selected = true; s.appendChild(op); }); s.addEventListener('change', function () { fn(s.value); }); l.appendChild(s); c.appendChild(l); return s; }
    var sW = sel2('인물', [['sia', '시아'], ['moa', '모아'], ['haru', '하루']], who, function (v) { who = v; draw(); });
    var sF = sel2('조건 1', [[0, '밝기'], [1, '붉은빛'], [2, '노란빛']], feat, function (v) { feat = +v; draw(); });
    var rL = rng(c, '이상', -0.1, 1, 0.01, lo, function (v) { lo = v; draw(); }), rH = rng(c, '미만', -0.1, 1, 0.01, hi, function (v) { hi = v; draw(); });
    var cb = el('input'); cb.type = 'checkbox'; cb.checked = use2; var lb2 = el('label'); lb2.appendChild(cb); lb2.appendChild(document.createTextNode(' 그리고 조건 2:')); c.appendChild(lb2); cb.addEventListener('change', function () { use2 = cb.checked; draw(); });
    var sF2 = sel2('', [[0, '밝기'], [1, '붉은빛'], [2, '노란빛']], f2, function (v) { f2 = +v; draw(); }); var rH2 = rng(c, '미만', -0.1, 1, 0.01, hi2, function (v) { hi2 = v; draw(); });
    sel2('넣을 자리', [['bottom', '맨 아래'], ['top', '맨 위']], pos, function (v) { pos = v; draw(); });
    function preset(a) { who = a.who; feat = a.f; lo = a.lo; hi = a.hi; use2 = a.u; f2 = a.f2; hi2 = a.h2; sW.value = who; sF.value = feat; rL.value = lo; rL.nextSibling.textContent = lo; rH.value = hi; rH.nextSibling.textContent = hi; cb.checked = use2; sF2.value = f2; rH2.value = hi2; rH2.nextSibling.textContent = hi2; draw(); }
    var b1 = el('button', '예시: 시아의 규칙'); b1.type = 'button'; b1.addEventListener('click', function () { preset({ who: 'sia', f: 0, lo: 0.55, hi: 0.75, u: true, f2: 1, h2: 0.04 }); }); c.appendChild(b1);
    var b2 = el('button', '예시: 주판봇의 규칙'); b2.type = 'button'; b2.addEventListener('click', function () { preset({ who: 'sia', f: 1, lo: -0.1, hi: 0.03, u: true, f2: 2, h2: 0.02 }); }); c.appendChild(b2);
    function draw() { var conds = [[feat, lo <= -0.1 ? -1.0 : lo, hi >= 1 ? 1.0 : hi]]; if (use2) conds.push([f2, -1.0, hi2]);
      var rule = [who, conds], R = pos === 'top' ? [rule].concat(D.rules) : D.rules.concat([rule]), a = sc3(R, F, L), hit = 0, hw = { sia: 0, moa: 0, haru: 0 };
      F.forEach(function (f, i) { if (RC.match(rule, f)) { hit++; hw[L[i]]++; } });
      o.innerHTML = '내 규칙: <b>' + ruleTxt(rule) + ' → ' + NM[who] + '</b> (' + (pos === 'top' ? '맨 위' : '맨 아래') + ')<br>이 규칙에 맞는 그림 ' + hit + '장(시아 ' + hw.sia + ' · 모아 ' + hw.moa + ' · 하루 ' + hw.haru + ')' +
        '<br>판정기 전체: 맞힘 <b>' + a[0] + '</b> · 틀림 <b>' + a[1] + '</b> · 모름 <b>' + a[2] + '</b> (규칙 더하기 전 425 · 27 · 85)' + bar([[a[0], '#0f8f84', '맞힘'], [a[1], '#c9302c', '틀림'], [a[2], '#b9c0c8', '모름']]) +
        '<span class="small">맞힘 ' + (a[0] - 425 >= 0 ? '+' : '') + (a[0] - 425) + ' · 틀림 ' + (a[1] - 27 >= 0 ? '+' : '') + (a[1] - 27) + ' · 모름 ' + (a[2] - 85 >= 0 ? '+' : '') + (a[2] - 85) + '</span>'; }
    draw();
  };
  /* 5-3 검수 일 나누기 */
  S.c0s_sort = function (h) {
    var JOBS = [['그림 파일 크기가 10MB를 넘는지', 'rule', '숫자 하나로 기준을 적을 수 있다'], ['그림 크기가 1600×900인지', 'rule', '가로·세로 숫자 비교'], ['파일 이름이 정한 규칙(cover_p1.webp 등)을 따르는지', 'rule', '글자 모양이 고정되어 있다'],
      ['캡션에 금지어가 들어 있는지', 'rule', '목록과 글자를 맞춰 보면 된다'], ['머리색이 지정색 범위 안인지', 'rule', '색 숫자의 범위 — 단 조명·흑백에서는 어려워진다(4-1)'], ['그림 속 얼굴이 누구인지', 'learn', '이번 편 내내 규칙으로 다 적지 못했다'],
      ['표정이 어색한지', 'learn', '사람이 보고 아는 일 — 기준을 숫자로 적기 어렵다'], ['어떤 화풍인지(수채화·셀화·반실사…)', 'learn', '화풍은 무늬와 붓 느낌의 묶음이라 규칙으로 적기 어렵다']];
    var ans = {}, box = el('div'), o = out(h), c = ctl(h); h.insertBefore(box, o);
    box.innerHTML = '<table class="small"><tr><th>검수 일</th><th>규칙</th><th>학습</th></tr>' + JOBS.map(function (j, i) { return '<tr><td>' + j[0] + '</td><td><input type="radio" name="sj' + i + '" value="rule"></td><td><input type="radio" name="sj' + i + '" value="learn"></td></tr>'; }).join('') + '</table>';
    box.querySelectorAll('input').forEach(function (r) { r.addEventListener('change', function () { ans[r.name] = r.value; }); });
    var b = el('button', '채점'); b.type = 'button'; c.appendChild(b);
    b.addEventListener('click', function () { var ok = 0, lines = JOBS.map(function (j, i) { var a = ans['sj' + i], good = a === j[1]; if (good) ok++; return (good ? '<span class="pass">✔</span> ' : '<span class="fail">✘</span> ') + j[0] + ' — <b>' + (j[1] === 'rule' ? '규칙' : '학습') + '</b>: ' + j[2]; });
      o.innerHTML = '맞힌 수 <b>' + ok + '/8</b><br>' + lines.join('<br>'); });
    o.innerHTML = '일마다 규칙·학습 중 하나를 고르고 채점을 누르세요.';
  };
  /* 5-4 기준값을 데이터가 고르게 하기 */
  S.c0s_learnline = function (h) {
    var o = out(h), c = ctl(h), t = 0.06, TR = C0SPLIT.tr, TE = C0SPLIT.te, Y = L.map(function (l) { return l === 'haru'; });
    function acc(ix, th) { var k = 0; ix.forEach(function (i) { if ((F[i][1] >= th) === Y[i]) k++; }); return k / ix.length; }
    var vals = TR.map(function (i) { return F[i][1]; }).sort(function (a, b) { return a - b; }), best = 0.06, bv = -1;
    for (var k = 1; k < vals.length; k++) { if (vals[k] === vals[k - 1]) continue; var m = (vals[k] + vals[k - 1]) / 2, a = acc(TR, m); if (a > bv) { bv = a; best = m; } }
    var r = rng(c, '붉은빛 기준값', 0, 0.25, 0.001, t, function (v) { t = v; draw(); });
    var b = el('button', '데이터가 고르기'); b.type = 'button'; b.addEventListener('click', function () { t = +best.toFixed(4); r.value = t; r.nextSibling.textContent = t.toFixed(3); draw(); }); c.appendChild(b);
    var b0 = el('button', '사람이 정한 0.06'); b0.type = 'button'; b0.addEventListener('click', function () { t = 0.06; r.value = t; r.nextSibling.textContent = '0.06'; draw(); }); c.appendChild(b0);
    function draw() { var cnt = { haru: 0, moa: 0, sia: 0 }; F.forEach(function (f, i) { if (f[1] >= t) cnt[L[i]]++; });
      o.innerHTML = '규칙: <b>붉은빛 ≥ ' + t.toFixed(3) + '이면 하루</b> — 학습 ' + TR.length + '장 <b>' + (acc(TR, t) * 100).toFixed(1) + '%</b> · 시험 ' + TE.length + '장 <b>' + (acc(TE, t) * 100).toFixed(1) + '%</b>' +
        '<br>537장 전체에서 하루라고 한 그림: 하루 ' + cnt.haru + ' · 모아 ' + cnt.moa + ' · 시아 ' + cnt.sia + bar([[cnt.haru, COL.haru, '하루'], [cnt.moa, COL.moa, '모아'], [cnt.sia, COL.sia, '시아']]) +
        '<span class="small">데이터가 고른 기준값(학습 그림에서 가장 잘 맞음): ' + best.toFixed(4) + ' — 사람이 정한 0.06 대비 시험 ' + ((acc(TE, best) - acc(TE, 0.06)) * 100).toFixed(1) + '%p</span>'; }
    draw();
  };


  /* ── 그림으로 보는 예: 받은 그림을 판정기로 잰 결과 ── */
  function galRender() {
    if (typeof C0GAL === 'undefined') return;
    var HUMAN = { haru: 1, sia: 1, moa: 1 }, CH = { haru: '하루', sia: '시아', moa: '모아', doctor: '박사', fly: '초파리', bot: '주판봇' };
    document.querySelectorAll('.exfig[data-gal]').forEach(function (fig) { var g = C0GAL[fig.dataset.gal], w = fig.querySelector('.exwrap'); if (!g || !w) return;
      g.faces.forEach(function (f, n) { var d = el('div', '<b>' + (n + 1) + '</b>', 'exbox'); d.style.left = (f.box[0] * 100) + '%'; d.style.top = (f.box[1] * 100) + '%'; d.style.width = (f.box[2] * 100) + '%'; d.style.height = (f.box[3] * 100) + '%'; w.appendChild(d); }); });
    document.querySelectorAll('.exmeas[data-gal]').forEach(function (m) { var g = C0GAL[m.dataset.gal]; if (!g) return;
      var people = g.chars.map(function (c) { return CH[c] || c; }).join(' · '), only = g.chars.filter(function (c) { return HUMAN[c]; });
      if (!g.faces.length) { m.innerHTML = '<span class="small">그림 속 인물: ' + people + '</span><br><span class="un">얼굴을 찾지 못함</span> — 판정기에 들어가지 못했습니다.'; return; }
      m.innerHTML = '<span class="small">그림 속 인물: ' + people + ' · 찾은 얼굴 ' + g.faces.length + '개</span><table class="small"><tr><th>얼굴</th><th>밝기</th><th>붉은빛</th><th>노란빛</th><th>판정</th></tr>' + g.faces.map(function (f, n) {
        var cls = f.who === 'unknown' ? 'un' : (only.length === 1 ? (f.who === only[0] ? 'ok' : 'no') : '');
        return '<tr><td>' + (n + 1) + '</td><td>' + f.f[0].toFixed(3) + '</td><td>' + f.f[1].toFixed(3) + '</td><td>' + f.f[2].toFixed(3) + '</td><td class="' + cls + '">' + NM[f.who] + (f.rule ? ' (규칙 ' + f.rule + ')' : '') + '</td></tr>'; }).join('') + '</table>'; });
  }
  galRender();

  /* 1-1 같은 모아, 두 그림의 숫자 표 비교 */
  S.c0s_cmp = function (h) {
    var A = C0GAL.g1_06, B = C0GAL.g5_47, row = el('div', null, 'mrow'), ca = el('canvas'), cb = el('canvas'), o = out(h), sel = [20, 10];
    [ca, cb].forEach(function (c) { c.width = 200; c.height = 200; c.className = 'mcv'; c.style.cursor = 'crosshair'; row.appendChild(c); }); h.insertBefore(row, o);
    function paint(c, g) { var x = c.getContext('2d'); for (var k = 0; k < 1600; k++) { x.fillStyle = 'rgb(' + g.thumb[k * 3] + ',' + g.thumb[k * 3 + 1] + ',' + g.thumb[k * 3 + 2] + ')'; x.fillRect((k % 40) * 5, Math.floor(k / 40) * 5, 5, 5); } x.strokeStyle = '#e8590c'; x.lineWidth = 2; x.strokeRect(sel[0] * 5, sel[1] * 5, 5, 5); }
    [ca, cb].forEach(function (c) { c.addEventListener('click', function (e) { var r = c.getBoundingClientRect(); sel = [Math.floor((e.clientX - r.left) / r.width * 40), Math.floor((e.clientY - r.top) / r.height * 40)]; draw(); }); });
    var diff = 0; for (var k = 0; k < 4800; k++) diff += Math.abs(A.thumb[k] - B.thumb[k]) / 255; diff /= 4800;
    function draw() { paint(ca, A); paint(cb, B); var k = (sel[1] * 40 + sel[0]) * 3, a = [A.thumb[k], A.thumb[k + 1], A.thumb[k + 2]], b = [B.thumb[k], B.thumb[k + 1], B.thumb[k + 2]], fa = A.faces[0].f, fb = B.faces[0].f;
      o.innerHTML = '왼쪽 클로즈업 · 오른쪽 전신 — 둘 다 40×40으로 줄인 숫자 표입니다.<br>점 (' + sel[0] + ', ' + sel[1] + '): 클로즈업 (' + a.join(', ') + ') · 전신 (' + b.join(', ') + ')' +
        '<br>숫자 4,800개를 점마다 빼서 평균 낸 차이: <b>' + diff.toFixed(3) + '</b>(0~1)' +
        '<table class="small"><tr><th></th><th>밝기</th><th>붉은빛</th><th>노란빛</th><th>판정</th></tr><tr><td>클로즈업의 머리 자리</td><td>' + fa[0].toFixed(3) + '</td><td>' + fa[1].toFixed(3) + '</td><td>' + fa[2].toFixed(3) + '</td><td>' + NM[A.faces[0].who] + '</td></tr><tr><td>전신의 머리 자리</td><td>' + fb[0].toFixed(3) + '</td><td>' + fb[1].toFixed(3) + '</td><td>' + fb[2].toFixed(3) + '</td><td>' + NM[B.faces[0].who] + '</td></tr></table>' +
        '<span class="small">그림 전체 표는 평균 ' + diff.toFixed(3) + '씩 다르지만, 얼굴을 찾아 머리 자리만 잰 세 숫자는 평균 ' + ((Math.abs(fa[0] - fb[0]) + Math.abs(fa[1] - fb[1]) + Math.abs(fa[2] - fb[2])) / 3).toFixed(3) + '씩만 다릅니다.</span>'; }
    draw();
  };


  /* ── 5부 · 주변이 바뀌면 규칙이 무너진다 (C0SH = build/make_c0_shift.py) ── */
  var CH3 = ['moa', 'haru', 'sia'], COND = { moa: function (f) { return f[2] >= 0.02; }, haru: function (f) { return f[1] >= 0.06; }, sia: function (f) { return f[0] < 0.55 && f[1] < 0.04; } },
      CTXT = { moa: '노란빛 ≥ 0.02', haru: '붉은빛 ≥ 0.06', sia: '밝기 < 0.55 그리고 붉은빛 < 0.04' };
  function lit(kind, t, fix) { /* 머리 자리 평균색에 빛을 섞어 세 숫자를 다시 잰다. fix = 흰 점 기준 보정. 배경 바꾸기는 미리 잰 값 */
    if (kind === 'bg') return (fix ? C0SH.fbgw : C0SH.fbg).slice();
    var lamp = C0SH.lamp[kind], k = lamp.map(function (v) { return (1 - t) + t * v; });
    return C0SH.rgb.map(function (c, i) { var R = c[0] * k[0], G = c[1] * k[1], B = c[2] * k[2];
      if (fix) { var e = C0SH.p99[i].map(function (v, j) { return v * k[j]; }), m = Math.max(e[0], e[1], e[2]); R = Math.min(1, R / (e[0] / m)); G = Math.min(1, G / (e[1] / m)); B = Math.min(1, B / (e[2] / m)); }
      return [(R + G + B) / 3, R - G, G - B]; }); }
  function tally(FF) { var by = {}, ok = 0, bad = 0, un = 0, pred = FF.map(function (f) { return RC.judge(D.rules, f); });
    CH3.forEach(function (c) { by[c] = { moa: 0, haru: 0, sia: 0, unknown: 0 }; });
    pred.forEach(function (p, i) { by[L[i]][p]++; if (p === L[i]) ok++; else if (p === 'unknown') un++; else bad++; });
    return { ok: ok, bad: bad, un: un, by: by, pred: pred }; }
  function byTable(s) { return '<table class="small"><tr><th>실제 \\ 판정</th>' + CH3.concat(['unknown']).map(function (w) { return '<th>' + NM[w] + '</th>'; }).join('') + '</tr>' +
    CH3.map(function (c) { return '<tr><td>' + NM[c] + '</td>' + CH3.concat(['unknown']).map(function (w) { var v = s.by[c][w]; return '<td' + (w === c ? ' style="background:#e6f4f1"' : (v && w !== 'unknown' ? ' style="background:#fde8e7"' : '')) + '>' + v + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>'; }

  /* 5-1 두 방향으로 세기 */
  S.c0s_bayes = function (h) {
    var o = out(h), c = ctl(h), who = 'haru';
    var s = el('select'); CH3.forEach(function (w) { var op = el('option', NM[w] + ' 규칙: IF ' + CTXT[w]); op.value = w; if (w === who) op.selected = true; s.appendChild(op); });
    var lb = el('label', '규칙 '); lb.appendChild(s); c.appendChild(lb); s.addEventListener('change', function () { who = s.value; draw(); });
    function draw() { var E = {}, tot = {}, nE = 0; CH3.forEach(function (w) { E[w] = 0; tot[w] = 0; });
      F.forEach(function (f, i) { tot[L[i]]++; if (COND[who](f)) { E[L[i]]++; nE++; } });
      var a = E[who] / tot[who], b = E[who] / nE;
      o.innerHTML = '조건 E = <b>' + CTXT[who] + '</b>' +
        '<table class="small"><tr><th>사람</th><th>전체</th><th>E에 맞음</th><th>P(E | 사람)</th></tr>' + CH3.map(function (w) { return '<tr' + (w === who ? ' style="background:#fff1e6"' : '') + '><td>' + NM[w] + '</td><td>' + tot[w] + '</td><td>' + E[w] + '</td><td>' + (E[w] / tot[w]).toFixed(3) + '</td></tr>'; }).join('') +
        '<tr><td>합</td><td>' + N + '</td><td><b>' + nE + '</b></td><td></td></tr></table>' +
        '<b>인물 쪽으로 나누기</b> P(E | ' + NM[who] + ') = ' + E[who] + ' ÷ ' + tot[who] + ' = <b>' + a.toFixed(3) + '</b><br>' +
        '<b>조건 쪽으로 나누기</b> P(' + NM[who] + ' | E) = ' + E[who] + ' ÷ ' + nE + ' = <b>' + b.toFixed(3) + '</b>' +
        (function () { var oth = (nE - E[who]) / (N - tot[who]), LS = a / oth, po = tot[who] / (N - tot[who]), q = LS * po; return '<br><b>오즈 꼴(PROSPECTOR)</b> LS = ' + a.toFixed(3) + ' ÷ ' + oth.toFixed(3) + ' = ' + LS.toFixed(2) + ' · 사전 오즈 ' + tot[who] + ' : ' + (N - tot[who]) + ' = ' + po.toFixed(3) + ' → 사후 오즈 ' + q.toFixed(2) + ' → ' + (q / (1 + q)).toFixed(3); })() +
        bar(CH3.map(function (w) { return [E[w], COL[w], NM[w]]; })) +
        '<span class="small">막대 = 조건 E에 맞은 그림 ' + nE + '장의 구성. ' + (Math.abs(a - b) > 0.1 ? '두 확률이 ' + (a - b).toFixed(3) + '만큼 벌어집니다. 다른 사람이 많이 섞였기 때문입니다.' : '두 확률이 비슷합니다. 다른 사람이 적게 섞였기 때문입니다.') + '</span>'; }
    draw();
  };
  /* 5-2 묶음 안 모아 비율 바꾸기 */
  S.c0s_prior = function (h) {
    var o = out(h), c = ctl(h), pi = 2, lk = C0SH.prior.lik, other = (lk.haru * 176 + lk.sia * 186) / 362, box = el('div'); h.insertBefore(box, o);
    rng(c, '묶음 안 모아 비율(%)', 1, 90, 1, pi, function (v) { pi = v; draw(); });
    function draw() { var p = pi / 100, tp = lk.moa * p, fp = other * (1 - p), post = tp / (tp + fp), m = Math.round(100 * p), mt = Math.round(100 * tp), ft = Math.round(100 * fp), cells = '';
      for (var k = 0; k < 100; k++) { var isM = k < m, hit = isM ? k < mt : k - m < ft;
        cells += '<span title="' + (isM ? '모아' : '모아 아님') + (hit ? ' · 규칙에 걸림' : '') + '" style="display:inline-block;width:16px;height:16px;margin:1px;border-radius:3px;background:' + (isM ? COL.moa : '#e9ecef') + ';outline:' + (hit ? '2px solid #e8590c' : 'none') + '"></span>'; }
      box.innerHTML = '<div style="max-width:200px;line-height:0">' + cells + '</div><p class="small">사진 100장 · 베이지 = 모아 · 주황 테두리 = 규칙(노란빛 ≥ 0.02)에 걸려 \'모아\'로 판정</p>';
      o.innerHTML = '모아 ' + pi + '%: 모아 ' + (100 * p).toFixed(0) + '장 × ' + lk.moa.toFixed(3) + ' = <b>' + (100 * tp).toFixed(2) + '</b>장 걸림 · 모아 아님 ' + (100 - 100 * p).toFixed(0) + '장 × ' + other.toFixed(3) + ' = <b>' + (100 * fp).toFixed(2) + '</b>장 걸림' +
        '<br>P(모아 | 노란빛 ≥ 0.02) = ' + (100 * tp).toFixed(2) + ' ÷ (' + (100 * tp).toFixed(2) + ' + ' + (100 * fp).toFixed(2) + ') = <b>' + post.toFixed(3) + '</b>' +
        '<br><span class="small">연구실 537장(모아 32.6%)에서는 0.883입니다. 규칙은 그대로이고 묶음의 구성만 바꿨습니다.</span>'; }
    draw();
  };
  /* 5-3 조명·배경 바꾸기 */
  var LNM = { warm: '따뜻한 빛 (1, 0.82, 0.48)', cool: '푸른 빛 (0.62, 0.80, 1)', bg: '머리 자리의 흰 배경 점 → 연노랑' };
  S.c0s_light = function (h) {
    var o = out(h), c = ctl(h), kind = 'warm', t = 0.3, row = el('div', null, 'mrow'), cvs = [], PICK = [0, 0, 0];
    CH3.forEach(function (w, j) { for (var i = 0; i < N; i++) if (L[i] === w && RC.judge(D.rules, F[i]) === w) { PICK[j] = i; break; } });
    PICK.forEach(function () { var cv = el('canvas'); cv.width = 150; cv.height = 150; cv.className = 'mcv'; row.appendChild(cv); cvs.push(cv); }); h.insertBefore(row, o);
    var s = el('select'); ['warm', 'cool', 'bg'].forEach(function (k) { var op = el('option', LNM[k]); op.value = k; s.appendChild(op); }); var lb = el('label', '바꿀 것 '); lb.appendChild(s); c.appendChild(lb);
    var r = rng(c, '섞는 비율 t', 0, 0.6, 0.05, t, function (v) { t = v; draw(); }), fix = false;
    var cl = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.addEventListener('change', function () { fix = cb.checked; draw(); }); cl.appendChild(cb); cl.appendChild(document.createTextNode(' 흰 점 기준 보정(화이트 밸런스) 켜기')); c.appendChild(cl);
    s.addEventListener('change', function () { kind = s.value; r.disabled = kind === 'bg'; draw(); });
    var imgs = PICK.map(function (i) { var im = new Image(); im.onload = function () { draw(); }; im.src = CARD + D.name[i]; return im; });
    function draw() { var FF = lit(kind, t, fix), sc = tally(FF), base = tally(F);
      cvs.forEach(function (cv, j) { var x = cv.getContext('2d'), i = PICK[j]; if (!imgs[j].complete) return; x.drawImage(imgs[j], 0, 0, 150, 150);
        if (kind !== 'bg' && t > 0 && !fix) { var k = C0SH.lamp[kind].map(function (v) { return Math.round(255 * ((1 - t) + t * v)); }); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(' + k.join(',') + ')'; x.fillRect(0, 0, 150, 150); x.globalCompositeOperation = 'source-over'; }
        x.strokeStyle = '#e8590c'; x.lineWidth = 2; x.strokeRect(6 * 3.75, 2 * 3.75, 28 * 3.75, 10 * 3.75);
        x.fillStyle = 'rgba(255,255,255,.88)'; x.fillRect(0, 112, 150, 38); x.fillStyle = sc.pred[i] === L[i] ? '#0f8f84' : '#c9302c'; x.font = 'bold 13px sans-serif'; x.fillText(NM[L[i]] + ' → ' + NM[sc.pred[i]], 6, 128); x.font = '12px sans-serif'; x.fillText('노란빛 ' + FF[i][2].toFixed(3), 6, 144); });
      o.innerHTML = (kind === 'bg' ? LNM.bg : LNM[kind] + ', t = <b>' + t.toFixed(2) + '</b>') + (fix ? ' · <b>흰 점 기준 보정 켬</b>' : '') + '<br>맞힘 <b>' + sc.ok + '</b> · 틀림 <b>' + sc.bad + '</b> · 모름 <b>' + sc.un + '</b> <span class="small">(바꾸기 전 ' + base.ok + ' · ' + base.bad + ' · ' + base.un + ')</span>' +
        bar([[sc.ok, '#0f8f84', '맞힘'], [sc.bad, '#c9302c', '틀림'], [sc.un, '#b9c0c8', '모름']]) + byTable(sc) +
        '<span class="small">위 세 얼굴은 바꾸기 전에 맞던 시아·하루·모아입니다. 배경 바꾸기와 보정은 숫자만 다시 쟀습니다. 초록 = 맞음, 빨강 = 틀림. 보정은 빛을 되돌리지만(맞힘 422~423), 바뀐 배경은 되돌리지 못합니다(360).</span>'; }
    draw();
  };
  /* 5-4 노란 점 찍어 판정 뒤집기 */
  S.c0s_attack = function (h) {
    var A = C0SH.adv, o = out(h), c = ctl(h), row = el('div', null, 'mrow'), cv = el('canvas'), sm = el('canvas'), fi = 1, px, painted, Z = 8;
    cv.width = cv.height = 320; cv.className = 'mcv'; cv.style.cursor = 'crosshair'; sm.width = sm.height = 80; sm.className = 'mcv'; sm.style.width = '80px'; sm.style.height = '80px'; sm.style.alignSelf = 'flex-end'; row.appendChild(cv); row.appendChild(sm); h.insertBefore(row, o);
    var s = el('select'); A.faces.forEach(function (f, k) { var op = el('option', '하루 ' + f.name.replace('.webp', '') + ' (붉은빛 ' + f.f[1].toFixed(3) + ')'); op.value = k; if (k === fi) op.selected = true; s.appendChild(op); });
    var lb = el('label', '얼굴 '); lb.appendChild(s); c.appendChild(lb);
    var b1 = el('button', '효과 큰 점부터 하나씩'); b1.type = 'button'; c.appendChild(b1); var b2 = el('button', '처음으로'); b2.type = 'button'; c.appendChild(b2); var eps = 0;
    var er = rng(c, 'ε(0~255 눈금) — 머리 자리 모든 점: 초록 +ε, 파랑 −ε', 0, 20, 0.5, 0, function (v) { eps = v; draw(); });
    function reset() { px = A.faces[fi].px.map(function (v) { return v / 255; }); painted = {}; eps = 0; er.value = 0; er.nextSibling.textContent = '0'; draw(); }
    function shown() { if (!eps) return px; var q = px.slice(), e = eps / 255; for (var y = 2; y < 12; y++) for (var x = 6; x < 34; x++) { var k = (y * 40 + x) * 3; q[k + 1] = Math.min(1, q[k + 1] + e); q[k + 2] = Math.max(0, q[k + 2] - e); } return q; }
    function meas() { var Q = shown(), r = 0, g = 0, b = 0; for (var y = 2; y < 12; y++) for (var x = 6; x < 34; x++) { var k = (y * 40 + x) * 3; r += Q[k]; g += Q[k + 1]; b += Q[k + 2]; } r /= 280; g /= 280; b /= 280; return [(r + g + b) / 3, r - g, g - b]; }
    function paint(x, y) { var k = (y * 40 + x) * 3; px[k] = 1; px[k + 1] = 1; px[k + 2] = 0; painted[y * 40 + x] = 1; }
    function best() { var bk = -1, bg = -9; for (var y = 2; y < 12; y++) for (var x = 6; x < 34; x++) { if (painted[y * 40 + x]) continue; var k = (y * 40 + x) * 3, g = 1 - (px[k + 1] - px[k + 2]); if (g > bg) { bg = g; bk = y * 40 + x; } } return bk; }
    b1.addEventListener('click', function () { var k = best(); if (k >= 0) { paint(k % 40, Math.floor(k / 40)); draw(); } });
    b2.addEventListener('click', reset); s.addEventListener('change', function () { fi = +s.value; reset(); });
    cv.addEventListener('click', function (e) { var r = cv.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 40), y = Math.floor((e.clientY - r.top) / r.height * 40); if (y >= 2 && y < 12 && x >= 6 && x < 34) { paint(x, y); draw(); } });
    function draw() { var x = cv.getContext('2d'), xs = sm.getContext('2d'), Q = shown();
      for (var k = 0; k < 1600; k++) { var col = 'rgb(' + Math.round(Q[k * 3] * 255) + ',' + Math.round(Q[k * 3 + 1] * 255) + ',' + Math.round(Q[k * 3 + 2] * 255) + ')'; x.fillStyle = col; x.fillRect((k % 40) * Z, Math.floor(k / 40) * Z, Z, Z); xs.fillStyle = col; xs.fillRect((k % 40) * 2, Math.floor(k / 40) * 2, 2, 2); }
      x.strokeStyle = '#e8590c'; x.lineWidth = 3; x.strokeRect(6 * Z, 2 * Z, 28 * Z, 10 * Z);
      var f = meas(), p = RC.judge(D.rules, f), n = Object.keys(painted).length;
      o.innerHTML = '노란 점 <b>' + n + '</b>개 (머리 자리 280점의 ' + (n / 280 * 100).toFixed(1) + '%, 얼굴 1,600점의 ' + (n / 16).toFixed(1) + '%) · 모든 점 ε = <b>' + eps + '</b>/255' +
        '<br>머리 자리: 밝기 ' + f[0].toFixed(3) + ' · 붉은빛 ' + f[1].toFixed(3) + ' · 노란빛 <b>' + f[2].toFixed(3) + '</b> → 판정 <b style="color:' + (p === 'haru' ? '#0f8f84' : '#c9302c') + '">' + NM[p] + '</b> — ' + RC.why(D.rules, f) +
        '<br><span class="small">이 얼굴은 효과 큰 점부터 칠하면 ' + A.faces[fi].need + '개, 모든 점을 바꾸면 ε = ' + A.linf.faces[fi] + '에서 뒤집힙니다. 오른쪽 작은 그림이 실제 크기에 가까운 모습입니다 — 사람 눈에는 여전히 분홍 머리의 하루입니다.</span>' +
        '<br>맞게 판정된 하루 ' + A.n + '장 전체: 뒤집는 데 든 점 ' + A.mn + '~' + A.mx + '개(가운데값 ' + A.med + '개) · 모든 점을 바꾸면 ε = ' + A.linf.mn + '~' + A.linf.mx + '(가운데값 ' + A.linf.med + ')' + histo(); }
    function histo() { var H = A.hist, mx = Math.max.apply(null, H), w = 12, out = '<svg class="flow" viewBox="0 0 ' + (H.length * w + 40) + ' 100" xmlns="http://www.w3.org/2000/svg">';
      H.forEach(function (v, k) { var hh = v / mx * 60; out += '<rect x="' + (20 + k * w) + '" y="' + (70 - hh) + '" width="' + (w - 2) + '" height="' + hh + '" fill="' + (k === A.faces[fi].need ? '#e8590c' : '#e86fa0') + '"><title>' + k + '개: ' + v + '장</title></rect>' + (k % 5 === 0 ? '<text x="' + (20 + k * w + 5) + '" y="84" font-size="9" text-anchor="middle">' + k + '</text>' : ''); });
      return out + '<text x="' + (20 + H.length * w) + '" y="97" font-size="9" text-anchor="end">뒤집는 데 든 점 개수 · 막대 높이 = 얼굴 수</text></svg>'; }
    reset();
  };
  /* 5부 3D 지도: 규칙 상자는 그대로, 얼굴 구름이 움직인다 */
  document.querySelectorAll('[data-scene="c0_shift"]').forEach(function (host) {
    var box = el('div'), c = el('div', null, 'ctl'), o = el('div', null, 'out'); host.appendChild(box); host.appendChild(c); host.appendChild(o);
    var sp = new Space3D(box, { axes: RC.FEAT, label: '규칙 상자는 그대로 두고, 얼굴 537장에 빛을 섞거나 배경을 바꾼다' }), kind = 'warm', t = 0.3, BOXC = { haru: '#e86fa0', sia: '#2b2f3a', moa: '#b08900' };
    var rc = Space3D.rng(5), CS = {}; while (Object.keys(CS).length < 90) CS[Math.floor(rc() * N)] = 1;
    var s = el('select'); ['warm', 'cool', 'bg'].forEach(function (k) { var op = el('option', LNM[k]); op.value = k; s.appendChild(op); }); var lb = el('label', '바꿀 것 '); lb.appendChild(s); c.appendChild(lb);
    var r = rng(c, '섞는 비율 t', 0, 0.6, 0.05, t, function (v) { t = v; draw(); });
    s.addEventListener('change', function () { kind = s.value; r.disabled = kind === 'bg'; draw(); });
    function draw() { var FF = lit(kind, t), sc = tally(FF);
      sp.items = FF.map(function (f, i) { return { p: RC.to3(f), img: CARD + D.name[i], card: !!CS[i], color: RC.WHO[L[i]][1], r: 3, op: 0.85, ring: sc.pred[i] !== L[i] ? (sc.pred[i] === 'unknown' ? '#9aa5b1' : '#c9302c') : null, title: RC.WHO[L[i]][0] + ' → ' + RC.WHO[sc.pred[i]][0] }; });
      sp.extras = function (api, layer) { if (layer === 'front') D.rules.forEach(function (rr) { RC.drawBox(api, rr, BOXC[rr[0]]); }); }; sp.render();
      o.innerHTML = (kind === 'bg' ? LNM.bg : LNM[kind] + ', t = <b>' + t.toFixed(2) + '</b>') + ' — 맞힘 <b>' + sc.ok + '</b> · 틀림 <b>' + sc.bad + '</b> · 모름 <b>' + sc.un + '</b> / 537장<br><span class="small">점 색 = 실제 인물 · 붉은 테두리 = 틀림 · 회색 테두리 = 모름. t = 0이면 1부의 판정(425 · 27 · 85)으로 돌아갑니다.</span>'; }
    draw();
  });


  /* ── 판정기 한눈에 보기: 이미지 → 벡터화 → 글 → 기준 → 판정 (부마다 그 부의 원리로) ── */
  function words(f) {
    return [f[0] < 0.45 ? '어두운 머리' : f[0] < 0.65 ? '중간 밝기 머리' : '밝은 머리(또는 흰 모자·배경)',
            f[1] >= 0.12 ? '붉은 기가 강함(분홍)' : f[1] >= 0.06 ? '붉은 기가 조금 있음' : '붉은 기 거의 없음',
            f[2] >= 0.02 ? '노르스름함(베이지)' : f[2] > -0.02 ? '색 기울기 없음(검정·회색)' : '푸르스름함(남색 섞임)']; }
  function ruleWords(r) { var who = NM[r[0]], c = r[1].map(function (q) { var n = ['밝기', '붉은빛', '노란빛'][q[0]], a = q[1] > -0.99 && !(q[0] === 0 && q[1] === 0) ? n + ' ≥ ' + (+q[1].toFixed(3)) : '', b = q[2] < 0.99 ? n + ' < ' + (+q[2].toFixed(3)) : ''; return [a, b].filter(Boolean).join(', '); }); return c.join(', ') + ' → ' + who; }
  function pathComp(rules, w) { var c = {}; F.forEach(function (f, i) { var j = RC.judge(rules, f); c[j] = c[j] || { moa: 0, haru: 0, sia: 0 }; c[j][L[i]] += w ? w[L[i]] : 1; }); return c; }
  function headMean(px) { var r = 0, g = 0, b = 0; for (var y = 2; y < 12; y++) for (var x = 6; x < 34; x++) { var k = (y * 40 + x) * 4; r += px[k]; g += px[k + 1]; b += px[k + 2]; } r /= 280 * 255; g /= 280 * 255; b /= 280 * 255; return [(r + g + b) / 3, r - g, g - b]; }
  var PF = { haru: ['f_0030.webp', '하루'], sia: ['f_0006.webp', '시아'], moa: ['f_0017.webp', '모아'], doc: ['f_0004.webp', '박사 · 평상복', [0.544, 0.019, -0.005]], docy: ['f_0176.webp', '박사 · 노란 안전모', [0.871, 0.045, 0.147]], siaw: ['f_0104.webp', '시아 · 흰 모자'], moar: ['f_0019.webp', '모아(붉은빛 0.0612)'], sial: ['f_0008.webp', '시아 f_0008'] };
  function pipe(h, o) {
    o = o || {}; var faces = o.faces || [PF.haru, PF.sia, PF.moa, PF.doc, PF.docy, PF.siaw];
    var c = ctl(h), grid = el('div', null, 'pipe'), note = el('p', null, 'small'), stage = 0, timer = null, cur = 0, px0 = null, fb = null, fc0 = null, S_ = {};
    h.insertBefore(grid, c); h.appendChild(note);
    var T = o.titles || ['① 이미지 — 숫자의 격자', '② 벡터화 — 필터가 훑어 더한다', '③ 글 — 벡터를 말로', '④ 기준 — 규칙을 차례로', '⑤ 판정 — 이름과 점수'];
    var box = T.map(function (t) { var b = el('div', null, 'pcard'); b.appendChild(el('h4', t)); var body = el('div'); b.appendChild(body); grid.appendChild(b); return body; });
    var cv = el('canvas'); cv.width = 160; cv.height = 160; cv.className = 'mcv'; cv.style.width = '100%'; cv.style.height = 'auto'; box[0].appendChild(cv); var nb = el('div', null, 'small'); box[0].appendChild(nb);
    var s = el('select'); faces.forEach(function (x, k) { var op = el('option', x[1] + ' ' + x[0].replace('.webp', '')); op.value = k; s.appendChild(op); }); var lb = el('label', '그림 '); lb.appendChild(s); c.appendChild(lb);
    var bp = el('button', '▶ 처음부터 차례로'); bp.type = 'button'; c.appendChild(bp); var bn = el('button', '다음 단계'); bn.type = 'button'; c.appendChild(bn);
    if (o.ctl) o.ctl(c, S_, function () { if (stage < 5) stage = 5; render(); });
    s.addEventListener('change', function () { cur = +s.value; load(); }); bp.addEventListener('click', play); bn.addEventListener('click', function () { if (timer) { clearInterval(timer); timer = null; } stage = Math.min(5, stage + 1); render(); });
    function load() { var im = new Image(); im.onload = function () { var t = document.createElement('canvas'); t.width = 40; t.height = 40; var x = t.getContext('2d'); x.drawImage(im, 0, 0, 40, 40); px0 = x.getImageData(0, 0, 40, 40).data;
        fc0 = headMean(px0); var ix = D.name.indexOf(faces[cur][0]); fb = ix >= 0 ? F[ix].slice() : (faces[cur][2] || fc0); play(); }; im.src = CARD + faces[cur][0]; }
    function play() { if (timer) clearInterval(timer); stage = 1; render(); timer = setInterval(function () { stage++; render(); if (stage >= 5) { clearInterval(timer); timer = null; } }, 1200); }
    function render() { if (!px0) return;
      grid.querySelectorAll('.pcard').forEach(function (b, k) { b.className = 'pcard' + (k < stage ? ' on' : '') + (k === stage - 1 ? ' now' : ''); });
      var tx = o.tx ? o.tx(px0, S_) : null, px = tx ? tx.px : px0;
      /* 숫자: 빌드 때 잰 값 + (바꾼 그림 − 원래 그림)의 차이. 바꾸지 않으면 1-2와 같은 값 */
      var f = fb.slice(); if (tx) { var fn = headMean(px); f = f.map(function (v, j) { return v + fn[j] - fc0[j]; }); }
      var x = cv.getContext('2d'); for (var k = 0; k < 1600; k++) { x.fillStyle = 'rgb(' + px[k * 4] + ',' + px[k * 4 + 1] + ',' + px[k * 4 + 2] + ')'; x.fillRect((k % 40) * 4, Math.floor(k / 40) * 4, 4, 4); }
      if (stage >= 2) { x.strokeStyle = '#e8590c'; x.lineWidth = 2; if (o.mark) o.mark(x, S_); else x.strokeRect(6 * 4, 2 * 4, 28 * 4, 10 * 4); }
      var k0 = (5 * 40 + 18) * 4; nb.innerHTML = '40 × 40 × 3색 = 숫자 <b>4,800</b>개<br>점 (18, 5)의 빨강·초록·파랑 = ' + px[k0] + ' · ' + px[k0 + 1] + ' · ' + px[k0 + 2] + (tx && tx.label ? '<br><b>' + tx.label + '</b>' : '');
      var V = o.vec ? o.vec(px, f, S_) : null;
      box[1].innerHTML = stage < 2 ? '' : V ? V.html : '<table class="small"><tr><th>필터</th><th>빨강</th><th>초록</th><th>파랑</th></tr><tr><td>밝기</td><td>⅓</td><td>⅓</td><td>⅓</td></tr><tr><td>붉은빛</td><td>+1</td><td>−1</td><td>0</td></tr><tr><td>노란빛</td><td>0</td><td>+1</td><td>−1</td></tr></table>' +
        '<p class="small">주황 테두리(머리 자리 10×28 = 280점)를 훑으며 필터 값을 곱해 더하고 280으로 나눈다:<br><code>v = (1/280) Σ<sub>점</sub> Σ<sub>색</sub> I(점, 색) × K(색)</code></p>' +
        ['밝기', '붉은빛', '노란빛'].map(function (n, j) { var v = f[j], w = Math.min(100, Math.abs(v) * (j ? 400 : 100)); return '<div class="small">' + n + ' <b>' + v.toFixed(3) + '</b><div class="sbar"><span style="width:' + w + '%;background:' + ['#7a8796', '#e86fa0', '#c9a77a'][j] + '"></span></div></div>'; }).join('');
      box[2].innerHTML = stage < 3 ? '' : (o.s3 ? o.s3(f, S_, V) : '<p>"' + words(f).join(', ') + '"</p><p class="small">숫자 세 개를 정해 둔 구간으로 잘라 우리가 붙인 말입니다. 생성 도구가 쓴 프롬프트 낱말이 아닙니다. 번·리본·안경은 이 말에 나오지 않습니다.</p>');
      var rules = o.rules ? o.rules(S_) : D.rules, hit = V && V.hit ? V.hit : RC.judge(rules, f);
      box[3].innerHTML = stage < 4 ? '' : (o.s4 ? o.s4(f, rules, hit, S_, V) : rules.map(function (r, k) { var ok = RC.match(r, f), first = r[0] === hit; return '<div class="prule ' + (first ? 'hit' : ok ? 'ok' : '') + '">' + (k + 1) + '. ' + ruleWords(r) + (first ? ' <b>← 여기서 멈춤</b>' : ok ? ' (맞지만 앞 규칙이 먼저)' : ' — 아님') + '</div>'; }).join('') + (hit === 'unknown' ? '<div class="prule hit">아무것도 안 맞음 → 모름</div>' : ''));
      if (stage >= 5) { if (o.s5) box[4].innerHTML = o.s5(f, rules, hit, S_, V); else { var c3 = pathComp(rules, o.weight ? o.weight(S_) : null)[hit] || { moa: 0, haru: 0, sia: 0 }, tot = c3.moa + c3.haru + c3.sia;
          box[4].innerHTML = '<p style="font-size:20px;margin:4px 0"><b>' + NM[hit] + '</b></p><p class="small">' + RC.why(rules, f) + '</p><p class="small">' + (o.weight ? '묶음 비율로 다시 잰 ' : '이 길로 \'' + NM[hit] + '\' 판정을 받은 ' + Math.round(tot) + '장의 ') + '실제 인물:</p>' +
            ['haru', 'sia', 'moa'].map(function (w) { var p = tot ? c3[w] / tot : 0; return '<div class="small">' + NM[w] + ' ' + (p * 100).toFixed(1) + '%<div class="sbar"><span style="width:' + (p * 100) + '%;background:' + COL[w] + '"></span></div></div>'; }).join('') +
            (faces[cur][1].indexOf('박사') === 0 ? '<p class="small fail">규칙에 \'박사\'가 없어서, 박사는 숫자가 가까운 다른 사람이 되거나 모름이 됩니다.</p>' : '') + (o.s5x ? o.s5x(f, rules, hit, S_) : ''); } } else box[4].innerHTML = '';
      note.innerHTML = o.note || ''; }
    load();
  }
  var CNN_NOTE = '영상 속 CNN도 같은 다섯 단계입니다. 다른 점은 둘입니다. ② 필터를 데이터가 배우고(3×3 합성곱 필터 여러 장, 풀링, 여러 층), ④ 기준도 데이터가 정합니다. 그 모습은 분류 2에서 직접 만듭니다. ';
  function chkb(c, label, f) { var l = el('label'), b = el('input'); b.type = 'checkbox'; b.addEventListener('change', function () { f(b.checked); }); l.appendChild(b); l.appendChild(document.createTextNode(' ' + label)); c.appendChild(l); return b; }
  /* 1부 — 기본 */
  S.c0s_pipe = function (h) { pipe(h, { note: CNN_NOTE + '여기서는 필터 셋과 기준 세 줄을 모두 사람이 정했습니다.' }); };
  /* 2부 — 충돌: 함께 맞는 규칙, 순서, 확신도 */
  S.c0s_pipe2 = function (h) { var ORD = { mhs: [0, 1, 2], hms: [1, 0, 2], smh: [2, 0, 1] }, CF = { moa: 0.88, haru: 0.57, sia: 0.94 };
    pipe(h, { faces: [PF.moa, PF.haru, PF.sia, PF.moar], titles: ['① 이미지', '② 벡터화', '③ 글', '④ 기준 — 함께 맞는 규칙과 고르는 법', '⑤ 판정 — 고르는 법에 따라'],
      ctl: function (c, S_, re) { S_.ord = 'mhs'; S_.cf = false; var sl = el('select'); [['mhs', '순서: 모아 → 하루 → 시아(1부)'], ['hms', '순서: 하루 → 모아 → 시아'], ['smh', '순서: 시아 → 모아 → 하루(구체성)']].forEach(function (q) { var op = el('option', q[1]); op.value = q[0]; sl.appendChild(op); }); sl.addEventListener('change', function () { S_.ord = sl.value; re(); }); var l = el('label', '고르는 법 '); l.appendChild(sl); c.appendChild(l); chkb(c, '확신도로 고르기(2-4)', function (v) { S_.cf = v; re(); }); },
      rules: function (S_) { return ORD[S_.ord].map(function (k) { return D.rules[k]; }); },
      s4: function (f, rules, hit, S_) { var m = rules.filter(function (r) { return RC.match(r, f); }); var pick = S_.cf && m.length ? m.slice().sort(function (a, b) { return CF[b[0]] - CF[a[0]]; })[0][0] : hit;
        S_.pick = pick; return rules.map(function (r, k) { var ok = RC.match(r, f); return '<div class="prule ' + (r[0] === pick ? 'hit' : ok ? 'ok' : '') + '">' + (k + 1) + '. ' + ruleWords(r) + (ok ? ' — 맞음' + (S_.cf ? ' (확신도 ' + CF[r[0]] + ')' : '') : ' — 아님') + '</div>'; }).join('') +
          '<p class="small">' + (m.length >= 2 ? '<b class="fail">두 규칙이 함께 맞는 충돌 그림입니다.</b> ' : '') + (S_.cf ? '확신도가 가장 큰 규칙을 고릅니다.' : '위에서 처음 맞는 규칙을 고릅니다.') + '</p>'; },
      s5: function (f, rules, hit, S_) { var p = S_.pick || hit; return '<p style="font-size:20px;margin:4px 0"><b>' + NM[p] + '</b></p><p class="small">같은 숫자 벡터인데, 고르는 법만 바꾸면 이름이 바뀔 수 있습니다. 537장 전체로는 순서에 따라 맞힘이 425 · 326 · 423장입니다(2-2·2-3).</p>'; },
      note: '숫자 벡터는 그대로이고 ④의 고르는 법만 바꿉니다. 충돌은 ② 벡터화에서 고른 세 숫자가 두 사람을 충분히 떼어 놓지 못해서 생깁니다. ' + CNN_NOTE }); };
  /* 3부 — 기계가 고른 점 하나 대 사람이 고른 머리 자리 */
  S.c0s_pipe3 = function (h) { var P = C0PX, pc = P.pixel, ch = P.ch;
    pipe(h, { faces: [PF.haru, PF.sia, PF.moa], titles: ['① 이미지 — 옮겨 보기', '② 벡터화 — 무엇을 잴까', '③ 글', '④ 기준', '⑤ 판정 — 옮기면 버티나'],
      ctl: function (c, S_, re) { S_.dx = 0; S_.pix = false; chkb(c, '기계가 고른 점 하나로 재기(3-3)', function (v) { S_.pix = v; re(); }); rng(c, '그림을 옆으로 옮기기', -4, 4, 1, 0, function (v) { S_.dx = v; re(); }); },
      tx: function (px0, S_) { if (!S_.dx) return null; var q = new Uint8ClampedArray(px0.length); for (var y = 0; y < 40; y++) for (var x = 0; x < 40; x++) { var sx = ((x - S_.dx) % 40 + 40) % 40, a = (y * 40 + x) * 4, b = (y * 40 + sx) * 4; q[a] = px0[b]; q[a + 1] = px0[b + 1]; q[a + 2] = px0[b + 2]; q[a + 3] = 255; } return { px: q, label: '옆으로 ' + S_.dx + '점 옮김' }; },
      mark: function (x, S_) { if (S_.pix) x.strokeRect(pc[0] * 4 - 1, pc[1] * 4 - 1, 6, 6); else x.strokeRect(6 * 4, 2 * 4, 28 * 4, 10 * 4); },
      vec: function (px, f, S_) { if (!S_.pix) return null; var v = px[(pc[1] * 40 + pc[0]) * 4 + ch] / 255, isH = P.dir === 1 ? v >= P.t : v < P.t;
        return { v: v, hit: isH ? 'haru' : 'unknown', html: '<p class="small">사람이 아니라 기계가 학습 그림 269장에서 고른 점 하나: (' + pc[0] + ', ' + pc[1] + ')의 ' + P.chname + '.</p><div class="small">값 <b>' + v.toFixed(3) + '</b><div class="sbar"><span style="width:' + (v * 100) + '%;background:#0f8f84"></span></div></div><p class="small">숫자 4,800개 중 하나만 남긴 벡터입니다. 그림 오른쪽 끝, 대개 흰 배경 자리입니다.</p>' }; },
      s3: function (f, S_, V) { return V ? '<p>"그림 오른쪽 끝 점이 ' + (V.v < P.t ? '어둡다' : '밝다') + '"</p><p class="small">이 숫자를 말로 옮기면 인물 이야기가 하나도 없습니다.</p>' : '<p>"' + words(f).join(', ') + '"</p>'; },
      s4: function (f, rules, hit, S_, V) { return V ? '<div class="prule ' + (V.hit === 'haru' ? 'hit' : '') + '">' + P.chname + ' < ' + P.t + ' → 하루, 아니면 하루 아님</div>' : null; },
      s5: function (f, rules, hit, S_, V) { var k = P.shifts.indexOf(S_.dx), a = P.res.pix.dx[k], b = P.res.reg.dx[k];
        return '<p style="font-size:20px;margin:4px 0"><b>' + (V ? (V.hit === 'haru' ? '하루' : '하루 아님') : NM[hit]) + '</b></p><p class="small">시험 그림 268장을 ' + S_.dx + '점 옮겼을 때 \'하루인가\'를 맞힌 비율:</p><div class="small">점 하나 규칙 ' + a + '%<div class="sbar"><span style="width:' + a + '%;background:#0f8f84"></span></div></div><div class="small">머리 자리 규칙 ' + b + '%<div class="sbar"><span style="width:' + b + '%;background:#e86fa0"></span></div></div><p class="small">아무것도 안 보고 찍어도 ' + P.base + '%</p>'; },
      note: '② 벡터화를 사람이 고르느냐(머리 자리 평균), 기계가 고르느냐(점 하나)의 차이입니다. 점 하나는 옮기면 무너집니다. CNN은 필터를 그림 전체에 밀며 훑어서 이 약점을 줄입니다(분류 2).' }); };
  /* 4부 — 규칙 밖: 흑백, 넓히기, 퍼지 */
  S.c0s_pipe4 = function (h) {
    pipe(h, { faces: [PF.haru, PF.siaw, PF.moa, PF.sia, PF.moar], titles: ['① 이미지 — 화풍 바꾸기', '② 벡터화', '③ 글', '④ 기준 — 넓히기·퍼지', '⑤ 판정'],
      ctl: function (c, S_, re) { S_.bw = false; S_.w = 0; S_.fz = false; chkb(c, '흑백으로 바꾸기(4-1)', function (v) { S_.bw = v; re(); }); rng(c, '상자 넓히기(4-2)', 0, 0.04, 0.01, 0, function (v) { S_.w = v; re(); }); chkb(c, '퍼지 소속 정도 보기(4-4)', function (v) { S_.fz = v; re(); }); },
      tx: function (px0, S_) { if (!S_.bw) return null; var q = new Uint8ClampedArray(px0.length); for (var k = 0; k < px0.length; k += 4) { var v = (px0[k] + px0[k + 1] + px0[k + 2]) / 3; q[k] = q[k + 1] = q[k + 2] = v; q[k + 3] = 255; } return { px: q, label: '흑백으로 바꿈 — 빨강 = 초록 = 파랑' }; },
      rules: function (S_) { var w = S_.w; return D.rules.map(function (r) { return [r[0], r[1].map(function (q) { return [q[0], q[1] > -0.99 ? +(q[1] - w).toFixed(3) : q[1], q[2] < 0.99 ? +(q[2] + w).toFixed(3) : q[2]]; })]; }); },
      s5x: function (f, rules, hit, S_) { if (!S_.fz) return ''; var w = 0.01; function mg(x, t) { return Math.min(1, Math.max(0, (x - (t - w)) / (2 * w))); } function ml(x, t) { return Math.min(1, Math.max(0, ((t + w) - x) / (2 * w))); }
        return '<p class="small"><b>퍼지 소속 정도(폭 0.01)</b>: ' + D.rules.map(function (r) { var v = 1; r[1].forEach(function (q) { if (q[1] > -0.99) v = Math.min(v, mg(f[q[0]], q[1])); if (q[2] < 0.99) v = Math.min(v, ml(f[q[0]], q[2])); }); return NM[r[0]] + ' ' + v.toFixed(2); }).join(' · ') + '</p>'; },
      note: '① 화풍이 바뀌면 ② 벡터의 두 축이 사라집니다(흑백). 밝은 흑백 그림은 모름이 되고, 어두운 흑백 그림은 시아로 틀리기도 합니다(하루 f_0030을 흑백으로 바꿔 보세요). ④ 상자를 넓히면 모름은 줄지만 다른 사람 상자와 겹칩니다. 퍼지는 판정은 그대로 두고 경계에 걸친 정도만 알려 줍니다.' }); };
  /* 5부 — 주변: 조명, 노란 점, 묶음 비율 */
  S.c0s_pipe5 = function (h) {
    pipe(h, { faces: [PF.sial, PF.haru, PF.moa], titles: ['① 이미지 — 조명·노란 점', '② 벡터화', '③ 글', '④ 기준', '⑤ 판정 — 묶음 비율로 다시 재기'],
      ctl: function (c, S_, re) { S_.t = 0; S_.k = 0; S_.pi = 32.6; rng(c, '따뜻한 빛 t', 0, 0.6, 0.05, 0, function (v) { S_.t = v; re(); }); rng(c, '노란 점(효과 큰 점부터)', 0, 30, 1, 0, function (v) { S_.k = v; re(); }); rng(c, '묶음 안 모아 비율(%)', 2, 80, 0.2, 32.6, function (v) { S_.pi = v; re(); }); },
      tx: function (px0, S_) { if (!S_.t && !S_.k) return null; var q = new Uint8ClampedArray(px0), lamp = [1, 0.82, 0.48];
        if (S_.t) for (var k = 0; k < q.length; k += 4) for (var j = 0; j < 3; j++) q[k + j] = Math.round(q[k + j] * ((1 - S_.t) + S_.t * lamp[j]));
        if (S_.k) { var cand = []; for (var y = 2; y < 12; y++) for (var x = 6; x < 34; x++) { var a = (y * 40 + x) * 4; cand.push([255 - (q[a + 1] - q[a + 2]), a]); } cand.sort(function (u, v) { return v[0] - u[0]; }); cand.slice(0, S_.k).forEach(function (z) { q[z[1]] = 255; q[z[1] + 1] = 255; q[z[1] + 2] = 0; }); }
        return { px: q, label: (S_.t ? '따뜻한 빛 ' + S_.t : '') + (S_.t && S_.k ? ' · ' : '') + (S_.k ? '노란 점 ' + S_.k + '개' : '') }; },
      weight: function (S_) { var p = S_.pi / 100; return { moa: p / (175 / 537), haru: (1 - p) * (176 / 362) / (176 / 537), sia: (1 - p) * (186 / 362) / (186 / 537) }; },
      note: '① 사람은 그대로인데 빛이나 점 몇 개가 바뀌면 ② 숫자가 움직이고 ④의 다른 규칙에 걸립니다. ⑤의 점수는 같은 길로 판정된 그림의 실제 인물 비율인데, 묶음 안 인물 비율(사전확률)을 바꾸면 이 점수도 바뀝니다(베이즈 정리).' }); };
  /* 6부 — 말로 못 하는 판단, 데이터가 고른 기준값 */
  S.c0s_pipe6 = function (h) { var RECW = { haru: '정수리 번 2개 · 앞머리 가운데 남색 줄 · 파란 눈', sia: '머리 장식 없음 · 회색 눈 · 은색 귀걸이', moa: '흰 프릴 머리띠 · 왼쪽 귀 리본 · 호박색 눈' };
    pipe(h, { faces: [PF.haru, PF.sia, PF.moa, PF.moar], titles: ['① 이미지', '② 벡터화', '③ 글 — 우리 말 대 선생님 말', '④ 기준 — 누가 선을 긋나', '⑤ 판정'],
      ctl: function (c, S_, re) { S_.data = false; chkb(c, '하루 기준값을 데이터가 고른 0.148로(6-4)', function (v) { S_.data = v; re(); }); },
      rules: function (S_) { if (!S_.data) return D.rules; var r = RC.copyRules(D.rules); r[1][1][0][1] = 0.148; return r; },
      s3: function (f, S_) { var who = RC.judge(D.rules, f); return '<p>우리 말: "' + words(f).join(', ') + '"</p><p class="small">선생님이 보는 말' + (who !== 'unknown' ? '(' + NM[who] + ')' : '') + ': ' + (RECW[who] || '눈매, 분위기') + ' — <b>이 말들은 숫자 벡터에 없습니다.</b> 모양·개수·위치는 평균색에 남지 않기 때문입니다.</p>'; },
      note: '③의 선생님 말을 숫자로 바꾸지 못하는 것이 암묵지·지식 획득 병목입니다. ④의 기준값만은 데이터가 사람보다 잘 고를 수 있습니다(0.06 → 0.148, 시험 78.0% → 94.0%). 무엇을 볼지까지 그림에서 배우는 것이 분류 1·2입니다.' }); };
  /* 7부 — 내 규칙으로 */
  S.c0s_pipe7 = function (h) { var mine = RC.copyRules(D.rules);
    pipe(h, { faces: [PF.haru, PF.sia, PF.moa, PF.siaw, PF.moar, PF.doc], titles: ['① 이미지', '② 벡터화', '③ 글', '④ 기준 — 내가 정한 값', '⑤ 판정'],
      ctl: function (c, S_, re) { [['모아: 노란빛 ≥', 0, 0, 1, -0.02, 0.1], ['하루: 붉은빛 ≥', 1, 0, 1, 0, 0.2], ['시아: 밝기 <', 2, 0, 2, 0.3, 0.8]].forEach(function (q) { rng(c, q[0], q[4], q[5], 0.01, mine[q[1]][1][q[2]][q[3]], function (v) { mine[q[1]][1][q[2]][q[3]] = v; re(); }); }); },
      rules: function () { return mine; },
      s5x: function (f, rules) { var sc = RC.score(rules, F, L); return '<p class="small">내 규칙으로 537장 전체: 맞힘 <b>' + sc.ok + '</b> · 틀림 ' + sc.wrong + ' · 모름 ' + sc.unknown + '</p>'; },
      note: '①~⑤를 모두 내 손으로 정해 봅니다. 연습장 작업대에 들어가기 전에, 기준값 하나가 ⑤까지 어떻게 이어지는지 확인하세요.' }); };


  /* 풀이 — 낱말과 숫자의 대응: 설정 낱말별 축의 분포와 AUC */
  S.c0s_wordev = function (h) {
    var c = ctl(h), o = out(h), box = el('div'); h.insertBefore(box, o); var W = [['haru', 1, 'pink hair → 붉은빛', 1, '붉은빛'], ['moa', 2, 'ash-beige hair → 노란빛', 1, '노란빛'], ['sia', 0, 'jet-black hair → 밝기(어두울수록)', -1, '밝기']], k = 0;
    var s = el('select'); W.forEach(function (w, i) { var op = el('option', w[2]); op.value = i; s.appendChild(op); }); var lb = el('label', '설정 낱말 '); lb.appendChild(s); c.appendChild(lb); s.addEventListener('change', function () { k = +s.value; draw(); });
    function q(a, p) { var b = a.slice().sort(function (x, y) { return x - y; }), i = (b.length - 1) * p, lo = Math.floor(i); return b[lo] + (b[Math.min(lo + 1, b.length - 1)] - b[lo]) * (i - lo); }
    function draw() { var w = W[k], A = [], B = []; F.forEach(function (f, i) { (L[i] === w[0] ? A : B).push(f[w[1]]); });
      var auc = 0; A.forEach(function (a) { B.forEach(function (b) { auc += (a * w[3] > b * w[3]) ? 1 : (a === b ? 0.5 : 0); }); }); auc /= A.length * B.length;
      var all = A.concat(B), lo = Math.min.apply(null, all), hi = Math.max.apply(null, all), nb = 30, bw = (hi - lo) / nb, ha = [], hb = [], i;
      for (i = 0; i < nb; i++) { ha.push(0); hb.push(0); } A.forEach(function (v) { ha[Math.min(nb - 1, Math.floor((v - lo) / bw))]++; }); B.forEach(function (v) { hb[Math.min(nb - 1, Math.floor((v - lo) / bw))]++; });
      var mx = Math.max(Math.max.apply(null, ha) / A.length, Math.max.apply(null, hb) / B.length), X0 = 30, Wd = 560, H = 140, g = '<svg class="flow" viewBox="0 0 620 175" xmlns="http://www.w3.org/2000/svg">';
      for (i = 0; i < nb; i++) { var x = X0 + i * Wd / nb, a = ha[i] / A.length / mx * H, b = hb[i] / B.length / mx * H;
        g += '<rect x="' + x + '" y="' + (150 - b) + '" width="' + (Wd / nb - 1) + '" height="' + b + '" fill="#9aa5b1" opacity=".55"/><rect x="' + x + '" y="' + (150 - a) + '" width="' + (Wd / nb - 1) + '" height="' + a + '" fill="' + COL[w[0]] + '" opacity=".7"/>'; }
      [lo, (lo + hi) / 2, hi].forEach(function (v, j) { g += '<text x="' + (X0 + j * Wd / 2) + '" y="168" font-size="11" text-anchor="middle">' + v.toFixed(2) + '</text>'; });
      [[q(A, 0.5), COL[w[0]]], [q(B, 0.5), '#5c6b7a']].forEach(function (m) { var x = X0 + (m[0] - lo) / (hi - lo) * Wd; g += '<line x1="' + x + '" y1="6" x2="' + x + '" y2="150" stroke="' + m[1] + '" stroke-width="2" stroke-dasharray="4 3"/>'; });
      g += '<text x="' + (X0 + Wd) + '" y="12" font-size="11" text-anchor="end">가로 = ' + w[4] + ' · 세로 = 그 구간에 든 얼굴의 비율 · 점선 = 한가운데</text>';
      box.innerHTML = g + '</svg>';
      o.innerHTML = '<b>' + NM[w[0]] + '</b> 얼굴 ' + A.length + '장은 ' + w[4] + '이 10장 중 8장꼴로 <b>' + q(A, 0.1).toFixed(3) + ' ~ ' + q(A, 0.9).toFixed(3) + '</b> 사이에 있습니다(한가운데 ' + q(A, 0.5).toFixed(3) + ').' +
        '<br><span class="muted">다른 두 사람 ' + B.length + '장은 ' + q(B, 0.1).toFixed(3) + ' ~ ' + q(B, 0.9).toFixed(3) + ' 사이입니다.</span>' +
        '<br>' + NM[w[0]] + ' 얼굴 한 장과 다른 사람 얼굴 한 장을 아무렇게나 뽑아 ' + w[4] + '을 견주면, <b>100번 중 ' + Math.round(auc * 100) + '번</b>은 ' + NM[w[0]] + ' 쪽이 더 ' + (w[3] > 0 ? '큽니다' : '어둡습니다') + '(AUC ' + auc.toFixed(2) + ').' +
        '<br><span class="small">100번 중 50번이면 낱말과 숫자가 상관없는 것이고, 100번이면 두 무리가 완전히 갈리는 것입니다. 색 막대 = ' + NM[w[0]] + ', 회색 = 다른 두 사람. 막대가 겹친 자리가 규칙이 틀리거나 모름이 되는 자리입니다. 종 모양 곡선을 맞춘 것이 아니라 ' + w[4] + ' 값을 30구간으로 나눠 얼굴 수를 센 막대입니다. 중심극한정리로 생긴 모양도 아닙니다. 머리 자리에서 옆에 붙은 두 점의 색은 거의 같고(상관 0.96~0.99), 막대의 퍼짐은 점 하나하나의 흔들림이 아니라 그림과 그림의 차이(화풍·조명·배경)에서 옵니다.</span>'; }
    draw();
  };

  document.querySelectorAll('[data-step]').forEach(function (h) { var f = S[h.dataset.step]; if (f) f(h); });
})();
