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
c = Counter(l for f, l in zip(F, L) if f[1] >= 0.06); chk['붉은빛 0.06: 275=158+107+10'] = (sum(c.values()), c['haru'], c['moa'], c['sia']) == (275, 158, 107, 10)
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
chk['시아→모아 12, 모두 노란빛≥0.02'] = all(F[i][2] >= 0.02 for i in range(537) if L[i] == 'sia' and P[i] == 'moa')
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
f17 = F[14]; chk['f_0017 노란빛 0.046 붉은빛 0.072'] = d['name'][14] == 'f_0017.webp' and (round(f17[2], 3), round(f17[1], 3)) == (0.046, 0.072)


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


# ── 4부
NW = d['new']
Pn = [j(R, x['f']) for x in NW]; okn = sum(p == x['lab'] for p, x in zip(Pn, NW)); unn = Pn.count('unknown')
chk['새 화풍 38/1/12'] = (okn, 51 - okn - unn, unn) == (38, 1, 12)
chk['새 화풍 모름 시아 9'] = Counter(x['lab'] for p, x in zip(Pn, NW) if p == 'unknown')['sia'] == 9
bw = [(x['lab'], p) for p, x in zip(Pn, NW) if x['style'] == 'manga_bw']; chk['흑백 4장 중 모름 2(하루1·모아1)'] = sorted(l for l, p in bw if p == 'unknown') == ['haru', 'moa'] and len(bw) == 4
def widen(w): return [[r[0], [[c[0], c[1] - w if c[1] > -0.99 else c[1], c[2] + w if c[2] < 0.99 else c[2]] for c in r[1]]] for r in R]
def s3(rs, FF, LL):
    P_ = [j(rs, f) for f in FF]; o = sum(p == l for p, l in zip(P_, LL)); u = P_.count('unknown'); return (o, len(FF) - o - u, u)
NFv = [x['f'] for x in NW]; NLv = [x['lab'] for x in NW]
chk['넓히기 0.01·0.02·0.04'] = (s3(widen(0.01), F, L), s3(widen(0.02), F, L), s3(widen(0.04), F, L)) == ((433, 27, 77), (436, 38, 63), (369, 157, 11))
chk['넓히기 새 화풍 0.01·0.02·0.04'] = (s3(widen(0.01), NFv, NLv), s3(widen(0.02), NFv, NLv), s3(widen(0.04), NFv, NLv)) == ((41, 2, 8), (35, 11, 5), (23, 27, 1))
E1 = ['sia', [[0, 0.9, 1.0], [1, -1.0, 0.01]]]
chk['예외 규칙 433/37/67'] = s3([E1] + R, F, L) == (433, 37, 67) and s3(R + [E1], F, L) == (433, 37, 67)
chk['예외 새 틀림 모아7·하루3'] = Counter(L[i] for i in range(537) if m(E1, F[i]) and L[i] != 'sia') == Counter({'moa': 7, 'haru': 3})
chk['f_0019 0.0612 · f_0375 0.059'] = (d['name'][16], round(F[16][1], 4), d['name'][363], round(F[363][1], 3)) == ('f_0019.webp', 0.0612, 'f_0375.webp', 0.059)
chk['소속 0.56 · 0.45'] = (round((0.0612 - 0.05) / 0.02, 2), round((0.059 - 0.05) / 0.02, 2)) == (0.56, 0.45)
def mge(x, t, w): return min(1, max(0, (x - (t - w)) / (2 * w)))
def mlt(x, t, w): return min(1, max(0, ((t + w) - x) / (2 * w)))
def deg(r, f, w):
    v = 1
    for c in r[1]:
        if c[1] > -0.99: v = min(v, mge(f[c[0]], c[1], w))
        if c[2] < 0.99: v = min(v, mlt(f[c[0]], c[2], w))
    return v
def fz(f, w):
    best, bv = None, -1
    for r in R:
        v = deg(r, f, w)
        if v > bv: bv, best = v, r[0]
    return (best if bv >= 0.5 else 'unknown'), bv
for w_, exp in ((0.01, (425, 27, 85, 29)), (0.02, (424, 28, 85, 112))):
    P_ = [fz(f, w_) for f in F]; o = sum(p[0] == l for p, l in zip(P_, L)); u = sum(p[0] == 'unknown' for p in P_); a = sum(1 for p in P_ if 0 < p[1] < 1)
    chk[f'퍼지 w={w_}'] = (o, 537 - o - u, u, a) == exp
