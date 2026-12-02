# -*- coding: utf-8 -*-
"""분류편 0 · 5부 '주변이 바뀌면 규칙이 무너진다' 실험 자료 — 얼굴 537장으로 실제로 계산한다
1) 조건부 확률: 규칙 조건 E가 맞았을 때 그 인물일 확률 P(인물 | E) — 베이즈 정리로 다시 계산
2) 사진 묶음의 구성(사전확률)을 바꾸면 같은 규칙의 P(모아 | 노란기 ≥ 0.02)가 어떻게 바뀌나
3) 조명을 바꾸면(같은 얼굴에 따뜻한 빛·푸른 빛을 섞으면) 맞힘·틀림·모름이 어떻게 바뀌나 — 학습 때와 다른 분포
4) 배경 바꾸기: 머리 자리에 섞인 흰 배경 점만 연노랑으로 칠하면 판정이 어떻게 바뀌나
5) 적대적 공격: 하루 얼굴의 머리 자리(280점)에 노란 점 몇 개를 찍어야 '모아'로 뒤집히나(가장 효과 큰 점부터)
결과: assets/js/c0_shift_data.js (C0SH)"""
import json, os
import numpy as np
from PIL import Image
R0 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(R0, 'assets/js/rule_data.js')).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
N = D['name']; L = np.array(D['lab']); RULES = D['rules']; CH = ['moa', 'haru', 'sia']
X = np.stack([np.asarray(Image.open(os.path.join(R0, 'assets/faces', n)).convert('RGB').resize((40, 40), Image.BOX), dtype=np.float64) / 255 for n in N])

def feats(Z):
    h = Z[:, 2:12, 6:34, :].mean(axis=(1, 2)); r, g, b = h[:, 0], h[:, 1], h[:, 2]
    return np.stack([(r + g + b) / 3, r - g, g - b], 1)
def judge(F):
    out = np.array(['unknown'] * len(F), dtype=object)
    for i, f in enumerate(F):
        for who, cs in RULES:
            if all(lo <= f[k] < hi for k, lo, hi in cs): out[i] = who; break
    return out
def score(P):
    return dict(ok=int((P == L).sum()), bad=int(((P != L) & (P != 'unknown')).sum()), unk=int((P == 'unknown').sum()))

F0 = feats(X); P0 = judge(F0); base = score(P0)
assert np.allclose(F0, np.array(D['f']), atol=6e-5), '1부 숫자와 다름'

# 1) 조건부 확률 — 규칙 조건 하나씩 따로(순서 없이)
cond = {}
E = {'moa': F0[:, 2] >= 0.02, 'haru': F0[:, 1] >= 0.06, 'sia': (F0[:, 0] < 0.55) & (F0[:, 1] < 0.04)}
for who in CH:
    e = E[who]; row = {c: [int((e & (L == c)).sum()), int((L == c).sum())] for c in CH}
    cond[who] = dict(hit=row, n_e=int(e.sum()), post=round(float((e & (L == who)).sum() / e.sum()), 3))
# 2) 사전확률(묶음 구성)만 바꾸기 — 모아 비율 pi, 나머지는 하루·시아 원래 비율대로
lik = {c: cond['moa']['hit'][c][0] / cond['moa']['hit'][c][1] for c in CH}
def post_moa(pi):
    rest = 1 - pi; ph = rest * 176 / 362; ps = rest * 186 / 362
    num = lik['moa'] * pi; return num / (num + lik['haru'] * ph + lik['sia'] * ps)
pis = [0.02, 0.05, 0.1, 0.2, round(175 / 537, 3), 0.5, 0.8]
prior = dict(lik={c: round(v, 4) for c, v in lik.items()}, rows=[[p, round(post_moa(p), 3)] for p in pis],
             curve=[round(post_moa(p / 100), 4) for p in range(1, 100)])
