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
    function draw() { var f = F[pick], p = pred[pick], res = p === L[pick] ? '<b style="color:#0f8f84">맞힘</b>' : (p === 'unknown' ? '<b style="color:#7a8794">모름</b>' : '<b style="color:#c9302c">틀림</b>');
      im.src = CARD + D.name[pick];
      var lines = D.rules.map(function (r, k) { var okr = RC.match(r, f); return (k + 1) + '. ' + r[1].map(function (cn) { var nm = RC.FEAT[cn[0]], v = f[cn[0]].toFixed(3), t = [];
          if (cn[1] > -0.99 && cn[1] !== 0) t.push(nm + ' ' + v + (f[cn[0]] >= cn[1] ? ' ≥ ' : ' < ') + cn[1]); if (cn[2] < 0.99) t.push(nm + ' ' + v + (f[cn[0]] < cn[2] ? ' < ' : ' ≥ ') + cn[2]); return t.join(' 그리고 '); }).join(' 그리고 ') +
          ' → ' + NM[r[0]] + (okr ? ' <b>✔ 맞음</b>' : ' ✘'); });
      o.innerHTML = '실제 인물 <b>' + NM[L[pick]] + '</b> · ' + D.name[pick] + ' · 판정 <b>' + NM[p] + '</b> (' + res + ')<br><span class="small">위에서부터 차례로 봅니다. 처음 맞은 규칙에서 멈춥니다.</span><br>' + lines.join('<br>') +
        '<br>영수증: <b>' + RC.why(D.rules, f) + '</b><br><span class="small">맞힌 얼굴 ' + groups.ok.length + ' · 틀린 얼굴 ' + groups.wrong.length + ' · 모름 얼굴 ' + groups.unk.length + '</span>'; }
    draw();
  };

  document.querySelectorAll('[data-step]').forEach(function (h) { var f = S[h.dataset.step]; if (f) f(h); });
})();
