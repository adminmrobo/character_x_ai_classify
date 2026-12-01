# -*- coding: utf-8 -*-
"""분류편 5 · 그림 요청 꾸러미 (107장). python3 build/requests_c5.py
참고 갤러리는 모두 참고 그림으로(52장)"""
import os, sys, csv
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "build"))
from req_lib import Pack
from requests_c5_scenes import MOOD, STYLE, COVERS, BODY, B, IL, KEYS
P = Pack("c5", "분류편5 자기판정 — 캐릭터 × 인공지능", ROOT, MOOD)
A = P.add
ALL = ["haru", "sia", "moa", "doctor", "fly", "bot"]
for key, part, alt, chars, scene in COVERS:
    A(key, part, "표지", alt, "16:9", "pixel", chars, scene)
for i, steps in BODY.items():
    for k, (alt, ch, sc) in enumerate(steps, 1):
        A(f"s{i}_{k}", i, "본문", alt, "16:9", STYLE, ch, sc)
for i, lst in B.items():
    for n_, (a, alt, ch, chk) in enumerate(lst, 1):
        P.addB(f"m{i}_{n_}b", i, a, alt, ch, chk)
items = P.items; bs = [x for x in items if x.get("b_of")]; rest = [x for x in items if not x.get("b_of")]; out = []
for x in rest:
    out.append(x); out += [b for b in bs if b["b_of"] == x["key"]]
P.items = out
for j, (part, alt, ch, sc) in enumerate(IL, 1):
    A(f"il_{j:02d}", part, "개념 일러스트", alt, "16:9", STYLE, ch, sc)
def prefer(r, m):
    txt = " ".join(str(r.get(k, "")) for k in ("summary", "pose", "expression", "background", "composition", "style"))
    return 2 * sum(k in txt for k in KEYS) + ("구도" in (r.get("use") or []))
picks = P.pick_refs(52, prefer)
if len(picks) < 52:
    picks = P.pick_refs(52, prefer, reuse_from=("g0", "g1", "g2", "g3", "g4"))
P.add_gallery(picks, [1,2,3,4,5,6,7], "Keep the reference's own art style as described above.")
NREM = 52 - len(picks)
if NREM > 0:
    lab = list(csv.DictReader(open("/home/claude/character_x_ai/data/ahnboat_dataset/labels.csv", encoding="utf-8-sig")))
    src = [r["file"] for r in lab if r["kind"] in ("sheet", "expression")]
    P.add_remakes(src[3::max(1, len(src) // NREM)][:NREM], [1,2,3,4,5,6,7], ["watercolor", "retro80", "manga_bw", "flat", "gloss"], "화풍 바꾸기")
if __name__ == "__main__":
    zp, nconv, cnt = P.make("/home/claude/request_zips")
    print(len(P.items), nconv, cnt, zp)
