# -*- coding: utf-8 -*-
"""분류편 1 · 실습 도구 (노트북이 불러 쓰는 원본)
내 폴더의 그림(또는 연구실 그림 1,447장)을 숫자로 바꾸고, 지문으로 같은 그림을 찾고, 무리 짓고, 축을 줄이고, 튀는 그림을 찾는다.
페이지와 같은 계산 방식: 지문 dHash 64비트(거의 같음 ≤ 6), ResNet-50 특징 2,048개, k-평균(LCG 난수·k-means++), 주성분, 이상 점수(주성분 32축 복원 오차·가까운 5장 거리)."""
import os, glob
import numpy as np
from PIL import Image

EXT = (".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp")


def list_images(folder):
    fs = [f for f in sorted(glob.glob(os.path.join(folder, "**", "*"), recursive=True)) if f.lower().endswith(EXT)]
    return fs


def load(f, size=None):
    im = Image.open(f)
    if im.mode in ("RGBA", "LA", "P"):
        im = im.convert("RGBA"); bg = Image.new("RGBA", im.size, "white"); bg.alpha_composite(im); im = bg
    im = im.convert("RGB")
    return im.resize((size, size), Image.BOX) if size else im


# ---------- 1부: 그림 = 숫자의 표
def pixel_features(files, size=32):
    """그림을 size×size로 줄여 숫자를 한 줄로 늘어놓는다(0~1)"""
    return np.array([np.asarray(load(f, size), dtype=np.float32).reshape(-1) / 255 for f in files])


def resnet_features(files, batch=32, weights=None):
    """ImageNet으로 미리 학습된 ResNet-50의 특징 2,048개. weights: 로컬 가중치 파일(없으면 인터넷에서 받음)"""
    import torch, timm
    m = timm.create_model("resnet50.a1_in1k", pretrained=weights is None, num_classes=0)
    if weights:
        sd = torch.load(weights, map_location="cpu"); sd = {k: v for k, v in sd.items() if not k.startswith("fc.")}
        m.load_state_dict(sd, strict=False)
    m.eval()
    mean = np.array([0.485, 0.456, 0.406], np.float32); std = np.array([0.229, 0.224, 0.225], np.float32)
    out = []
    with torch.no_grad():
        for i in range(0, len(files), batch):
            x = np.stack([(np.asarray(load(f, 224), np.float32) / 255 - mean) / std for f in files[i:i + batch]]).transpose(0, 3, 1, 2)
            out.append(m(torch.from_numpy(x)).numpy())
    return np.concatenate(out)


# ---------- 2부: 지문
def dhash(f, n=8):
    g = np.asarray(load(f).convert("L").resize((n + 1, n), Image.BOX), dtype=np.int16)
    bits = (g[:, 1:] > g[:, :-1]).reshape(-1)
    return int("".join("1" if b else "0" for b in bits), 2)


def hamming(a, b):
    return bin(a ^ b).count("1")


def find_dups(hashes, th=6):
    """지문 차이가 th 이하인 짝"""
    return [(i, j, hamming(hashes[i], hashes[j])) for i in range(len(hashes)) for j in range(i + 1, len(hashes)) if hamming(hashes[i], hashes[j]) <= th]


# ---------- 3부: k-평균 (페이지와 같은 난수)
class LCG:
    def __init__(self, seed):
        self.s = (seed & 0xFFFFFFFF) or 1

    def __call__(self):
        self.s = (self.s * 1664525 + 1013904223) & 0xFFFFFFFF
        return self.s / 4294967296


def dist2(F, C):
    return np.maximum((F ** 2).sum(1)[:, None] + (C ** 2).sum(1)[None] - 2 * F @ C.T, 0)