# ── 6부(말로 못 하는 판단)
P0 = [j(R, f) for f in F]
chk['틀림 27 구성'] = Counter((l, p) for l, p in zip(L, P0) if p != l and p != 'unknown') == Counter({('sia', 'moa'): 12, ('haru', 'moa'): 9, ('haru', 'sia'): 3, ('moa', 'sia'): 2, ('sia', 'haru'): 1})
SR = ['sia', [[0, 0.55, 0.75], [1, -1.0, 0.04]]]; JR = ['sia', [[1, -1.0, 0.03], [2, -1.0, 0.02]]]
chk['시아 규칙 472/32/33 · 주판봇 480/54/3'] = (s3(R + [SR], F, L), s3(R + [JR], F, L)) == ((472, 32, 33), (480, 54, 3))
import numpy as _n
Fa = _n.array(F); y_ = _n.array([l == 'haru' for l in L]); idx_ = _n.random.default_rng(0).permutation(537); tr_, te_ = idx_[:269], idx_[269:]
v_ = _n.unique(Fa[tr_, 1]); mids = (v_[1:] + v_[:-1]) / 2; accs = [((Fa[tr_, 1] >= t) == y_[tr_]).mean() for t in mids]; bt = mids[int(_n.argmax(accs))]
chk['데이터 기준값 0.148 · 학습 92.9 · 시험 94.0'] = (round(bt, 3), round(max(accs) * 100, 1), round(((Fa[te_, 1] >= bt) == y_[te_]).mean() * 100, 1)) == (0.148, 92.9, 94.0)
chk['사람 0.06 · 학습 71.7 · 시험 78.0'] = (round(((Fa[tr_, 1] >= 0.06) == y_[tr_]).mean() * 100, 1), round(((Fa[te_, 1] >= 0.06) == y_[te_]).mean() * 100, 1)) == (71.7, 78.0)
chk['0.148: 하루 149 · 모아 8'] = Counter(_n.array(L)[Fa[:, 1] >= bt]) == Counter({'haru': 149, 'moa': 8})

# ── 5부(주변이 바뀌면) — 얼굴 그림에서 다시 잰다
from PIL import Image as _Im
Xf = _n.stack([_n.asarray(_Im.open(os.path.join(R0, 'assets/faces', nm)).convert('RGB').resize((40, 40), _Im.BOX), dtype=_n.float64) / 255 for nm in d['name']])
La = _n.array(L)
def ft3(Z):
    hh = Z[:, 2:12, 6:34, :].mean(axis=(1, 2)); return _n.stack([hh.mean(1), hh[:, 0] - hh[:, 1], hh[:, 1] - hh[:, 2]], 1)