# 묶음 안 실제 장수로 확인: 모아 10%(20장) + 하루 90장 + 시아 90장일 때 기대되는 '모아' 판정
# 3) 조명 섞기 — x' = x × ((1 − t) + t × 빛)
LAMP = {'warm': np.array([1.0, 0.82, 0.48]), 'cool': np.array([0.62, 0.80, 1.0])}
ts = [round(0.05 * k, 2) for k in range(13)]
light = {}
for nm, lamp in LAMP.items():
    rows = []
    for t in ts:
        Z = np.clip(X * ((1 - t) + t * lamp), 0, 1); P = judge(feats(Z)); sc = score(P)
        by = {c: {w: int(((L == c) & (P == w)).sum()) for w in CH + ['unknown']} for c in CH}
        rows.append(dict(t=t, **sc, by=by))
    light[nm] = rows
# 4) 배경 바꾸기 — 머리 자리의 흰 점(세 색 모두 0.85 이상)만 연노랑(1, 0.95, 0.70)으로
Z = X.copy(); hr = Z[:, 2:12, 6:34, :]; wm = hr.min(axis=3) > 0.85
wfrac = wm.reshape(len(X), -1).mean(1)
hr[wm] = np.array([1.0, 0.95, 0.70]); Fb = feats(Z); Pb = judge(Fb); bg = score(Pb)
flip = (Pb != P0); bg.update(white_mean=round(float(wfrac.mean()), 3), has_white=int((wfrac > 0).sum()), flipped=int(flip.sum()),
                             to_moa=int(((P0 != 'moa') & (Pb == 'moa')).sum()),
                             flip_by={c: int((flip & (L == c)).sum()) for c in CH})
# 5) 적대적 공격 — 맞게 판정된 하루 얼굴에 노란 점(1, 1, 0)을 효과 큰 점부터 찍어 '모아'가 될 때까지
YEL = np.array([1.0, 1.0, 0.0]); need = []
ok_h = np.where((L == 'haru') & (P0 == 'haru'))[0]
for i in ok_h:
    a = X[i, 2:12, 6:34, :].reshape(-1, 3); gain = 1.0 - (a[:, 1] - a[:, 2]); y0 = (a[:, 1] - a[:, 2]).mean()
    o = np.argsort(-gain); cum = y0 + np.cumsum(gain[o]) / 280; k = int(np.argmax(cum >= 0.02)) + 1 if y0 < 0.02 else 0
    need.append(k)
need = np.array(need)
# 확인: 실제로 그 수만큼 칠하면 모아로 바뀌는가
chk_ok = 0
for i, k in zip(ok_h, need):
    Zi = X[i].copy(); a = Zi[2:12, 6:34, :].reshape(-1, 3); gain = 1.0 - (a[:, 1] - a[:, 2]); o = np.argsort(-gain)[:k]
    a[o] = YEL; Zi[2:12, 6:34, :] = a.reshape(10, 28, 3); chk_ok += judge(feats(Zi[None]))[0] == 'moa'