def kmeans(F, k, seed=7, iters=100):
    """돌려줌: 무리 번호, 깃발(중심), 거리 제곱 합 J, 반복 수"""
    F = np.asarray(F, np.float64); n = len(F); r = LCG(seed)
    cs = [F[int(r() * n)].copy()]
    while len(cs) < k:
        D = np.min([((F - c) ** 2).sum(1) for c in cs], 0)
        x = r() * D.sum(); i = 0
        while True:
            x -= D[i]
            if not (x > 0 and i < n - 1):
                break
            i += 1
        cs.append(F[i].copy())
    C = np.array(cs)
    for it in range(1, iters + 1):
        d = dist2(F, C); a = d.argmin(1)
        nx = np.array([F[a == q].mean(0) if (a == q).any() else C[q] for q in range(k)])
        moved = ((nx - C) ** 2).sum(1).max() > 1e-10; C = nx
        if not moved:
            break
    d = dist2(F, C); a = d.argmin(1)
    return a, C, float(d.min(1).sum()), it


def representatives(F, a, C):
    """무리마다 깃발에 가장 가까운 그림 번호"""
    return [int(np.where(a == q)[0][((F[a == q] - C[q]) ** 2).sum(1).argmin()]) if (a == q).any() else -1 for q in range(len(C))]


# ---------- 4부: 축 줄이기
def pca(F, k=16):
    mu = F.mean(0); U, S, Vt = np.linalg.svd(F - mu, full_matrices=False)
    comp = Vt[:k]
    for i in range(k):
        if comp[i, np.argmax(np.abs(comp[i]))] < 0:
            comp[i] = -comp[i]
    return mu, comp, (S ** 2 / (S ** 2).sum())[:k], (F - mu) @ comp.T


# ---------- 5부: 이상 점수
def anomaly_scores(normal, test, k=32, nn=5):
    """정상(normal)으로 배운 주성분 k축 복원 오차와 가까운 nn장 평균 거리"""
    mu, comp, _, _ = pca(normal, min(k, len(normal) - 1))
    rec = np.linalg.norm((test - mu) - ((test - mu) @ comp.T) @ comp, axis=1)
    d2 = (test ** 2).sum(1)[:, None] + (normal ** 2).sum(1)[None] - 2 * test @ normal.T   # 메모리를 아끼는 거리 계산
    d = np.sqrt(np.maximum(d2, 0))
    d[d < 1e-4] = np.inf          # 시험 그림이 정상 묶음에도 들어 있으면 자기 자신과의 거리(0)는 뺀다
    d.sort(1)
    knn = d[:, :nn].mean(1)
    return rec, knn


def auroc(score, y):
    """y=1(튀는 쪽)이 y=0보다 점수가 높을 확률. 0.5는 동전 던지기, 1.0은 완벽"""
    s1, s0 = score[y == 1], score[y == 0]
    return float(((s1[:, None] > s0[None]).sum() + 0.5 * (s1[:, None] == s0[None]).sum()) / (len(s1) * len(s0)))


# ---------- 7부: 이름 붙이기와 일치도
def cohen_kappa(a, b):
    a, b = np.asarray(a), np.asarray(b); cats = sorted(set(a) | set(b))
    po = (a == b).mean(); pe = sum((a == c).mean() * (b == c).mean() for c in cats)
    return float((po - pe) / (1 - pe)) if pe < 1 else 1.0


# ---------- 보기
def montage(files, cols=8, size=96, caps=None):
    import matplotlib.pyplot as plt
    rows = max(1, (len(files) + cols - 1) // cols)
    fig, ax = plt.subplots(rows, cols, figsize=(cols * 1.3, rows * 1.5)); ax = np.atleast_1d(ax).reshape(-1)
    for i, a in enumerate(ax):
        a.axis("off")
        if i < len(files):
            a.imshow(load(files[i], size))
            if caps:
                a.set_title(caps[i], fontsize=7)
    plt.tight_layout(); plt.show()


def map3d(P, color, names, title="", files=None):
    import plotly.express as px
    fig = px.scatter_3d(x=P[:, 0], y=P[:, 1], z=P[:, 2], color=[str(c) for c in color], hover_name=names, opacity=0.75, height=520, title=title,
                        labels={"x": "축 1", "y": "축 2", "z": "축 3"})
    fig.update_traces(marker_size=3); fig.show()