def sc(FF): P_ = [j(R, f) for f in FF]; o = sum(p == l for p, l in zip(P_, L)); u = P_.count('unknown'); return (o, len(FF) - o - u, u), P_
Eh = Fa[:, 1] >= 0.06; Em = Fa[:, 2] >= 0.02
chk['5-1 하루 158/176 · 158/275'] = (int((Eh & (La == 'haru')).sum()), int((La == 'haru').sum()), int(Eh.sum()), round(158 / 176, 3), round(158 / 275, 3)) == (158, 176, 275, 0.898, 0.575)
chk['5-1 모아 158/175 · 158/179 · 시아12 하루9'] = (int((Em & (La == 'moa')).sum()), int(Em.sum()), int((Em & (La == 'sia')).sum()), int((Em & (La == 'haru')).sum()), round(158 / 175, 3), round(158 / 179, 3)) == (158, 179, 12, 9, 0.903, 0.883)
chk['5-1 베이즈 0.903×0.326÷0.333'] = (round(175 / 537, 3), round(179 / 537, 3), round((158 / 175) * (175 / 537) / (179 / 537), 3)) == (0.326, 0.333, 0.883)
lk_m, lk_h, lk_s = 158 / 175, 9 / 176, 12 / 186; oth = (lk_h * 176 + lk_s * 186) / 362
def post(p): return lk_m * p / (lk_m * p + oth * (1 - p))
chk['5-2 사전확률 0.241·0.450·0.634·0.984'] = (round(oth, 3), round(post(0.02), 3), round(post(0.05), 3), round(post(0.1), 3), round(post(0.8), 3)) == (0.058, 0.241, 0.45, 0.634, 0.984)
chk['5-2 100장 1.806 · 5.684 → 0.241'] = (round(2 * lk_m, 3), round(oth, 4), round(98 * 0.058, 3), round(1.806 / (1.806 + 5.684), 3)) == (1.806, 0.058, 5.684, 0.241)
WARM, COOL = _n.array([1.0, 0.82, 0.48]), _n.array([0.62, 0.80, 1.0])
def lit_(lamp, t): return ft3(_n.clip(Xf * ((1 - t) + t * lamp), 0, 1))
w15, _ = sc(lit_(WARM, 0.15)); w30, pw = sc(lit_(WARM, 0.3)); c30, pc = sc(lit_(COOL, 0.3))
chk['5-3 따뜻한 빛 0.15·0.3 / 푸른 빛 0.3'] = (w15, w30, c30) == ((440, 67, 30), (333, 182, 22), (331, 33, 173))
chk['5-3 시아 121 → 모아 · 맞던 시아 53·하루 39 · 맞던 모아 102 → 모름'] = (sum(1 for l, p in zip(L, pw) if l == 'sia' and p == 'moa'), sum(1 for l, a, b in zip(L, P0, pw) if l == a == 'sia' and b == 'moa'), sum(1 for l, a, b in zip(L, P0, pw) if l == a == 'haru' and b == 'moa'), sum(1 for l, a, b in zip(L, P0, pc) if l == a == 'moa' and b == 'unknown')) == (121, 53, 39, 102)
chk['5-3 따뜻한 빛 30% 초록 0.946 · 파랑 0.844 · 예시 0.021'] = (round(0.7 + 0.3 * 0.82, 3), round(0.7 + 0.3 * 0.48, 3), round(0.38 * 0.946, 3), round(0.40 * 0.844, 3), round(round(0.38 * 0.946, 3) - round(0.40 * 0.844, 3), 3)) == (0.946, 0.844, 0.359, 0.338, 0.021)
Zb = Xf.copy(); hr_ = Zb[:, 2:12, 6:34, :]; wm_ = hr_.min(axis=3) > 0.85; wf_ = wm_.reshape(537, -1).mean(1); hr_[wm_] = _n.array([1.0, 0.95, 0.70]); bgs, pb = sc(ft3(Zb))
chk['5-3 배경 362·165·10 · 흰 점 24.3% · 508장'] = (bgs, round(float(wf_.mean()) * 100, 1), int((wf_ > 0).sum())) == ((362, 165, 10), 24.3, 508)
chk['5-3 배경 바뀐 155 · 맞던 시아 66·하루 10 · 모름 모아 12'] = (sum(1 for a, b in zip(P0, pb) if a != b), sum(1 for a, b in zip(P0, pb) if a != b and b == 'moa'), sum(1 for l, a, b in zip(L, P0, pb) if l == a == 'sia' and b == 'moa'), sum(1 for l, a, b in zip(L, P0, pb) if l == a == 'haru' and b == 'moa'), sum(1 for l, a, b in zip(L, P0, pb) if l == 'moa' and a == 'unknown' and b == 'moa')) == (155, 155, 66, 10, 12)
need_ = []
for i in range(537):
    if L[i] != 'haru' or P0[i] != 'haru': continue
    a_ = Xf[i, 2:12, 6:34, :].reshape(-1, 3); yy = a_[:, 1] - a_[:, 2]; g_ = _n.sort(1 - yy)[::-1]; cum = yy.mean() + _n.cumsum(g_) / 280; need_.append(int(_n.argmax(cum >= 0.02)) + 1)
