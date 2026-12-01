"""분류편 2 자료: python3 build/make_c2_data.py → assets/js/c2_data.js, practice/data/c2_features.npz
- 연구실 그림 1,447장(자료 A, 이름표 있음)의 ResNet-50 특징 → 주성분 16축
- 참고 그림 567장(자료 B, '우리 인물 아님')을 같은 축에 투영(원본은 싣지 않고 숫자와 모자이크 카드 번호만)
- 판별기: 로지스틱(하루인가), 작은 신경망(일곱 인물), '우리 인물 아님' 검출기. 빌드 때 학습, 가중치는 JS로
- 시험 그림은 고정 난수로 나눈다(훈련 70 : 시험 30)"""
import os, sys, csv, json
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.neural_network import MLPClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.model_selection import cross_val_score, StratifiedKFold
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOME = os.path.dirname(ROOT)
DA = os.path.join(HOME, "character_x_ai", "data", "ahnboat_dataset")
rows = list(csv.DictReader(open(os.path.join(DA, "labels.csv"), encoding="utf-8-sig")))
FA = np.load(os.path.join(DA, "features_resnet50.npz"))["F"].astype(np.float64)
CL = {"haru": "haru", "sia": "sia", "moa": "moa", "doctor": "doctor", "fruitfly": "fly", "jupanbot": "bot", "x1": "judges", "x2": "judges", "x3": "judges"}
NAMES = ["haru", "sia", "moa", "doctor", "fly", "bot", "judges"]
y = np.array([NAMES.index(CL[r["character"]]) for r in rows]); kind = [r["kind"] for r in rows]
mu = FA.mean(0); U, S, Vt = np.linalg.svd(FA - mu, full_matrices=False); comp = Vt[:16]
for i in range(16):
    if comp[i, np.argmax(np.abs(comp[i]))] < 0: comp[i] = -comp[i]
Z = (FA - mu) @ comp.T; sd = Z[:, 0].std(); Z = Z / sd          # 첫 축의 표준편차로 나눠 크기를 맞춘다(모든 축 같은 배율)
ev = (S ** 2 / (S ** 2).sum())[:16]
# 참고 그림
FR = np.load(os.path.join(HOME, "character_refs", "refs_features_c1tools.npz"))["F"].astype(np.float64)
mi = list(csv.DictReader(open(os.path.join(ROOT, "assets", "refs_mosaic", "index.csv"))))
keep = [i for i, r in enumerate(mi) if r["refused"] != "1"]
ZR = ((FR[keep] - mu) @ comp.T) / sd; cardR = [mi[i]["card"] for i in keep]
# 훈련·시험 나누기(고정 난수)
rng = np.random.default_rng(7); perm = rng.permutation(len(y)); te = np.zeros(len(y), bool); te[perm[: int(len(y) * 0.3)]] = True; tr = ~te
R = {}
# 2부 로지스틱: 하루인가
yh = (y == 0).astype(int)
lr = LogisticRegression(max_iter=2000).fit(Z[tr], yh[tr]); R["lr_haru"] = dict(train=lr.score(Z[tr], yh[tr]), test=lr.score(Z[te], yh[te]), base=1 - yh[te].mean())
lr3 = LogisticRegression(max_iter=2000).fit(Z[tr][:, :3], yh[tr]); R["lr_haru3"] = dict(train=lr3.score(Z[tr][:, :3], yh[tr]), test=lr3.score(Z[te][:, :3], yh[te]))
# 3부 k-NN
for k in (1, 5, 15):
    kn = KNeighborsClassifier(k).fit(Z[tr], y[tr]); R[f"knn{k}"] = dict(train=kn.score(Z[tr], y[tr]), test=kn.score(Z[te], y[te]))
# 4부 나무: 깊이별
for dpt in (1, 2, 3, 5, 10, None):
    dt = DecisionTreeClassifier(max_depth=dpt, random_state=0).fit(Z[tr], y[tr]); R[f"tree{dpt}"] = dict(train=dt.score(Z[tr], y[tr]), test=dt.score(Z[te], y[te]), leaves=int(dt.get_n_leaves()))
