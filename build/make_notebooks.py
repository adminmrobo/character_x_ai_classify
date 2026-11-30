# -*- coding: utf-8 -*-
"""분류편 1 실습 노트북 7개 만들기: python3 build/make_notebooks.py → practice/c1_p1..p7.ipynb
내 그림 폴더를 넣으면 내 그림으로, 비우면 연구실 그림 1,447장(자료 A)으로 돌아간다."""
import os, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RULE = ("Rules: all humans are adults in their twenties with adult proportions; camera at eye level; modest, fully covered outfits; no school uniforms; "
        "no existing anime or game characters, logos or text inside the image.")


def nb(cells):
    out = []
    for n, (kind, src) in enumerate(cells):
        c = {"id": f"c{n:02d}", "cell_type": "markdown" if kind == "md" else "code", "metadata": {}, "source": src.strip("\n").splitlines(True)}
        if kind != "md":
            c.update(execution_count=None, outputs=[])
        out.append(c)
    return {"cells": out, "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
                                       "language_info": {"name": "python"}, "colab": {"provenance": []}}, "nbformat": 4, "nbformat_minor": 5}


SETUP = ("code", '''
# 0. 준비 — 내 그림 폴더를 정하세요. 비워 두면 연구실 그림 1,447장(자료 A, 이름표 있음)으로 실습합니다.
MY_FOLDER = ""        # 예: "/content/my_refs" 또는 "/content/my_refs.zip" (Colab 왼쪽 파일 창에 올리기)
import os, sys, subprocess, zipfile, csv
for repo in ("character_x_ai", "character_x_ai_classify"):
    if not os.path.exists(repo):
        subprocess.run(["git", "clone", "-q", "--depth", "1", f"https://github.com/adminmrobo/{repo}.git", repo], check=True)
sys.path.insert(0, "character_x_ai_classify/practice/scripts")
subprocess.run([sys.executable, "-m", "pip", "install", "-q", "timm", "plotly", "koreanize-matplotlib"])
import numpy as np, matplotlib.pyplot as plt, koreanize_matplotlib
import c1_tools as t
if MY_FOLDER.endswith(".zip"):
    zipfile.ZipFile(MY_FOLDER).extractall("my_folder"); MY_FOLDER = "my_folder"
DA = "character_x_ai/data/ahnboat_dataset"
rowsA = list(csv.DictReader(open(f"{DA}/labels.csv", encoding="utf-8-sig")))
if MY_FOLDER:
    files = t.list_images(MY_FOLDER); lab = None
else:
    files = [f"{DA}/img/{r['file']}" for r in rowsA]; lab = np.array([r["character"] for r in rowsA])
names = [os.path.basename(f) for f in files]
print("그림", len(files), "장", "(내 폴더)" if MY_FOLDER else "(연구실 그림, 이름표 있음)")
def features():
    """ResNet-50 특징 2,048개. 연구실 그림은 미리 계산한 파일을 쓰고, 내 폴더는 처음 한 번 계산해 저장합니다(CPU 1,000장에 2~4분)."""
    if not MY_FOLDER:
        return np.load(f"{DA}/features_resnet50.npz")["F"].astype(np.float32)
    if os.path.exists("my_features.npz"):
        return np.load("my_features.npz")["F"]
    F = t.resnet_features(files, weights=os.environ.get("CXAI_RESNET_WEIGHTS")); np.savez("my_features.npz", F=F); return F
''')
NOTE = ("md", "> 페이지의 숫자는 비공개 참고 그림 567장으로 계산한 값이라, 이 노트북(연구실 그림 또는 내 폴더)의 숫자와 그대로 같지는 않습니다. 계산 방법은 같습니다.")