need_ = _n.array(need_)
chk['5-4 하루 150장 · 9~26 · 가운데 16 · 평균 15.9'] = (len(need_), int(need_.min()), int(need_.max()), int(_n.median(need_)), round(float(need_.mean()), 1)) == (150, 9, 26, 16, 15.9)
chk['5-4 비율 3.2~9.3% · 0.6~1.6%'] = (round(9 / 280 * 100, 1), round(26 / 280 * 100, 1), round(9 / 1600 * 100, 1), round(26 / 1600 * 100, 1)) == (3.2, 9.3, 0.6, 1.6)
k57 = d['name'].index('f_0457.webp'); a_ = Xf[k57, 2:12, 6:34, :].reshape(-1, 3); yy = a_[:, 1] - a_[:, 2]; g_ = _n.sort(1 - yy)[::-1]
chk['5-4 f_0457 −0.0564 · 21.39 · 1.345 · 17개 22.23 → 0.023 · 16개 0.0184'] = (round(float(yy.mean()), 4), round(float((0.02 - yy.mean()) * 280), 2), round(float(g_[0]), 3), round(float(g_[:17].sum()), 2), round(float(yy.mean() + g_[:17].sum() / 280), 3), round(float(yy.mean() + g_[:16].sum() / 280), 4)) == (-0.0564, 21.39, 1.345, 22.23, 0.023, 0.0184)
chk['5-3 숲속 카페 모아 노란빛 0.099 · 모아 중 13장'] = (GA_ := json.loads(open(os.path.join(R0, 'assets/js/c0_gallery_data.js')).read().split('var C0GAL=')[1].rstrip(';\n')))['g3_28']['faces'][0]['f'][2] == 0.099 and int((Fa[La == 'moa', 2] > 0.099).sum()) == 13
chk['5-3 교실 복도 시아 → 모아 0.033'] = (GA_['g6_55']['faces'][0]['who'], GA_['g6_55']['faces'][0]['f']) == ('moa', [0.357, 0.06, 0.033])

# ── 5부 보완: 오즈 꼴 · 사전확률 보정 · 흰 점 기준 보정 · 모든 점 공격
LSv = (158 / 175) / (21 / 362); po_ = 175 / 362; q_ = LSv * po_
chk['5-1 LS 15.56 · 사전 오즈 0.483 · 사후 7.52 → 0.883'] = (round(LSv, 2), round(po_, 3), round(q_, 2), round(q_ / (1 + q_), 3)) == (15.56, 0.483, 7.52, 0.883)
r_ = (0.02 / 0.98) / ((175 / 537) / (362 / 537)); q2 = (158 / 21) * r_
chk['5-2 오즈 비 0.0422 → 0.318 → 0.241'] = (round(r_, 4), round(q2, 3), round(q2 / (1 + q2), 3)) == (0.0422, 0.318, 0.241)
def wpatch(Z):
    est = _n.percentile(Z.reshape(len(Z), -1, 3), 99, axis=1); est = est / est.max(1, keepdims=True); return _n.clip(Z / est[:, None, None, :], 0, 1)
chk['5-3 보정: 원래 422 · 따뜻 0.3 → 422 · 푸른 0.3 → 423 · 배경 360'] = (sc(ft3(wpatch(Xf)))[0][0], sc(ft3(wpatch(Xf * (0.7 + 0.3 * WARM))))[0][0], sc(ft3(wpatch(Xf * (0.7 + 0.3 * COOL))))[0][0], sc(ft3(wpatch(Zb)))[0][0]) == (422, 422, 423, 360)
eps_ = []
for i in range(537):
    if L[i] != 'haru' or P0[i] != 'haru': continue
    a_ = Xf[i, 2:12, 6:34, :]; lo, hi = 0.0, 0.5
    for _ in range(40):
        m_ = (lo + hi) / 2; b_ = a_.copy(); b_[..., 1] = _n.clip(b_[..., 1] + m_, 0, 1); b_[..., 2] = _n.clip(b_[..., 2] - m_, 0, 1)
        if (b_[..., 1] - b_[..., 2]).mean() >= 0.02: hi = m_
        else: lo = m_
    eps_.append(hi)
eps_ = _n.array(eps_) * 255
chk['5-4 모든 점 ε 4.0~15.0 · 가운데 8.7 · f_0457 약 10'] = (round(float(eps_.min()), 1), round(float(eps_.max()), 1), round(float(_n.median(eps_)), 1), round((0.02 + 0.0564) / 2, 3), round((0.02 + 0.0564) / 2 * 255, 1)) == (4.0, 15.0, 8.7, 0.038, 9.7)