# 5부 작은 신경망 16 → 24 → 7
nn = MLPClassifier(hidden_layer_sizes=(24,), max_iter=3000, random_state=0, alpha=1e-3).fit(Z[tr], y[tr])
P = nn.predict(Z); conf = np.zeros((7, 7), int)
for t_, p_ in zip(y[te], P[te]): conf[t_, p_] += 1
R["nn"] = dict(train=nn.score(Z[tr], y[tr]), test=nn.score(Z[te], y[te]))
lin = LogisticRegression(max_iter=3000).fit(Z[tr], y[tr]); R["lin7"] = dict(train=lin.score(Z[tr], y[tr]), test=lin.score(Z[te], y[te]))
# 6부 화풍만 외우기: 동작(motion) 그림을 빼고 배운 뒤 동작 그림으로 시험
mo = np.array([k_ == "motion" for k_ in kind])
for nm, m in (("knn1", KNeighborsClassifier(1)), ("nn", MLPClassifier(hidden_layer_sizes=(24,), max_iter=3000, random_state=0, alpha=1e-3))):
    m.fit(Z[~mo], y[~mo]); R[f"style_{nm}"] = dict(seen=m.score(Z[~mo], y[~mo]), unseen=m.score(Z[mo], y[mo]))
cv = cross_val_score(LogisticRegression(max_iter=3000), Z, y, cv=StratifiedKFold(5, shuffle=True, random_state=0)); R["cv5"] = [round(float(c), 3) for c in cv]
# 7부 '우리 인물 아님' 검출기: 연구실 0 · 참고 그림 1
XD = np.vstack([Z, ZR]); yd = np.r_[np.zeros(len(Z)), np.ones(len(ZR))]
rngd = np.random.default_rng(3); pd_ = rngd.permutation(len(yd)); ted = np.zeros(len(yd), bool); ted[pd_[: int(len(yd) * 0.3)]] = True
det = LogisticRegression(max_iter=3000).fit(XD[~ted], yd[~ted]); R["det"] = dict(test=det.score(XD[ted], yd[ted]))
# 외부 그림을 '아님'으로 넣었을 때와 뺐을 때: 하루 판별기가 참고 그림을 하루로 잘못 보는 비율
lr_with = LogisticRegression(max_iter=2000).fit(np.vstack([Z[tr], ZR]), np.r_[yh[tr], np.zeros(len(ZR))])
R["haru_false_on_refs"] = dict(without=float((lr.predict(ZR) == 1).mean()), with_refs=float((lr_with.predict(ZR) == 1).mean()))
r3 = lambda a: [[round(float(v), 3) for v in row] for row in a]
D = dict(names=NAMES, n=len(y), file=[r["file"] for r in rows], y=y.tolist(), kind=kind, z=r3(Z), te=te.astype(int).tolist(), ev=[round(float(e), 4) for e in ev],
         refs=dict(card=cardR, z=r3(ZR)),
         lr3=dict(w=[round(float(v), 4) for v in lr3.coef_[0]], b=round(float(lr3.intercept_[0]), 4)),
         nn=dict(W1=r3(nn.coefs_[0]), b1=[round(float(v), 4) for v in nn.intercepts_[0]], W2=r3(nn.coefs_[1]), b2=[round(float(v), 4) for v in nn.intercepts_[1]]),
         det=dict(w=[round(float(v), 4) for v in det.coef_[0]], b=round(float(det.intercept_[0]), 4), te=ted.astype(int).tolist()),
         conf=conf.tolist(), R=json.loads(json.dumps(R, default=float)))
os.makedirs(os.path.join(ROOT, "assets", "js"), exist_ok=True)
open(os.path.join(ROOT, "assets", "js", "c2_data.js"), "w").write("/* 분류편 2 자료 — build/make_c2_data.py로 생성. 참고 그림은 숫자와 모자이크 카드 번호만 */\nvar C2=" + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";\n")
os.makedirs(os.path.join(ROOT, "practice", "data"), exist_ok=True)
np.savez_compressed(os.path.join(ROOT, "practice", "data", "c2_refs_z16.npz"), z=ZR.astype(np.float32), card=np.array(cardR))
for k, v in R.items(): print(k, v)
print("conf", conf.tolist())
