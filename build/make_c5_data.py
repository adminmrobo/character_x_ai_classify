"""분류편 5 자료: python3 build/make_c5_data.py → assets/js/c5_data.js
가짜 이름표 자기 학습 세대 실험을 빌드 때 돌린다(로지스틱 회귀, 씨앗 5개 평균).
- 처음 진짜 이름표: 인물마다 5장(드문 인물 조건에서는 박사만 1장)
- 이름표 없는 후보: 분류 2 훈련 그림의 나머지 + 참고 그림 567장(우리 인물 아님, 하지만 판별기는 일곱 인물 중 하나로 붙인다)
- 세대마다: 확신 ≥ 기준인 후보에 판별기의 답을 이름표로 붙여 넣고(한 번 붙으면 그대로) 다시 배운다
- 처방: 사람이 다시 보기(붙은 가짜 이름표 k장을 진짜로 고치고 외부 그림은 뺀다), 새 이름표 섞기(무작위 k장에 진짜 이름표), 헷갈리는 그림 묻기(가장 헷갈리는 k장에 진짜 이름표)
"""
import os, json
import numpy as np, warnings
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
warnings.filterwarnings("ignore")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.loads(open(os.path.join(ROOT, "assets/js/c2_data.js")).read().split("var C2=", 1)[1].rstrip().rstrip(";"))
Z = np.array(D["z"]); Y = np.array(D["y"]); TE = np.array(D["te"]) == 1; ZR = np.array(D["refs"]["z"]); NM = D["names"]
TRI = np.where(~TE)[0]; TEI = np.where(TE)[0]; GENS = 10; SEEDS = range(1, 6)
def run(tau, rare=None, seed=1, human=0, fresh=0, ask=0, keep_pred=False):
    r = np.random.default_rng(seed); li, ly = [], []
    for c in range(7):
        k = 1 if c == rare else 5; pool = TRI[Y[TRI] == c]; pk = r.choice(pool, k, replace=False); li += list(pk); ly += [c] * k
    used = set(li); U = [i for i in TRI if i not in used]
    XU = np.r_[Z[U], ZR]; yU = np.r_[Y[U], -np.ones(len(ZR), int)]
    pseudo = -np.ones(len(XU), int); truel = np.zeros(len(XU), bool); H = []
    for g in range(GENS + 1):
        m = pseudo >= 0; clf = LogisticRegression(max_iter=2000).fit(np.r_[Z[li], XU[m]], np.r_[ly, pseudo[m]])
        P = clf.predict_proba(Z[TEI]); pr = clf.classes_[P.argmax(1)]
        cm = np.zeros((7, 7), int)
        for a, b in zip(Y[TEI], pr): cm[a, b] += 1
        lm = m & (yU >= 0) & ~truel
        H.append(dict(acc=float((pr == Y[TEI]).mean()), conf=float(P.max(1).mean()), n=int(m.sum()), refs_in=int((m & (yU < 0)).sum()),
                      perr=float((pseudo[lm] != yU[lm]).mean()) if lm.any() else 0.0, rec=(cm.diagonal() / cm.sum(1)).tolist(), share=(np.bincount(pr, minlength=7) / len(TEI)).tolist(),
                      cm=cm.tolist(), pred=pr.tolist() if keep_pred else None, clf=clf if keep_pred else None))
        if g == GENS: break
        PU = clf.predict_proba(XU); srt = np.sort(PU, 1); cf = srt[:, -1]; mg = srt[:, -1] - srt[:, -2]; pd = clf.classes_[PU.argmax(1)]
        if ask:
            cand = np.where((~truel) & (yU >= 0))[0]; pick = cand[np.argsort(mg[cand], kind="stable")[:ask]]; pseudo[pick] = yU[pick]; truel[pick] = True
        if fresh:
            cand = np.where((~truel) & (yU >= 0))[0]; pick = r.choice(cand, min(fresh, len(cand)), replace=False); pseudo[pick] = yU[pick]; truel[pick] = True
        new = (cf >= tau) & (pseudo == -1); pseudo[new] = pd[new]
        if human:
            cand = np.where((pseudo >= 0) & (~truel))[0]; pick = r.choice(cand, min(human, len(cand)), replace=False); ok = yU[pick] >= 0
            pseudo[pick[ok]] = yU[pick[ok]]; truel[pick[ok]] = True; pseudo[pick[~ok]] = -2
    return H