PARTS = {
 1: ("그림을 숫자로 — 픽셀과 특징", [
   ("md", "## 1. 그림은 0~255 숫자의 표"),
   ("code", '''
im = t.load(files[0], 32); A = np.asarray(im)
print("크기", A.shape, "→ 숫자", A.size, "개"); print("왼쪽 위 3×3의 빨강 값:\\n", A[:3, :3, 0])
plt.imshow(im); plt.axis("off"); plt.show()
'''),
   ("md", "## 2. 조금만 움직여도 멀어지는 픽셀 거리"),
   ("code", '''
a = np.asarray(t.load(files[0], 64), np.float32) / 255
moved = np.roll(a, 2, axis=1)                         # 오른쪽으로 2픽셀
other = np.asarray(t.load(files[len(files) // 2], 64), np.float32) / 255
print("같은 그림 2픽셀 이동 거리:", round(float(np.abs(a - moved).mean()), 4))
print("전혀 다른 그림과의 거리 :", round(float(np.abs(a - other).mean()), 4))
'''),
   ("md", "## 3. 픽셀 지도와 특징 지도 비교\n같은 그림들을 두 가지 숫자로 바꿔 앞 세 축에 놓습니다. 점 색 = 밝기."),
   ("code", '''
P = t.pixel_features(files, 32); F = features()
bright = P.mean(1)
_, _, _, Zp = t.pca(P, 3); _, _, _, Zr = t.pca(F, 3)
t.map3d(Zp, np.round(bright, 1), names, "픽셀 지도 — 밝기로 줄 선다")
t.map3d(Zr, np.round(bright, 1) if lab is None else lab, names, "특징 지도 — 종류로 모인다")
'''), NOTE]),
 2: ("같은 그림 지우기 — 지문", [
   ("md", "## 1. 그림마다 지문(dHash 64비트) 만들기"),
   ("code", '''
H = [t.dhash(f) for f in files]
print("첫 그림의 지문:", format(H[0], "064b"))
'''),
   ("md", "## 2. 기준을 바꿔 가며 겹친 그림 세기\n0은 똑같은 그림, 6 이하는 거의 같은 그림(페이지 기준)."),
   ("code", '''
for th in (0, 3, 6, 10, 14):
    print(f"지문 차이 ≤ {th:2d} → 겹친 짝 {len(t.find_dups(H, th))}개")
pairs = t.find_dups(H, 6)[:8]
t.montage([files[k] for p in pairs for k in p[:2]], cols=8, caps=[f"차이 {p[2]}" for p in pairs for _ in (0, 1)])
'''),
   ("md", "## 3. 지운 뒤 남은 장수"),
   ("code", '''
drop = {j for i, j, d in t.find_dups(H, 6)}
keep = [f for k, f in enumerate(files) if k not in drop]
print(len(files), "→", len(keep), "장")
'''), NOTE]),
 3: ("비슷한 것끼리 — k-평균", [
   ("md", "## 1. 특징을 16축으로 줄이고 k-평균\n페이지와 같은 방식: 특징 16축, k-means++ 시작, 같은 난수."),
   ("code", '''
F = features(); _, _, _, Z16 = t.pca(F, 16)
K = 12
a, C, J, it = t.kmeans(Z16, K)
print(f"무리 {K}개 · 반복 {it}번 · 거리 제곱 합 J = {J:.1f}")
if lab is not None:
    hit = sum(max((lab[a == q] == c).sum() for c in set(lab)) for q in range(K))
    print("무리마다 가장 많은 인물 수의 합:", hit, "/", len(lab))
'''),
   ("md", "## 2. 무리 수 고르기 — 팔꿈치처럼 꺾이는 곳"),
   ("code", '''
Ks = list(range(2, 17)); Js = [t.kmeans(Z16, k)[2] for k in Ks]
plt.plot(Ks, Js, "o-"); plt.xlabel("무리 수 K"); plt.ylabel("J"); plt.title("꺾이는 곳을 찾으세요"); plt.show()
'''),
   ("md", "## 3. 무리마다 대표 그림"),
   ("code", '''
rep = t.representatives(Z16, a, C)
t.montage([files[r] for r in rep], cols=6, caps=[f"무리 {q+1} · {(a == q).sum()}장" for q in range(K)])
t.map3d(Z16[:, :3], a + 1, names, "무리 색으로 칠한 지도")
'''),
   ("md", "## 4. 결과를 프롬프트로 옮기기 — 무리 하나의 공통점을 우리 인물로"),
   ("code", f'''
Q = 0   # 무리 번호(0부터)
print(f"""Illustration, square 1:1. Attach the representative image of cluster {{Q+1}} ({{names[rep[Q]]}}) and our character sheets.
Use the attached image ONLY for its overall art style and composition (the shared look of this cluster).
Redraw it with Sia from our lab.
{RULE}""")
'''), NOTE]),
 4: ("핵심 축만 — 차원 축소", [
   ("md", "## 1. 몇 축이면 충분한가"),
   ("code", '''
F = features(); mu, comp, ev, Z = t.pca(F, 32)
cum = np.cumsum(ev); print({k: round(float(cum[k - 1]), 3) for k in (1, 3, 8, 16, 32)})
plt.plot(range(1, 33), cum, "o-"); plt.xlabel("축 수"); plt.ylabel("누적 설명"); plt.show()
'''),
   ("md", "## 2. 축을 따라가며 뜻 읽기 — 축 끝의 그림들"),
   ("code", '''
for j in range(3):
    o = np.argsort(Z[:, j])
    print(f"축 {j+1}: 왼쪽 끝 6장 / 오른쪽 끝 6장")
    t.montage([files[i] for i in list(o[:6]) + list(o[-6:])], cols=12, size=72)
'''), NOTE]),
 5: ("튀는 그림 — 이상 탐지", [
   ("md", "## 1. 정상을 먼저 배운다\n내 폴더를 넣었다면 **연구실 그림 = 정상, 내 그림 = 시험**. 비웠다면 연구실 그림 안에서 '시아·모아·하루 = 정상'으로 배우고 박사·주판봇·초파리를 찾아봅니다."),
   ("code", '''
FA = np.load(f"{DA}/features_resnet50.npz")["F"].astype(np.float32)
if MY_FOLDER:
    normal = FA; test = np.vstack([FA, features()]); y = np.r_[np.zeros(len(FA)), np.ones(len(files))]
    tfiles = [f"{DA}/img/{r['file']}" for r in rowsA] + files
else:
    labA = np.array([r["character"] for r in rowsA]); m = np.isin(labA, ["sia", "moa", "haru"])
    normal = FA[m]; test = FA; y = (~m).astype(int); tfiles = files
rec, knn = t.anomaly_scores(normal, test)
print("AUROC 복원 오차:", round(t.auroc(rec, y), 3), "· 가까운 5장 거리:", round(t.auroc(knn, y), 3), "(0.5 = 동전 던지기, 1.0 = 완벽)")
'''),
   ("md", "## 2. 가장 튀는 그림 16장 — 멀다고 다 위반은 아니다"),
   ("code", '''
o = np.argsort(-knn)[:16]
t.montage([tfiles[i] for i in o], cols=8, caps=[f"{knn[i]:.1f}" for i in o])
'''),
   ("md", "튀는 그림 가운데 방침에 어긋난 것과 그냥 화풍이 다른 것을 직접 골라 보세요. 이 구분이 분류 2(지도학습)가 필요한 까닭입니다."), NOTE]),
 6: ("그림이 문제를 낸다 — 자기지도", [
   ("md", "## 1. 같은 그림의 두 조각을 맞힐 수 있나\n그림 64장을 골라 조각 두 개씩(잘라 키우기·색 바꾸기) 만들고, 특징이 가장 가까운 조각이 짝인지 셉니다."),
   ("code", '''
from PIL import ImageEnhance
rng = np.random.default_rng(0); pick = rng.choice(len(files), 64, replace=False)
def crop(im, r):
    w, h = im.size; s = r.uniform(0.6, 0.9); cw, ch = int(w * s), int(h * s); x, y = r.integers(0, w - cw + 1), r.integers(0, h - ch + 1)
    return im.crop((x, y, x + cw, y + ch)).resize((224, 224))
os.makedirs("pieces", exist_ok=True); A_, B_ = [], []
for k, i in enumerate(pick):
    im = t.load(files[i])
    a = crop(im, rng); b = ImageEnhance.Color(crop(im, rng)).enhance(rng.uniform(0.3, 1.7))
    a.save(f"pieces/{k}_a.png"); b.save(f"pieces/{k}_b.png"); A_.append(f"pieces/{k}_a.png"); B_.append(f"pieces/{k}_b.png")
FA_ = t.resnet_features(A_, weights=os.environ.get("CXAI_RESNET_WEIGHTS")); FB_ = t.resnet_features(B_, weights=os.environ.get("CXAI_RESNET_WEIGHTS"))
na = FA_ / np.linalg.norm(FA_, axis=1, keepdims=True); nb_ = FB_ / np.linalg.norm(FB_, axis=1, keepdims=True)
acc = ((na @ nb_.T).argmax(1) == np.arange(64)).mean()
print(f"64쌍 가운데 짝을 맞힌 비율: {acc:.0%} (아무렇게나 고르면 약 2%)")
'''),
   ("md", "미리 학습된 특징은 이미 '가리고 맞히기·두 조각 맞히기' 같은 문제로 배운 눈과 비슷하게 동작합니다. 큰 모델은 이 문제를 수억 장으로 스스로 풉니다(사전학습).")]),
 7: ("무리에 이름 붙이기", [
   ("md", "## 1. 무리 판을 보고 이름 붙이기"),
   ("code", '''
F = features(); _, _, _, Z16 = t.pca(F, 16); K = 8
a, C, J, it = t.kmeans(Z16, K)
for q in range(K):
    print(f"무리 {q+1} · {(a == q).sum()}장"); t.montage([files[i] for i in np.where(a == q)[0][:8]], cols=8, size=72)
'''),
   ("md", "## 2. 두 사람이 따로 이름을 붙이고 일치도 재기\n아래 두 줄을 각자 채우세요(같은 낱말이면 같은 이름)."),
   ("code", '''
NAMES_ME   = ["표정", "전신", "동작", "설정 시트", "기타", "기타", "동작", "표정"]   # 무리 1~8에 내가 붙인 이름
NAMES_YOU  = ["표정", "전신", "동작", "설정 시트", "장면", "기타", "동작", "얼굴"]   # 다른 사람이 붙인 이름
me = [NAMES_ME[x] for x in a]; you = [NAMES_YOU[x] for x in a]
print("그림 단위 일치율:", round(float(np.mean(np.array(me) == np.array(you))), 3), "· 코헨 카파:", round(t.cohen_kappa(me, you), 3))
'''),
   ("md", "## 3. 이름표 저장 — 분류 2(지도학습)의 정답 자료로"),
   ("code", '''
with open("my_labels.csv", "w", newline="", encoding="utf-8") as f:
    w = csv.writer(f); w.writerow(["file", "cluster", "name"])
    for fn, x in zip(names, a): w.writerow([fn, int(x) + 1, NAMES_ME[x]])
print("my_labels.csv 저장 —", len(names), "줄")
''')]),
}
os.makedirs(os.path.join(ROOT, "practice"), exist_ok=True)
for i, (title, cells) in PARTS.items():
    head = ("md", f"# 분류편 1 · {i}부 — {title}\n캐릭터 × 인공지능 · 실습 노트북. 페이지: https://adminmrobo.github.io/character_x_ai_classify/01_unsupervised/p{i}.html\n\n"
                  "- Colab에서 위에서부터 차례로 실행하세요. GPU는 필요 없습니다.\n- 첫 셀의 `MY_FOLDER`에 내 그림 폴더(또는 zip)를 넣으면 내 그림으로, 비우면 연구실 그림 1,447장으로 실습합니다.\n"
                  "- 내 그림은 내 Colab 안에서만 처리되고 어디에도 올라가지 않습니다.")
    json.dump(nb([head, SETUP] + cells), open(os.path.join(ROOT, "practice", f"c1_p{i}.ipynb"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("notebooks", len(PARTS))