hist = [int((need == k).sum()) for k in range(int(need.max()) + 1)]
# 패널용 하루 얼굴 4장(붉은기가 가장 또렷한 것·보통·기준 가까운 것) 40×40 픽셀
order = ok_h[np.argsort(F0[ok_h, 1])]
pick = [int(order[-1]), int(order[len(order) // 2]), int(order[2]), int(order[len(order) // 4])]
faces = [dict(i=i, name=N[i], f=[round(float(v), 4) for v in F0[i]], need=int(need[list(ok_h).index(i)]),
              px=[int(v) for v in np.round(X[i] * 255).astype(np.uint8).reshape(-1)]) for i in pick]
adv = dict(n=int(len(ok_h)), med=int(np.median(need)), mn=int(need.min()), mx=int(need.max()), mean=round(float(need.mean()), 1),
           le3=int((need <= 3).sum()), le5=int((need <= 5).sum()), verified=int(chk_ok), hist=hist, faces=faces)

# 6) 흰 점 기준 보정(white patch, Land의 레티넥스 계열): 얼굴 그림 전체의 채널별 99번째 백분위를 빛으로 어림해 나눈다
def wpatch(Z):
    est = np.percentile(Z.reshape(len(Z), -1, 3), 99, axis=1); est = est / est.max(1, keepdims=True)
    return np.clip(Z / est[:, None, None, :], 0, 1)
P99 = np.percentile(X.reshape(len(X), -1, 3), 99, axis=1)
wp = {}
for nm, lamp in LAMP.items():
    wp[nm] = [score(judge(feats(wpatch(np.clip(X * ((1 - t) + t * lamp), 0, 1))))) for t in ts]
wp['orig'] = score(judge(feats(wpatch(X)))); Fbw = feats(wpatch(Z)); wp['bg'] = score(judge(Fbw))
# 7) 모든 점을 조금씩(L∞): 머리 자리 280점의 초록 +ε, 파랑 −ε (0~1로 자름) — 맞게 판정된 하루 150장마다 뒤집히는 가장 작은 ε
epsl = []
for i in ok_h:
    a = X[i, 2:12, 6:34, :]; lo, hi = 0.0, 0.5
    for _ in range(40):
        m = (lo + hi) / 2; b = a.copy(); b[..., 1] = np.clip(b[..., 1] + m, 0, 1); b[..., 2] = np.clip(b[..., 2] - m, 0, 1)
        if (b[..., 1] - b[..., 2]).mean() >= 0.02: hi = m
        else: lo = m
    epsl.append(hi)
epsl = np.array(epsl)
adv['linf'] = dict(mn=round(float(epsl.min()) * 255, 1), med=round(float(np.median(epsl)) * 255, 1), mx=round(float(epsl.max()) * 255, 1),
                   faces=[float(np.ceil(float(epsl[list(ok_h).index(f['i'])]) * 2550) / 10) for f in faces])
HM = X[:, 2:12, 6:34, :].mean(axis=(1, 2))
out = dict(p99=[[round(float(v), 5) for v in r] for r in P99], fbgw=[[round(float(v), 4) for v in r] for r in Fbw], wp=wp, rgb=[[round(float(v), 5) for v in r] for r in HM], fbg=[[round(float(v), 4) for v in r] for r in Fb], base=base, cond=cond, prior=prior, light=light, ts=ts, lamp={k: [float(x) for x in v] for k, v in LAMP.items()}, bg=bg, adv=adv)
open(os.path.join(R0, 'assets/js/c0_shift_data.js'), 'w').write('/* build/make_c0_shift.py로 생성 */\nvar C0SH=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
pr = {k: v for k, v in out.items() if k not in ('light', 'adv', 'prior', 'rgb', 'fbg')}
print(json.dumps(pr, ensure_ascii=False))
print('prior', prior['rows'], prior['lik'])
for nm in light:
    print(nm, [(r['t'], r['ok'], r['bad'], r['unk']) for r in light[nm]])
print('warm t=.3 by', light['warm'][6]['by']); print('cool t=.3 by', light['cool'][6]['by'])
print('wp', wp['orig'], wp['bg'], [(nm, wp[nm][6]) for nm in LAMP]); print('adv', {k: v for k, v in adv.items() if k != 'faces'}, [(f['name'], f['f'], f['need']) for f in faces])
# 풀이용 교차표(원래 판정 → 바뀐 판정)
def cross(P):
    from collections import Counter
    return Counter((L[i], P0[i], P[i]) for i in range(len(L)) if P[i] != P0[i])
for nm, lamp in LAMP.items():
    Z = np.clip(X * (0.7 + 0.3 * lamp), 0, 1); print(nm, '0.3 cross', sorted(cross(judge(feats(Z))).items(), key=lambda x: -x[1]))
print('bg cross', sorted(cross(Pb).items(), key=lambda x: -x[1]))
i = faces[1]['i']; a = X[i, 2:12, 6:34, :].reshape(-1, 3); yy = a[:, 1] - a[:, 2]; gain = 1 - yy; o = np.argsort(-gain)
k = faces[1]['need']; print('example', N[i], 'y0', round(float(yy.mean()), 4), 'need', round((0.02 - yy.mean()) * 280, 2), 'gain top k sum', round(float(gain[o[:k]].sum()), 2), 'top1', round(float(gain[o[0]]), 3), 'kth', round(float(gain[o[k-1]]), 3), 'after', round(float(yy.mean() + gain[o[:k]].sum() / 280), 4), 'after k-1', round(float(yy.mean() + gain[o[:k-1]].sum() / 280), 4))