def avg(runs):
    out = []
    for g in range(GENS + 1):
        rows = [R[g] for R in runs]
        out.append(dict(acc=round(np.mean([x["acc"] for x in rows]), 4), conf=round(np.mean([x["conf"] for x in rows]), 4), n=round(np.mean([x["n"] for x in rows]), 1),
                        refs_in=round(np.mean([x["refs_in"] for x in rows]), 1), perr=round(np.mean([x["perr"] for x in rows]), 4),
                        rec=np.round(np.mean([x["rec"] for x in rows], 0), 3).tolist(), share=np.round(np.mean([x["share"] for x in rows], 0), 3).tolist(),
                        cm=np.sum([x["cm"] for x in rows], 0).tolist()))
    return out
OUT = dict(names=NM, taus=[0.95, 0.9, 0.85, 0.8, 0.75, 0.7], sweep={}, presc={}, levels=[0, 5, 20], te=TEI.tolist(), y=Y[TEI].tolist())
for rare in (None, 3):
    for tau in OUT["taus"]:
        runs = [run(tau, rare, s, keep_pred=(s == 1)) for s in SEEDS]
        key = f"{tau}_{'none' if rare is None else 'doctor'}"; OUT["sweep"][key] = dict(avg=avg(runs), pred=[h["pred"] for h in runs[0]])
        print(key, [x["acc"] for x in OUT["sweep"][key]["avg"]][::2])
        if tau == 0.8 and rare == 3: KEEP = runs[0]
for hu in OUT["levels"]:
    for fr in OUT["levels"]:
        for ak in OUT["levels"]:
            a = avg([run(0.8, 3, s, hu, fr, ak) for s in SEEDS]); OUT["presc"][f"{hu}_{fr}_{ak}"] = [dict(acc=x["acc"], rec=x["rec"], share=x["share"], perr=x["perr"]) for x in a]
            print("presc", hu, fr, ak, a[-1]["acc"], a[-1]["rec"][3])
# 5부: 굳은 판별기를 규칙(깊이 3 나무)으로 옮겨 보기 — 박사가 드문 조건, 씨앗 1
RU = {}
for g in (0, GENS):
    pr = np.array(KEEP[g]["pred"]); t = DecisionTreeClassifier(max_depth=3, random_state=0).fit(Z[TEI], pr)
    leaves = []
    def walk(node, conds):
        tr = t.tree_
        if tr.children_left[node] < 0:
            leaves.append(dict(conds=conds, cls=NM[int(t.classes_[tr.value[node][0].argmax()])], n=int(tr.n_node_samples[node]))); return
        f, th = int(tr.feature[node]), float(tr.threshold[node])
        walk(tr.children_left[node], conds + [f"축 {f + 1} ≤ {th:.2f}"]); walk(tr.children_right[node], conds + [f"축 {f + 1} > {th:.2f}"])
    walk(0, [])
    RU[str(g)] = dict(leaves=leaves, fid=round(t.score(Z[TEI], pr), 3), classes=sorted({NM[int(c)] for c in set(pr.tolist())}), acc=round(KEEP[g]["acc"], 3))
OUT["rules"] = RU
open(os.path.join(ROOT, "assets/js/c5_data.js"), "w").write("/* 분류편 5 자료 — build/make_c5_data.py로 생성(가짜 이름표 세대 실험, 씨앗 5개 평균) */\nvar C5=" + json.dumps(OUT, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("rules", {g: (v["fid"], v["classes"]) for g, v in RU.items()})
