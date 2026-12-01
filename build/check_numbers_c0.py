# -*- coding: utf-8 -*-
"""분류편 0 · 1부 본문 숫자 검산: rule_data.js로 다시 계산해 본문에 쓴 숫자와 맞춘다."""
import json, os, sys
from collections import Counter
R0 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(R0, 'assets/js/rule_data.js')).read(); d = json.loads(s[s.index('{'):s.rindex('}') + 1])
F, L, R = d['f'], d['lab'], d['rules']
def m(r, f): return all(c[1] <= f[c[0]] < c[2] for c in r[1])
def j(rs, f, de='unknown'):
    for r in rs:
        if m(r, f): return r[0]
    return de
P = [j(R, f) for f in F]; ok = sum(p == l for p, l in zip(P, L)); un = P.count('unknown')
chk = {}
chk['총 537'] = len(F) == 537
chk['425/27/85'] = (ok, len(F) - ok - un, un) == (425, 27, 85)
P2 = [j(R, f, 'sia') for f in F]; ok2 = sum(p == l for p, l in zip(P2, L)); chk['시아 기본값 481/56'] = (ok2, 537 - ok2) == (481, 56)
chk['79.1/89.6'] = (round(425 / 537 * 100, 1), round(481 / 537 * 100, 1)) == (79.1, 89.6)
chk['5.0/10.4'] = (round(27 / 537 * 100, 1), round(56 / 537 * 100, 1)) == (5.0, 10.4)
c = Counter(l for f, l in zip(F, L) if f[1] >= 0.06); chk['붉은기 0.06: 275=158+107+10'] = (sum(c.values()), c['haru'], c['moa'], c['sia']) == (275, 158, 107, 10)
rem = list(range(537)); seq = []
for r in R:
    hit = [i for i in rem if m(r, F[i])]; rem = [i for i in rem if not m(r, F[i])]; seq.append((len(hit), Counter(L[i] for i in hit)))
chk['179/151/122'] = [x[0] for x in seq] == [179, 151, 122]
chk['모아줄 158·12·9'] = (seq[0][1]['moa'], seq[0][1]['sia'], seq[0][1]['haru']) == (158, 12, 9)
chk['하루줄 150, 섞임 1'] = (seq[1][1]['haru'], seq[1][1]['sia'] + seq[1][1]['moa']) == (150, 1)
chk['시아줄 117'] = seq[2][1]['sia'] == 117
unk = Counter(L[i] for i in rem); chk['모름 56/15/14'] = (unk['sia'], unk['moa'], unk['haru']) == (56, 15, 14)
import statistics as st
mean = {w: [round(st.mean(F[i][k] for i in range(537) if L[i] == w), 3) for k in range(3)] for w in ['sia', 'moa', 'haru']}
chk['평균'] = mean == {'sia': [0.49, 0.016, 0.001], 'moa': [0.733, 0.072, 0.062], 'haru': [0.59, 0.167, -0.029]}
f = F[27]; chk['f_0030'] = d['name'][27] == 'f_0030.webp' and [round(x, 3) for x in f] == [0.529, 0.199, -0.041]
Rr, G, B = 0.648, 0.449, 0.490; chk['f_0030 RGB 역산'] = (round((Rr + G + B) / 3, 3), round(Rr - G, 3), round(G - B, 3)) == (0.529, 0.199, -0.041)
chk['f_0104 0.966'] = d['name'][99] == 'f_0104.webp' and round(F[99][0], 3) == 0.966
c20 = Counter(l for f, l in zip(F, L) if f[1] >= 0.20); chk['0.20: 하루 44 섞임 0'] = (c20['haru'], c20['moa'] + c20['sia']) == (44, 0)
chk['시아→모아 12, 모두 노란기≥0.02'] = all(F[i][2] >= 0.02 for i in range(537) if L[i] == 'sia' and P[i] == 'moa')
chk['샘플 186/176/175'] = (L.count('sia'), L.count('haru'), L.count('moa')) == (186, 176, 175)
chk['4,800 / 784 / 3,072'] = (40 * 40 * 3, 28 * 28, 32 * 32 * 3) == (4800, 784, 3072)

# ── 2부
import itertools
both = [i for i in range(537) if sum(m(r, F[i]) for r in R) >= 2]
pairs = Counter(tuple(r[0] for r in R if m(r, F[i])) for i in both)
chk['충돌 126 (124/2)'] = (len(both), pairs[('moa', 'haru')], pairs[('moa', 'sia')]) == (126, 124, 2)
cw = Counter(L[i] for i in both); chk['충돌 인물 109/9/8'] = (cw['moa'], cw['sia'], cw['haru']) == (109, 9, 8)
chk['23.5%'] = round(126 / 537 * 100, 1) == 23.5
oks = sorted([sum(j([R[k] for k in pm], f) == l for f, l in zip(F, L)) for pm in itertools.permutations(range(3))], reverse=True)
chk['순서 425·425·423·326·324·324'] = oks == [425, 425, 423, 326, 324, 324]
Ph = [j([R[1], R[0], R[2]], f) for f in F]; chk['하루 먼저 모아→하루 107'] = sum(1 for p, l in zip(Ph, L) if l == 'moa' and p == 'haru') == 107
Ps = [j([R[2], R[0], R[1]], f) for f in F]; oks_ = sum(p == l for p, l in zip(Ps, L)); uns = Ps.count('unknown'); chk['구체성 423/29/85'] = (oks_, 537 - oks_ - uns, uns) == (423, 29, 85)
prec = {}
for r in R:
    c = Counter(L[i] for i in range(537) if m(r, F[i])); prec[r[0]] = (c[r[0]], sum(c.values()))
