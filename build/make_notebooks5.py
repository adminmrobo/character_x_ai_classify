"""분류편 5 실습 노트북 7개: python3 build/make_notebooks5.py → practice/c5_p1..7.ipynb"""
import os, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def nb(cells):
    return {"cells": [dict({"id": f"c{n:02d}", "cell_type": "markdown" if k == "md" else "code", "metadata": {}, "source": s.strip("\n").splitlines(True)}, **({} if k == "md" else {"execution_count": None, "outputs": []})) for n, (k, s) in enumerate(cells)],
            "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}, "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 5}
SETUP = ("code", '''
# 0. 준비 — 페이지와 같은 특징(분류 2)과 같은 세대 실험 함수(build/make_c5_data.py와 같은 계산)
import os, subprocess, json, warnings
if not os.path.exists("character_x_ai_classify"): subprocess.run(["git", "clone", "-q", "--depth", "1", "https://github.com/adminmrobo/character_x_ai_classify.git"], check=True)
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier, export_text
warnings.filterwarnings("ignore")
D = json.loads(open("character_x_ai_classify/assets/js/c2_data.js").read().split("var C2=", 1)[1].rstrip().rstrip(";"))
Z = np.array(D["z"]); Y = np.array(D["y"]); TE = np.array(D["te"]) == 1; ZR = np.array(D["refs"]["z"]); NM = D["names"]
TRI = np.where(~TE)[0]; TEI = np.where(TE)[0]
def run(tau, rare=None, seed=1, human=0, fresh=0, ask=0, gens=10):
    r = np.random.default_rng(seed); li, ly = [], []
    for c in range(7):
        k = 1 if c == rare else 5; pk = r.choice(TRI[Y[TRI] == c], k, replace=False); li += list(pk); ly += [c] * k
    used = set(li); U = [i for i in TRI if i not in used]; XU = np.r_[Z[U], ZR]; yU = np.r_[Y[U], -np.ones(len(ZR), int)]
    pseudo = -np.ones(len(XU), int); truel = np.zeros(len(XU), bool); H = []
    for g in range(gens + 1):
        m = pseudo >= 0; clf = LogisticRegression(max_iter=2000).fit(np.r_[Z[li], XU[m]], np.r_[ly, pseudo[m]])
        P = clf.predict_proba(Z[TEI]); pr = clf.classes_[P.argmax(1)]; cm = np.zeros((7, 7), int)
        for a, b in zip(Y[TEI], pr): cm[a, b] += 1
        H.append(dict(acc=(pr == Y[TEI]).mean(), conf=P.max(1).mean(), n=int(m.sum()), refs_in=int((m & (yU < 0)).sum()), cm=cm, pred=pr))
        if g == gens: break
        PU = clf.predict_proba(XU); srt = np.sort(PU, 1); cf = srt[:, -1]; mg = srt[:, -1] - srt[:, -2]; pd = clf.classes_[PU.argmax(1)]
        if ask: cand = np.where((~truel) & (yU >= 0))[0]; pick = cand[np.argsort(mg[cand], kind="stable")[:ask]]; pseudo[pick] = yU[pick]; truel[pick] = True
        if fresh: cand = np.where((~truel) & (yU >= 0))[0]; pick = r.choice(cand, min(fresh, len(cand)), replace=False); pseudo[pick] = yU[pick]; truel[pick] = True
        new = (cf >= tau) & (pseudo == -1); pseudo[new] = pd[new]
        if human:
            cand = np.where((pseudo >= 0) & (~truel))[0]; pick = r.choice(cand, min(human, len(cand)), replace=False); ok = yU[pick] >= 0
            pseudo[pick[ok]] = yU[pick[ok]]; truel[pick[ok]] = True; pseudo[pick[~ok]] = -2
    return H
def mean_acc(tau, rare=None, **kw): return np.mean([[h["acc"] for h in run(tau, rare, s, **kw)] for s in range(1, 6)], 0)
print("준비 끝: 훈련", len(TRI), "· 시험", len(TEI), "· 외부 그림", len(ZR))
''')
P = {
 1: ("가짜 이름표로 다시 배우기", [("code", '''
H = run(0.8)
for g in (0, 1, 3, 10): print(f"{g}세대: 가짜 이름표 {H[g]['n']}장(외부 그림 {H[g]['refs_in']}장) · 시험 정확도 {H[g]['acc']:.3f}")
''')]),
 2: ("처음엔 오른다", [("code", '''
for tau in (0.9, 0.75, 0.7): print(tau, np.round(mean_acc(tau), 3))
''')]),
 3: ("처음 실수가 굳는다", [("code", '''
CM = [run(0.9, seed=s) for s in range(1, 6)]
for g in (0, 5, 10): print(f"{g}세대 모아를 시아로 본 수(씨앗 5개 합):", sum(R[g]["cm"][2, 1] for R in CM), "· 평균 확신", round(np.mean([R[g]["conf"] for R in CM]), 3))
''')]),
 4: ("드문 인물이 흡수된다", [("code", '''
CM = [run(0.8, rare=3, seed=s) for s in range(1, 6)]
row = sum(R[10]["cm"][3] for R in CM); print("10세대 박사 그림의 판정:", dict(zip(NM, row.tolist())))
''')]),
 5: ("0편으로 돌아오다", [("code", '''
H = run(0.8, rare=3)
for g in (0, 10):
    t = DecisionTreeClassifier(max_depth=3, random_state=0).fit(Z[TEI], H[g]["pred"])
    print(f"{g}세대: 규칙이 따라 한 비율 {t.score(Z[TEI], H[g]['pred']):.3f} · 나오는 인물", sorted({NM[c] for c in H[g]['pred']}))
print(export_text(t, feature_names=[f"축{j+1}" for j in range(16)]))
''')]),
 6: ("다시 넓히기", [("code", '''
for hu, fr, ak in [(0, 0, 0), (20, 0, 0), (0, 0, 5), (5, 5, 5), (20, 20, 20)]:
    R = [run(0.8, 3, s, hu, fr, ak) for s in range(1, 6)]
    print(hu, fr, ak, "→ 10세대 정확도", round(np.mean([x[10]["acc"] for x in R]), 3), "· 박사 맞힘", round(np.mean([x[10]["cm"][3, 3] / x[10]["cm"][3].sum() for x in R]), 3))
''')]),
 7: ("연습장", [("code", '''
v = mean_acc(0.75); print("기준 0.75 곡선", np.round(v, 3), "→ 가장 높은 세대", int(v.argmax()))
''')]),
}
for i, (t, cells) in P.items():
    head = ("md", f"# 분류편 5 · {i}부 — {t}\n캐릭터 × 인공지능 · 실습 노트북. 페이지: https://adminmrobo.github.io/character_x_ai_classify/05_self_improve/p{i}.html\n\n- Colab에서 위에서부터 실행하세요. CPU로 됩니다(세대 실험 한 번에 몇 초).")
    json.dump(nb([head, SETUP] + cells), open(os.path.join(ROOT, "practice", f"c5_p{i}.ipynb"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("ok")
