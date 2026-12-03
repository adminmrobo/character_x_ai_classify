"""분류편 1 · 6절 자기지도 실험 (2026-12-03)
이름표 없이 '같은 얼굴의 두 조각(흔든 두 장)'을 가깝게 놓도록 배운 특징이, 픽셀 특징보다 같은 인물끼리 더 잘 모으는지 잰다.
자료: 연구실 얼굴 550장(assets/faces, 40×40). 인물 이름표는 채점에만 쓰고 학습에는 쓰지 않는다.
출력: assets/js/c1_selfsup_data.js (3D 좌표 · 숫자), 콘솔에 결과표"""
import os, json, numpy as np, torch
from PIL import Image
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans
from sklearn.neighbors import KNeighborsClassifier

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEN = os.path.join(os.path.dirname(ROOT), "character_x_ai_generate", "assets", "js", "face_engine_data.js")
t = open(GEN, encoding="utf-8").read(); i = t.index("FACE_RAW=") + 9; FR = json.loads(t[i:t.index("\n", i)].rstrip(";"))
names, lab = FR["name"], FR["lab"]
X = np.stack([np.asarray(Image.open(os.path.join(ROOT, "assets", "faces", n)).convert("RGB").resize((40, 40)), np.float32) / 255 for n in names])  # 550×40×40×3
y = np.array(lab)
rng = np.random.default_rng(0); torch.manual_seed(0)
idx = rng.permutation(len(X)); tr, te = idx[:385], idx[385:]          # 70 : 30


def aug(b, g):
    """같은 얼굴을 흔든 한 장: 좌우 뒤집기 · 위치 ±4 · 밝기 0.7~1.3 · 가운데 20×20 중 무작위 8×8 가리기"""
    out = b.copy()
    for k in range(len(out)):
        im = out[k]
        if g.random() < 0.5: im = im[:, ::-1]
        dx, dy = g.integers(-4, 5, 2); im = np.roll(np.roll(im, dy, 0), dx, 1)
        im = np.clip(im * g.uniform(0.7, 1.3), 0, 1)
        ox, oy = g.integers(10, 23, 2); im = im.copy(); im[oy:oy + 8, ox:ox + 8] = 0.5
        out[k] = im
    return out


flat = lambda a: a.reshape(len(a), -1)
pca = PCA(64, random_state=0).fit(flat(X[tr]))
P = lambda a: torch.tensor(pca.transform(flat(a)), dtype=torch.float32)
net = torch.nn.Sequential(torch.nn.Linear(64, 128), torch.nn.ReLU(), torch.nn.Linear(128, 16))
opt = torch.optim.Adam(net.parameters(), 1e-3, weight_decay=1e-4)
g = np.random.default_rng(1)
for ep in range(300):                                                 # 대조 학습(InfoNCE, 온도 0.2), 이름표 없음
    b = X[tr][g.permutation(len(tr))[:128]]
    z1 = torch.nn.functional.normalize(net(P(aug(b, g))), dim=1); z2 = torch.nn.functional.normalize(net(P(aug(b, g))), dim=1)
    logits = z1 @ z2.T / 0.2; tgt = torch.arange(len(b))
    loss = (torch.nn.functional.cross_entropy(logits, tgt) + torch.nn.functional.cross_entropy(logits.T, tgt)) / 2
    opt.zero_grad(); loss.backward(); opt.step()
net.eval()
with torch.no_grad():
    emb = lambda a: torch.nn.functional.normalize(net(P(a)), dim=1).numpy()
    Zs = emb(X)
Zp = PCA(16, random_state=0).fit(flat(X[tr])).transform(flat(X))      # 비교: 픽셀 주성분 16축


def score(Z, name):
    knn = KNeighborsClassifier(1).fit(Z[tr], y[tr]); acc = knn.score(Z[te], y[te])
    cl = KMeans(4, n_init=10, random_state=0).fit_predict(Z)
    pur = sum(np.bincount(np.unique(y, return_inverse=True)[1][cl == c]).max() for c in range(4)) / len(Z)
    gv = np.random.default_rng(7); a1, a2 = aug(X[te], gv), aug(X[te], gv)   # 흔든 두 장 맞히기(시험 165장 중)
    if name == "self":
        with torch.no_grad(): e1, e2 = emb(a1), emb(a2)
    else:
        pp = PCA(16, random_state=0).fit(flat(X[tr])); e1, e2 = pp.transform(flat(a1)), pp.transform(flat(a2))
        e1 /= np.linalg.norm(e1, axis=1, keepdims=True); e2 /= np.linalg.norm(e2, axis=1, keepdims=True)
    match = float(np.mean((e1 @ e2.T).argmax(1) == np.arange(len(te))))
    return dict(knn=round(acc * 100, 1), purity=round(pur * 100, 1), match=round(match * 100, 1))


R = dict(pixel=score(Zp, "pixel"), self=score(Zs, "self"), loss=round(float(loss), 3), n_tr=len(tr), n_te=len(te))
print(json.dumps(R, ensure_ascii=False))
def xyz(Z):
    Q = PCA(3, random_state=0).fit_transform(Z); Q = Q / np.abs(Q).max(0); return np.round(Q, 3).tolist()
D = dict(res=R, lab=lab, pixel=xyz(Zp), self=xyz(Zs))
open(os.path.join(ROOT, "assets", "js", "c1_selfsup_data.js"), "w", encoding="utf-8").write(
    "/* 분류편 1 · 자기지도 실험 — build/make_c1_selfsup.py로 생성 */\nvar C1SS=" + json.dumps(D, separators=(",", ":")) + ";\n")