chk['CF 158/179 · 158/275 · 117/124'] = prec == {'moa': (158, 179), 'haru': (158, 275), 'sia': (117, 124)}
chk['CF 0.88/0.57/0.94'] = [round(a / b, 2) for a, b in (prec['moa'], prec['haru'], prec['sia'])] == [0.88, 0.57, 0.94]
c12 = Counter(L[i] for i in range(537) if F[i][1] >= 0.12); chk['근거2 155/186=0.83'] = (c12['haru'], sum(c12.values()), round(c12['haru'] / sum(c12.values()), 2)) == (155, 186, 0.83)
chk['CF합 0.927'] = round(0.57 + 0.83 * (1 - 0.57), 3) == 0.927
def cfpick(f, two):
    sc = {}
    if m(R[0], f): sc['moa'] = 0.88
    if m(R[1], f): sc['haru'] = 0.57
    if two and f[1] >= 0.12: sc['haru'] = 0.927
    if m(R[2], f): sc['sia'] = 0.94
    return max(sc, key=sc.get) if sc else 'unknown'
chk['CF 고르기 423 · 합치면 404'] = (sum(cfpick(f, False) == l for f, l in zip(F, L)), sum(cfpick(f, True) == l for f, l in zip(F, L))) == (423, 404)
chk['3!·10!'] = (6, 3628800) == (6, 3628800)
chk['덮는 비율 0.125/0.5/0.7'] = (round((0.55 - 0.15) / 0.8 * (0.04 + 0.06) / 0.4, 3), round((0.16 - 0.02) / 0.28, 3), round((0.34 - 0.06) / 0.4, 3)) == (0.125, 0.5, 0.7)
f17 = F[14]; chk['f_0017 노란기 0.046 붉은기 0.072'] = d['name'][14] == 'f_0017.webp' and (round(f17[2], 3), round(f17[1], 3)) == (0.046, 0.072)


# ── 3부
px = json.loads(open(os.path.join(R0, 'assets/js/c0_pixel_data.js')).read().split('var C0PX=')[1].rstrip(';\n'))
chk['조합 1,024/4,096/9.8%/2.4%'] = (4 ** 5, 4 ** 6, round(100 / 1024 * 100, 1), round(100 / 4096 * 100, 1)) == (1024, 4096, 9.8, 2.4)
chk['2^40 ≈ 1조 1천억'] = 1.09e12 < 2 ** 40 < 1.1e12
chk['짝 3/45/4,950/190 · 나무 1,365'] = ([n * (n - 1) // 2 for n in (3, 10, 100, 20)], sum(4 ** k for k in range(6))) == ([3, 45, 4950, 190], 1365)
chk['후보 4,800 × 268'] = 4800 * 268 == 1286400 and px['ntr'] == 269 and px['nte'] == 268
chk['고른 점 (38,8) 초록 0.563'] = (px['pixel'], px['chname'], px['t']) == ([38, 8], '초록', 0.563)
chk['점 하나 87.4/85.4 · 머리 영역 71.7/78.4 · 기준 68.3'] = (px['res']['pix']['train'], px['res']['pix']['test'], px['res']['reg']['train'], px['res']['reg']['test'], px['base']) == (87.4, 85.4, 71.7, 78.4, 68.3)
sh = px['shifts']; P_ = px['res']
chk['좌 3점 64.6 · 좌 4점 62.7'] = (P_['pix']['dx'][sh.index(-3)], P_['pix']['dx'][sh.index(-4)]) == (64.6, 62.7)
chk['머리 영역 좌우 77.2~81.3 · 위 4점 69.8'] = (min(P_['reg']['dx']), max(P_['reg']['dx']), P_['reg']['dy'][sh.index(-4)]) == (77.2, 81.3, 69.8)
import numpy as _np
from PIL import Image as _I
Xp = _np.stack([_np.asarray(_I.open(os.path.join(R0, 'assets/faces', n)).convert('RGB').resize((40, 40)), dtype=_np.float32) / 255 for n in d['name']])
g = Xp[:, 8, 38, 1]; La = _np.array(L)
chk['(38,8) 초록 평균 하루 0.445 · 시아 0.926 · 모아 0.840'] = [round(float(g[La == w].mean()), 3) for w in ('haru', 'sia', 'moa')] == [0.445, 0.926, 0.84]

bad = [k for k, v in chk.items() if not v]
for k, v in chk.items(): print('✔' if v else '✘', k)
sys.exit(1 if bad else 0)
