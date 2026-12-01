"""분류편 4 자료: python3 build/make_c4_data.py → assets/js/c4_data.js, practice/data/c4_batch.csv
검수 시험 묶음 80장 = 생성 에이전트(생성 4)가 보낸 그림이라고 보고, 이름표('하루를 그렸습니다')가 붙어 온다.
- 정상 56: 분류 2 시험 그림, 붙어 온 이름표 = 실제 인물
- 인물 틀림 8: 분류 2 시험 그림, 붙어 온 이름표 ≠ 실제 인물
- 외부 그림 8: 참고 그림(우리 인물 아님) — 원본은 싣지 않고 숫자와 모자이크 카드 번호만
- 겹침 8: 정상 그림 8장의 거의 같은 사본(축 하나에 0.05를 더함)
도구 계산(판별기·검출기·이웃 찾기)은 분류 2 가중치로 페이지 안에서 한다."""
import os, json, csv
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.loads(open(os.path.join(ROOT, "assets/js/c2_data.js")).read().split("var C2=", 1)[1].rstrip().rstrip(";"))
Z = np.array(D["z"]); y = np.array(D["y"]); te = np.array(D["te"]) == 1; ZR = np.array(D["refs"]["z"])
r = np.random.default_rng(44)
TE = np.where(te)[0]; pick = r.permutation(TE)[:64]
rows = []
for k, i in enumerate(pick):
    if k < 56: rows.append(dict(src="a", idx=int(i), claimed=int(y[i]), kind="ok", dup_of=-1))
    else:
        c = int(r.choice([c for c in range(7) if c != y[i]])); rows.append(dict(src="a", idx=int(i), claimed=c, kind="wrong", dup_of=-1))
for i in r.permutation(len(ZR))[:8]: rows.append(dict(src="r", idx=int(i), claimed=int(r.integers(0, 4)), kind="ext", dup_of=-1))
for k, j in enumerate(r.permutation(56)[:8]):
    rows.append(dict(src="a", idx=rows[j]["idx"], claimed=rows[j]["claimed"], kind="dup", dup_of=int(j), ax=int(k % 16)))
order = r.permutation(len(rows)); old2new = {int(o): n for n, o in enumerate(order)}
B = [rows[o] for o in order]
for b in B:
    if b["dup_of"] >= 0: b["dup_of"] = old2new[b["dup_of"]]
    b.setdefault("ax", -1)
def zof(b): z = (Z if b["src"] == "a" else ZR)[b["idx"]].copy(); z[b["ax"]] += 0.05 if b["ax"] >= 0 else 0; return z
ZB = np.array([zof(b) for b in B])
for b, z in zip(B, ZB): b["z"] = [round(float(v), 3) for v in z]
open(os.path.join(ROOT, "assets/js/c4_data.js"), "w").write("/* 분류편 4 자료 — build/make_c4_data.py로 생성(검수 시험 묶음 80장) */\nvar C4=" + json.dumps(dict(batch=B), ensure_ascii=False, separators=(",", ":")) + ";\n")
with open(os.path.join(ROOT, "practice/data/c4_batch.csv"), "w", newline="") as f:
    w = csv.writer(f); w.writerow(["no", "src", "idx", "claimed", "kind", "dup_of", "ax"])
    for n, b in enumerate(B): w.writerow([n, b["src"], b["idx"], b["claimed"], b["kind"], b["dup_of"], b["ax"]])
print({k: sum(b["kind"] == k for b in B) for k in ("ok", "wrong", "ext", "dup")})
