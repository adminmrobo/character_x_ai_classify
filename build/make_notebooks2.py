"""분류편 2 실습 노트북 8개: python3 build/make_notebooks2.py → practice/c2_p1..8.ipynb"""
import os, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def nb(cells):
    return {"cells": [dict({"id": f"c{n:02d}", "cell_type": "markdown" if k == "md" else "code", "metadata": {}, "source": s.strip("\n").splitlines(True)}, **({} if k == "md" else {"execution_count": None, "outputs": []})) for n, (k, s) in enumerate(cells)],
            "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}, "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 5}
SETUP = ("code", '''
# 0. 준비 — 연구실 그림 1,447장의 특징(미리 계산한 ResNet-50 2,048개)을 내려받아 주성분 16축으로 줄입니다. CPU로 1분 안쪽.
import os, sys, subprocess, csv
for repo in ("character_x_ai", "character_x_ai_classify"):
    if not os.path.exists(repo): subprocess.run(["git", "clone", "-q", "--depth", "1", f"https://github.com/adminmrobo/{repo}.git", repo], check=True)
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "koreanize-matplotlib"], capture_output=True)
import numpy as np, matplotlib.pyplot as plt, koreanize_matplotlib
from sklearn.linear_model import LogisticRegression, Perceptron
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.neural_network import MLPClassifier
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.metrics import cohen_kappa_score, confusion_matrix, precision_recall_curve
DA = "character_x_ai/data/ahnboat_dataset"
rows = list(csv.DictReader(open(f"{DA}/labels.csv", encoding="utf-8-sig")))
FA = np.load(f"{DA}/features_resnet50.npz")["F"].astype(np.float64)
CL = {"haru": "haru", "sia": "sia", "moa": "moa", "doctor": "doctor", "fruitfly": "fly", "jupanbot": "bot", "x1": "judges", "x2": "judges", "x3": "judges"}
NAMES = ["haru", "sia", "moa", "doctor", "fly", "bot", "judges"]
y = np.array([NAMES.index(CL[r["character"]]) for r in rows]); kind = np.array([r["kind"] for r in rows])
mu = FA.mean(0); U, S, Vt = np.linalg.svd(FA - mu, full_matrices=False); comp = Vt[:16]
for i in range(16):
    if comp[i, np.argmax(np.abs(comp[i]))] < 0: comp[i] = -comp[i]
Z = (FA - mu) @ comp.T; Z = Z / Z[:, 0].std()
rng = np.random.default_rng(7); perm = rng.permutation(len(y)); te = np.zeros(len(y), bool); te[perm[: int(len(y) * 0.3)]] = True; tr = ~te
print("그림", len(y), "장 · 훈련", tr.sum(), "· 시험", te.sum(), "· 이름표", {n: int((y == i).sum()) for i, n in enumerate(NAMES)})
''')
P = {
 1: ("이름표와 일치도", [("md", "세 위원의 이름표를 모의 실험으로 만들고 코헨 카파를 잽니다. `ERR`은 위원이 엉뚱한 이름표를 붙이는 비율(예시값)."), ("code", '''
ERR = 0.3
def annotate(seed):
    r = np.random.default_rng(seed); lab = y.copy(); m = r.random(len(y)) < ERR; lab[m] = r.integers(0, 7, m.sum()); return lab
A, B, C = annotate(11), annotate(22), annotate(33)
print("평균 카파", round((cohen_kappa_score(A, B) + cohen_kappa_score(A, C) + cohen_kappa_score(B, C)) / 3, 3))
''')]),
 2: ("경계선 긋기", [("code", '''
yh = (y == 0).astype(int)
p3 = Perceptron(max_iter=20, random_state=0).fit(Z[tr][:, :3], yh[tr]); print("퍼셉트론(3축) 시험", round(p3.score(Z[te][:, :3], yh[te]), 3))
lr = LogisticRegression(max_iter=2000).fit(Z[tr], yh[tr]); print("로지스틱(16축) 시험", round(lr.score(Z[te], yh[te]), 3), "· 모두 '아님'이라고 하면", round(1 - yh[te].mean(), 3))
''')]),
 3: ("가까운 이웃", [("code", '''
for k in (1, 5, 15):
    kn = KNeighborsClassifier(k).fit(Z[tr], y[tr]); print(f"k={k:2d} 훈련 {kn.score(Z[tr], y[tr]):.3f} · 시험 {kn.score(Z[te], y[te]):.3f}")
Zs = Z / Z.std(0)
kn = KNeighborsClassifier(5).fit(Zs[tr], y[tr]); print("표준화 k=5 시험", round(kn.score(Zs[te], y[te]), 3))
''')]),
 4: ("질문 나무", [("code", '''
for d in (1, 2, 3, 5, 10, None):
    t = DecisionTreeClassifier(max_depth=d, random_state=0).fit(Z[tr], y[tr]); print(f"깊이 {d}: 훈련 {t.score(Z[tr], y[tr]):.3f} · 시험 {t.score(Z[te], y[te]):.3f} · 잎 {t.get_n_leaves()}")
print(export_text(DecisionTreeClassifier(max_depth=2, random_state=0).fit(Z[tr], y[tr]), feature_names=[f"축{i+1}" for i in range(16)]))
''')]),
 5: ("작은 신경망", [("code", '''
nn = MLPClassifier(hidden_layer_sizes=(24,), max_iter=3000, random_state=0, alpha=1e-3).fit(Z[tr], y[tr])
print("시험", round(nn.score(Z[te], y[te]), 3)); print(confusion_matrix(y[te], nn.predict(Z[te])))
P = nn.predict_proba(Z[te]); wrong = np.where(nn.predict(Z[te]) != y[te])[0]
print("가장 자신 있게 틀린 그림:", [(rows[np.where(te)[0][i]]["file"], NAMES[y[te][i]], NAMES[P[i].argmax()], round(P[i].max(), 2)) for i in wrong[np.argsort(-P[wrong].max(1))][:5]])
''')]),
 6: ("외워 버리기", [("code", '''
mo = kind == "motion"
for nm, m in (("k=1", KNeighborsClassifier(1)), ("신경망", MLPClassifier(hidden_layer_sizes=(24,), max_iter=3000, random_state=0, alpha=1e-3))):
    m.fit(Z[~mo], y[~mo]); print(nm, "동작 빼고 배움 → 본 그림", round(m.score(Z[~mo], y[~mo]), 3), "· 동작 그림", round(m.score(Z[mo], y[mo]), 3))
print("교차 검증", np.round(cross_val_score(LogisticRegression(max_iter=3000), Z, y, cv=StratifiedKFold(5, shuffle=True, random_state=0)), 3))
''')]),
 7: ("정밀도와 재현율", [("md", "참고 그림 567장은 원본 대신 같은 주성분 축의 숫자(`practice/data/c2_refs_z16.npz`)로 씁니다. 내 그림 폴더로 해 보려면 분류 1 노트북의 특징 뽑기를 쓰세요."), ("code", '''
ZR = np.load("character_x_ai_classify/practice/data/c2_refs_z16.npz")["z"]
X = np.vstack([Z, ZR]); yd = np.r_[np.zeros(len(Z)), np.ones(len(ZR))]
r = np.random.default_rng(3); p = r.permutation(len(yd)); t = np.zeros(len(yd), bool); t[p[: int(len(yd) * 0.3)]] = True
det = LogisticRegression(max_iter=3000).fit(X[~t], yd[~t]); s = det.predict_proba(X)[:, 1]
pr, rc, th = precision_recall_curve(yd, s); plt.plot(rc, pr); plt.xlabel("재현율"); plt.ylabel("정밀도"); plt.show()
ok = rc[:-1] >= 0.9; print("재현율 0.9 이상에서 가장 높은 정밀도", round(pr[:-1][ok].max(), 3))
''')]),
 8: ("연습장", [("code", '''
import itertools
yh = (y == 0).astype(int); best = []
for c in itertools.combinations(range(16), 3):
    m = LogisticRegression(max_iter=500).fit(Z[tr][:, c], yh[tr]); best.append((round(m.score(Z[te][:, c], yh[te]), 3), [i + 1 for i in c]))
print("경계선 작업대: 시험 90%를 넘는 축 조합", [b for b in sorted(best, reverse=True) if b[0] >= 0.9])
''')]),
}
for i, (t, cells) in P.items():
    head = ("md", f"# 분류편 2 · {i}부 — {t}\n캐릭터 × 인공지능 · 실습 노트북. 페이지: https://adminmrobo.github.io/character_x_ai_classify/02_supervised/p{i}.html\n\n- Colab에서 위에서부터 실행하세요. GPU는 필요 없습니다. 페이지와 같은 나누기(고정 난수)로 같은 숫자가 나옵니다.")
    json.dump(nb([head, SETUP] + cells), open(os.path.join(ROOT, "practice", f"c2_p{i}.ipynb"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("ok")
