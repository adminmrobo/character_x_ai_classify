# -*- coding: utf-8 -*-
"""분류편 0 · 새 5부(주변이 바뀌면 규칙이 무너진다) 그림 요청 꾸러미 — 표지 1 + 본문 4. python3 build/requests_c0p5.py
받은 그림은 assets/img/c0/에 같은 이름으로 넣고, content_c0.py의 5부 cover와 content_c0_p5.py의 img 키를 바꾼다."""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "build"))
from req_lib import Pack

P = Pack("c0p5", "분류편0 5부추가 주변이바뀌면 — 캐릭터 × 인공지능", ROOT,
         "Mood: a drawing textbook — notebooks, a blackboard with blank formula boxes (no writing), rulers and calm cool colors; white or very light background.")
A = P.add
ALL = ["haru", "sia", "moa", "doctor", "fly", "bot"]
A("cover_p5n", 5, "표지", "5부 표지 — 노을빛 창가에서 같은 사진 카드가 다른 상자로 들어간다", "16:9", "pixel", ALL,
  "a bright lab by a big window at sunset: warm orange light pours over a sorting table with three colored transparent boxes; Sia holds up a photo card of herself that is glowing yellowish and drifting into the golden box instead of the dark one; Haru looks surprised; AbaBot points at a rule card; the Fruit Fly checks the window light with a small color meter; the Professor watches with arms crossed")
BODY = [
 ("두 방향으로 세기 — '붉으면 하루'와 '하루면 붉다'", ["haru", "fly"], "two stacks of picture cards on a desk: Haru sorts cards by person into three trays, while the Fruit Fly sorts the same cards by a pink color swatch into one big tray that also contains some beige-haired cards; both compare the trays"),
 ("사진 묶음에 모아가 드물면", ["moa", "bot"], "a large basket filled almost entirely with pink-haired picture cards and only two beige-haired cards; AbaBot proudly pulls out four cards marked by a golden sticker, and Moa is surprised that only one of them shows her"),
 ("조명이 바뀌면 숫자가 움직인다", ["sia", "fly"], "the same portrait card of Sia shown twice side by side, once under cool white lab light and once under warm sunset window light that tints it yellow-orange; the Fruit Fly holds a color meter over each card showing a different glowing swatch"),
 ("노란 점 몇 개로 판정을 뒤집는다", ["bot", "haru"], "AbaBot carefully dots a few tiny yellow stickers onto the pink hair of a large Haru portrait card; a judging machine with three colored lamps lights the golden lamp; the real Haru stands next to it with hands on hips, clearly still herself"),
]
for k, (alt, ch, sc) in enumerate(BODY, 1):
    A(f"s5n_{k}", 5, "본문", alt, "16:9", "cel", ch, sc)

if __name__ == "__main__":
    zp, nconv, cnt = P.make("/home/claude/request_zips")
    print(len(P.items), nconv, cnt, zp)
