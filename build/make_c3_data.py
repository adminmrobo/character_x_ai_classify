"""분류편 3 자료: python3 build/make_c3_data.py → assets/js/c3_data.js
분류 2와 같은 특징(주성분 16축)과 나누기를 쓴다.
- 능동학습: 처음 14장(인물마다 2장)만 이름표가 있고, 나머지 훈련 그림은 '물어볼 후보'. 한 번 물을 때마다 이름표 하나가 열린다.
  전략: 무작위 · 헷갈리는 것부터(1등과 2등 확률 차이가 가장 작은 그림) · ε-탐욕(무리 고르기). 학습기는 로지스틱 회귀. 씨앗 20개 평균.
- 슬롯머신 팔 세 개: 그림 종류(표정·설정 시트·동작). 보상 = 처음 판별기가 틀리는 그림을 뽑음(배울 거리). 팔마다 실제 비율.
- 검수 세계: 연구실 그림 + 참고 그림 섞음, 실패 = 참고 그림. 검출기 점수로 '실패 의심 · 애매 · 깨끗' 세 줄로 나눈 실제 비율."""
import os, json
import numpy as np
from sklearn.linear_model import LogisticRegression
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, "assets", "js", "c2_data.js")).read(); C2 = json.loads(s[s.index("{"):s.rindex("}") + 1])
Z = np.array(C2["z"]); y = np.array(C2["y"]); te = np.array(C2["te"], bool); tr = np.where(~te)[0]; kind = np.array(C2["kind"])
def fit(idx):
    m = LogisticRegression(max_iter=600, C=1.0); m.fit(Z[idx], y[idx]); return m
def run(strategy, seed, budget=120, eps=0.1):
    r = np.random.default_rng(seed); lab = []
    for c in range(7):
        lab += list(r.choice(tr[y[tr] == c], 2, replace=False))
    pool = [i for i in tr if i not in lab]; curve = []
    m = fit(lab); curve.append(m.score(Z[te], y[te]))
    for q in range(budget):
        if strategy == "random" or (strategy == "eps" and r.random() < eps):
            pick = pool[int(r.integers(len(pool)))]
        else:
            P = m.predict_proba(Z[pool]); P.sort(1); marg = P[:, -1] - P[:, -2]; pick = pool[int(np.argmin(marg))]
        lab.append(pick); pool.remove(pick)
        if (q + 1) % 5 == 0:
            m = fit(lab); curve.append(m.score(Z[te], y[te]))
    return curve
curves = {}
for st in ("random", "uncertain", "eps"):
    cs = np.array([run(st, sd) for sd in range(20)]); curves[st] = [round(float(v), 4) for v in cs.mean(0)]
full = fit(tr).score(Z[te], y[te])
def need(c, target):
    for k, v in enumerate(c):
        if v >= target: return k * 5
    return None
target = round(0.95 * full, 3)
print("full", full, "target", target, {k: need(v, target) for k, v in curves.items()})
print({k: (v[4], v[10], v[24]) for k, v in curves.items()})
# 슬롯머신: 처음 14장으로 배운 판별기가 틀리는 비율(종류별)
r = np.random.default_rng(0); lab0 = []
for c in range(7): lab0 += list(r.choice(tr[y[tr] == c], 2, replace=False))
m0 = fit(lab0); wrong = m0.predict(Z) != y
arms = {k: round(float(wrong[(kind == k)].mean()), 3) for k in ("expression", "sheet", "motion")}
print("arms", arms)
# 검수 세계: 검출기 점수 줄
w = np.array(C2["det"]["w"]); b = C2["det"]["b"]; sig = lambda x: 1 / (1 + np.exp(-x))
sl = sig(Z @ w + b); sr = sig(np.array(C2["refs"]["z"]) @ w + b)
rows = {}
for nm, lo, hi in (("suspect", 0.7, 1.01), ("unsure", 0.3, 0.7), ("clean", -0.01, 0.3)):
    nl = int(((sl >= lo) & (sl < hi)).sum()); nr = int(((sr >= lo) & (sr < hi)).sum()); rows[nm] = dict(lab=nl, refs=nr, rate=round(nr / max(1, nl + nr), 3))
print("rows", rows)
D = dict(curves=curves, step=5, full=round(float(full), 4), target=target, need={k: need(v, target) for k, v in curves.items()}, arms=arms, rows=rows)
open(os.path.join(ROOT, "assets", "js", "c3_data.js"), "w").write("/* 분류편 3 자료 — build/make_c3_data.py로 생성(씨앗 20개 평균) */\nvar C3=" + json.dumps(D, ensure_ascii=False) + ";\n")