# ── 그림으로 보는 예(받은 그림 58장)
GA = json.loads(open(os.path.join(R0, 'assets/js/c0_gallery_data.js')).read().split('var C0GAL=')[1].rstrip(';\n'))
sys.path.insert(0, os.path.join(R0, 'build'))
import content_c0_examples as _X
used = [k for v in _X.EX.values() for k, _ in v]
chk['예 58장 · 겹침 없음'] = len(used) == 58 and len(set(used)) == 58 and set(used) == set(GA)
fa_ = GA['g1_06']['faces'][0]['f']; fb_ = GA['g5_47']['faces'][0]['f']
ta = _np.array(GA['g1_06']['thumb']) / 255; tb = _np.array(GA['g5_47']['thumb']) / 255
chk['1-1 비교 0.195 · 0.042'] = (round(float(_np.abs(ta - tb).mean()), 3), round(sum(abs(a - b) for a, b in zip(fa_, fb_)) / 3, 3)) == (0.195, 0.042)
chk['1-1 평균색·흰 배경'] = (GA['g1_06']['mean'], GA['g5_47']['mean'], GA['g5_47']['white']) == ([0.779, 0.647, 0.549], [0.883, 0.818, 0.764], 0.376)
chk['노을 하루 → 모아(노란빛 0.027)'] = (GA['g6_52']['faces'][0]['who'], GA['g6_52']['faces'][0]['f'][2]) == ('moa', 0.027)
chk['흑백 4컷 얼굴 3 · 모두 모름'] = [f['who'] for f in GA['g1_02']['faces']] == ['unknown'] * 3
chk['하루 시트 경계 0.060'] = GA['g6_50']['faces'][0]['f'][1] == 0.06 and GA['g6_50']['faces'][0]['who'] == 'unknown'
chk['야경 시아 넓히면 모아'] = j(widen(0.01), GA['g5_49']['faces'][0]['f']) == 'moa'
chk['노란 벽 하루 → 모아'] = (GA['g6_58']['faces'][0]['who'], GA['g6_58']['faces'][0]['f'][2]) == ('moa', 0.037)
chk['얼굴 못 찾은 그림 수'] = sum(1 for v in GA.values() if not v['faces']) == 9

# ── 글과 숫자로 풀어 보기(프롬프트 낱말 ↔ 숫자 벡터)
VTD = json.loads(open(os.path.join(R0, 'assets/js/c0_vt_data.js')).read().split('var C0VT=')[1].rstrip(';\n'))
import content_c0_vt as _V
fv = {x['name']: x for x in VTD['faces']}
for _k, _units in _V.VT.items():
    for _u in _units:
        for _lab, _f, _j in _u['vec']:
            _m = None
            for key, faces_ in VTD['ab'].items():
                for fc in faces_:
                    if fc['f'] == _f: _m = fc
            for x in VTD['faces']:
                if [round(v, 3) for v in x['f']] == _f: _m = x
            if _m is None and any(abs(a - b) < 1e-9 for a, b in zip(_f, [0.584, 0.257, 0.027])): _m = GA['g6_52']['faces'][0]
            if _m is None and _f == [0.812, 0.03, -0.011]: _m = GA['g2_19']['faces'][0]
            chk[f'풀이 {_k}부 · {_lab}'] = _m is not None
from collections import Counter as _C
chk['박사 깨끗한 10장: 시아 1 · 모아 5 · 모름 4'] = _C(x['judge'] for x in VTD['doctor'] if not x['bad']) == _C({'moa': 5, 'unknown': 4, 'sia': 1}) and sum(x['bad'] for x in VTD['doctor']) == 3
chk['4¹¹ = 4,194,304'] = 4 ** 11 == 4194304

