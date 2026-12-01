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
bad = [k for k, v in chk.items() if not v]
for k, v in chk.items(): print('✔' if v else '✘', k)
sys.exit(1 if bad else 0)
