"""분류편 3 실습 노트북 7개: python3 build/make_notebooks3.py"""
import os, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def nb(cells):
    return {"cells": [dict({"id": f"c{n:02d}", "cell_type": "markdown" if k == "md" else "code", "metadata": {}, "source": s.strip("\n").splitlines(True)}, **({} if k == "md" else {"execution_count": None, "outputs": []})) for n, (k, s) in enumerate(cells)],
            "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}, "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 5}
SETUP = ("code", '''
# 0. 준비 — 분류 2와 같은 특징(주성분 16축)과 나누기
import os, sys, subprocess, json
if not os.path.exists("character_x_ai_classify"): subprocess.run(["git", "clone", "-q", "--depth", "1", "https://github.com/adminmrobo/character_x_ai_classify.git"], check=True)
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "koreanize-matplotlib"], capture_output=True)
import numpy as np, matplotlib.pyplot as plt, koreanize_matplotlib
from sklearn.linear_model import LogisticRegression
s = open("character_x_ai_classify/assets/js/c2_data.js").read(); C2 = json.loads(s[s.index("{"):s.rindex("}") + 1])
Z = np.array(C2["z"]); y = np.array(C2["y"]); te = np.array(C2["te"], bool); tr = np.where(~te)[0]; kind = np.array(C2["kind"])
fit = lambda idx: LogisticRegression(max_iter=600).fit(Z[idx], y[idx])
print("훈련", len(tr), "· 시험", te.sum())
''')
AL = '''
def run(strategy, seed, budget=60, eps=0.1):
    r = np.random.default_rng(seed); lab = []
    for c in range(7): lab += list(r.choice(tr[y[tr] == c], 2, replace=False))
    pool = [i for i in tr if i not in lab]; m = fit(lab); curve = [m.score(Z[te], y[te])]
    for q in range(budget):
        if strategy == "random" or (strategy == "eps" and r.random() < eps): pick = pool[int(r.integers(len(pool)))]
        else:
            P = m.predict_proba(Z[pool]); P.sort(1); pick = pool[int(np.argmin(P[:, -1] - P[:, -2]))]
        lab.append(pick); pool.remove(pick)
        if (q + 1) % 5 == 0: m = fit(lab); curve.append(m.score(Z[te], y[te]))
    return curve
'''
P = {
 1: ("상태·행동·보상", [("code", AL + '''
c = run("random", 0, 30); print("무작위로 물을 때 5번마다 시험 정확도:", np.round(c, 3)); print("보상(나아진 정도):", np.round(np.diff(c), 3))
''')]),
 2: ("슬롯머신", [("code", '''
s3 = open("character_x_ai_classify/assets/js/c3_data.js").read(); C3 = json.loads(s3[s3.index("{"):s3.rindex("}") + 1]); p = [C3["arms"][k] for k in ("expression", "sheet", "motion")]
def bandit(eps, T, seed):
    r = np.random.default_rng(seed); cnt = np.zeros(3); sm = np.zeros(3); hit = 0
    for t in range(T):
        a = int(r.integers(3)) if (r.random() < eps or cnt.sum() == 0) else int(np.argmax(np.where(cnt > 0, sm / np.maximum(cnt, 1), 0)))
        rw = r.random() < p[a]; cnt[a] += 1; sm[a] += rw; hit += a == 1
    return hit / T
for e in (0, 0.05, 0.1, 0.2, 0.3, 0.5): print("ε", e, "최선 레버 비율", round(np.mean([bandit(e, 300, s) for s in range(20)]), 3))
''')]),
 3: ("헷갈리는 것부터", [("code", AL + '''
cs = {st: np.mean([run(st, s, 60) for s in range(10)], 0) for st in ("random", "uncertain")}
for st, c in cs.items(): plt.plot(np.arange(len(c)) * 5, c, label=st)
plt.xlabel("물은 수"); plt.ylabel("시험 정확도"); plt.legend(); plt.show()
''')]),
 4: ("할인율", [("code", 'for g in (0.9, 0.5): print(f"10 × {g}³ =", round(10 * g ** 3, 2))')]),
 5: ("Q-러닝 검수 순서", [("code", '''
FAIL = [6, 3, 1]; Q = {}; r = np.random.default_rng(1); gamma = 0.9
g = lambda s, a: Q.get((s, a), 0.0)
for ep in range(200):
    done = (0, 0, 0)
    while 0 in done:
        cand = [a for a in range(3) if not done[a]]; a = int(r.choice(cand)) if r.random() < 0.2 else max(cand, key=lambda c: g(done, c))
        rw = (r.random(FAIL[a]) < 0.9).sum(); nd = tuple(1 if k == a else done[k] for k in range(3))
        nb = max([g(nd, x) for x in range(3) if not nd[x]], default=0); Q[(done, a)] = g(done, a) + 0.1 * (rw + gamma * nb - g(done, a)); done = nd
print("처음 상태 Q:", [round(g((0, 0, 0), a), 2) for a in range(3)], "(실패 의심 · 애매 · 깨끗)")
''')]),
 6: ("굿하트", [("code", '''
def ev(s):  # s: 줄별 검수 장수
    F = [6, 3, 1]; f = [F[k] * s[k] / 50 for k in range(3)]; return sum(f), f[1] + f[2], (3 - f[1]) + (1 - f[2])
for b, c in ((0, 0), (1, 1), (1.5, 1.5)):
    E, V = ev([50, 10, 0]), ev([20, 20, 20]); sc = lambda e: e[0] + c * e[1] - b * e[2]
    print(f"b={b} c={c}: 쉬운 줄만 {sc(E):.2f} · 골고루 {sc(V):.2f}")
''')]),
 7: ("연습장", [("code", AL + 'print("질문 20번 뒤 시험 정확도:", {st: round(run(st, 1, 20)[-1], 3) for st in ("random", "uncertain", "eps")})')]),
}
for i, (t, cells) in P.items():
    head = ("md", f"# 분류편 3 · {i}부 — {t}\n캐릭터 × 인공지능 · 실습 노트북. 페이지: https://adminmrobo.github.io/character_x_ai_classify/03_reinforcement/p{i}.html\n\n- Colab에서 위에서부터 실행하세요. GPU는 필요 없습니다.")
    json.dump(nb([head, SETUP] + cells), open(os.path.join(ROOT, "practice", f"c3_p{i}.ipynb"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("ok")
