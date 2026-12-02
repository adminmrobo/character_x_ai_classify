# -*- coding: utf-8 -*-
"""분류편 0 · 3부 '픽셀 하나 규칙' 실험 자료 (4-1 '픽셀은 변수?'를 캐릭터 얼굴로 재현)
- 과제: 하루인가 아닌가(537장). 학습 269장 / 시험 268장(시드 0으로 나눔)
- 후보 변수: 40×40×3 = 4,800개 숫자 하나하나. 변수마다 기준값 하나를 학습 그림에서 찾는다(결정 그루터기)
- 비교: 머리 자리 평균의 붉은빛 ≥ 0.06 (1부 하루 규칙)
- 시험 그림을 좌우·상하로 몇 점 옮겼을 때 맞힌 비율을 잰다
결과는 assets/js/c0_pixel_data.js (C0PX)로 쓴다."""
import json, os
import numpy as np
from PIL import Image
R0 = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(R0, 'assets/js/rule_data.js')).read(); d = json.loads(s[s.index('{'):s.rindex('}') + 1])
N = d['name']; L = np.array(d['lab'])
X = np.stack([np.asarray(Image.open(os.path.join(R0, 'assets/faces', n)).convert('RGB').resize((40, 40)), dtype=np.float32) / 255 for n in N])
y = (L == 'haru').astype(int)
idx = np.random.default_rng(0).permutation(len(N)); tr, te = idx[:269], idx[269:]
V = X.reshape(len(N), -1)

def best_per_var(V, y):
    n = len(y); P = y.sum(); out = np.zeros((V.shape[1], 4))
    for j in range(V.shape[1]):
        v = V[:, j]; o = np.argsort(v, kind='stable'); vs = v[o]; c1 = np.cumsum(y[o]); best = (0, 0, 0)
        for k in range(1, n):
            if vs[k] == vs[k - 1]: continue
            a = (k - c1[k - 1]) + (P - c1[k - 1]); t = (vs[k] + vs[k - 1]) / 2
            if a > best[0]: best = (a, t, 1)
            if n - a > best[0]: best = (n - a, t, -1)
        out[j] = [best[0] / n, best[1], best[2], j]
    return out

B = best_per_var(V[tr], y[tr]); j = int(B[:, 0].argmax()); t = float(B[j, 1]); dr = int(B[j, 2])
def pix(Z): return ((Z.reshape(len(Z), -1)[:, j] >= t) == (dr == 1)).astype(int)
def reg(Z): h = Z[:, 2:12, 6:34, :].mean(axis=(1, 2)); return ((h[:, 0] - h[:, 1]) >= 0.06).astype(int)
def acc(p, ii): return round(float((p[ii] == y[ii]).mean()) * 100, 1)
shifts = list(range(-4, 5))
res = {'pix': {'train': acc(pix(X), tr), 'test': acc(pix(X), te), 'dx': [], 'dy': []}, 'reg': {'train': acc(reg(X), tr), 'test': acc(reg(X), te), 'dx': [], 'dy': []}}
for dd in shifts:
    Zx = np.roll(X, dd, axis=2); Zy = np.roll(X, dd, axis=1)
    for k, f in (('pix', pix), ('reg', reg)):
        res[k]['dx'].append(acc(f(Zx), te)); res[k]['dy'].append(acc(f(Zy), te))
heat = B[:, 0].reshape(40, 40, 3).max(axis=2)
r, c = divmod(j // 3, 40)
out = dict(pixel=[c, r], ch=j % 3, chname=['빨강', '초록', '파랑'][j % 3], t=round(t, 3), dir=dr, base=round(float(1 - y[te].mean()) * 100, 1),
           ntr=len(tr), nte=len(te), res=res, shifts=shifts, heat=[round(float(v), 3) for v in heat.ravel()],
           heat_top=sorted([[round(float(heat.ravel()[k]), 3), int(k % 40), int(k // 40)] for k in range(1600)], reverse=True)[:5], test_idx=[int(i) for i in te[:24]])
open(os.path.join(R0, 'assets/js/c0_pixel_data.js'), 'w').write('/* build/make_c0_pixel.py로 생성 */\nvar C0PX=' + json.dumps(out, ensure_ascii=False) + ';\n')
print(json.dumps({k: v for k, v in out.items() if k not in ('heat', 'test_idx')}, ensure_ascii=False))