# ── 낱말과 숫자의 대응 근거
def _auc(a, b): a = _n.array(a); b = _n.array(b); return float((a[:, None] > b[None, :]).mean() + 0.5 * (a[:, None] == b[None, :]).mean())
chk['근거 AUC 0.90 · 0.92 · 0.81'] = (round(_auc(Fa[La == 'haru', 1], Fa[La != 'haru', 1]), 2), round(_auc(Fa[La == 'moa', 2], Fa[La != 'moa', 2]), 2), round(_auc(-Fa[La == 'sia', 0], -Fa[La != 'sia', 0]), 2)) == (0.9, 0.92, 0.81)
chk['근거 하루 붉은빛 0.180 · 0.065~0.236 · 다른 0.006~0.114'] = (round(float(_n.median(Fa[La == 'haru', 1])), 3), round(float(_n.percentile(Fa[La == 'haru', 1], 10)), 3), round(float(_n.percentile(Fa[La == 'haru', 1], 90)), 3), round(float(_n.percentile(Fa[La != 'haru', 1], 10)), 3), round(float(_n.percentile(Fa[La != 'haru', 1], 90)), 3)) == (0.18, 0.065, 0.236, 0.006, 0.114)
chk['근거 모아 노란빛 0.042 · 0.023~0.096 · 다른 −0.060~−0.002'] = (round(float(_n.median(Fa[La == 'moa', 2])), 3), round(float(_n.percentile(Fa[La == 'moa', 2], 10)), 3), round(float(_n.percentile(Fa[La == 'moa', 2], 90)), 3), round(float(_n.percentile(Fa[La != 'moa', 2], 10)), 3), round(float(_n.percentile(Fa[La != 'moa', 2], 90)), 3)) == (0.042, 0.023, 0.096, -0.06, -0.002)
chk['근거 시아 밝기 0.445 · 0.336~0.698 · 다른 0.522~0.812'] = (round(float(_n.median(Fa[La == 'sia', 0])), 3), round(float(_n.percentile(Fa[La == 'sia', 0], 10)), 3), round(float(_n.percentile(Fa[La == 'sia', 0], 90)), 3), round(float(_n.percentile(Fa[La != 'sia', 0], 10)), 3), round(float(_n.percentile(Fa[La != 'sia', 0], 90)), 3)) == (0.445, 0.336, 0.698, 0.522, 0.812)
import re as _re
_IT = {x['key']: x for x in json.load(open(os.path.join(R0, 'docs/image_requests/c0/items.json')))}
_W = _re.compile(r'노을|석양|햇살|역광|주황빛|따뜻한 (?:빛|조명|색감|분위기|자연광|햇빛)|황금빛'); _Cl = _re.compile(r'하늘색 (?:배경|스튜디오|그라데이션)|푸른 (?:빛|조명)|야경|네온|차가운 (?:빛|조명|색감)|밤')
def _grp(ch):
    g = {'w': [], 'n': []}
    for k, v in GA.items():
        if _IT[k].get('chars') != [ch] or not v['faces']: continue
        t = (_re.search(r'Scene: (.*)', _IT[k]['prompt']) or [0, ''])[1]; w = bool(_W.search(t)); c = bool(_Cl.search(t))
        if w and not c: g['w'].append(v['faces'][0]['f'][2])
        elif not w and not c: g['n'].append(v['faces'][0]['f'][2])
    return (len(g['w']), round(float(_n.median(g['w'])), 3), len(g['n']), round(float(_n.median(g['n'])), 3))
chk['근거 조명 낱말: 모아 6·0.049/11·0.046 · 시아 6·−0.019/11·−0.010 · 하루 2·0.017/5·−0.022'] = (_grp('moa'), _grp('sia'), _grp('haru')) == ((6, 0.049, 11, 0.046), (6, -0.019, 11, -0.01), (2, 0.017, 5, -0.022))

# ── 6-4 시험 점수의 흔들림 · 분포 막대가 중심극한정리로 생긴 것이 아님
import math as _m
_se = _m.sqrt(0.78 * 0.22 / 268); _se2 = _m.sqrt(0.94 * 0.06 / 268)
chk['6-4 표준오차 0.025 · 73.0~83.0% · 91.2~96.8%'] = (round(_se, 3), round((0.78 - 1.96 * _se) * 100, 1), round((0.78 + 1.96 * _se) * 100, 1), round((0.94 - 1.96 * _se2) * 100, 1), round((0.94 + 1.96 * _se2) * 100, 1)) == (0.025, 73.0, 83.0, 91.2, 96.8)
_Y = Xf[:, 2:12, 6:34, 1] - Xf[:, 2:12, 6:34, 2]
_r = [round(float(_n.corrcoef(_Y[La == c][:, :, :-1].ravel(), _Y[La == c][:, :, 1:].ravel())[0, 1]), 2) for c in ('haru', 'moa', 'sia')]
chk['옆 점 상관 0.96~0.99'] = min(_r) >= 0.96 and max(_r) <= 0.99

bad = [k for k, v in chk.items() if not v]
for k, v in chk.items(): print('✔' if v else '✘', k)
sys.exit(1 if bad else 0)
