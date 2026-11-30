# -*- coding: utf-8 -*-
"""분류편 0 · 그림 요청 꾸러미 (107장). python3 build/requests_c0.py
작화 선생님 설정 시트 1 + 표지 7 · 본문 20 · 개념 일러스트 11(패러디 2 포함) · 참고 갤러리 58(참고 그림 41 + 다시 그리기 17) · 직접 만들기 B 10"""
import os, sys, csv
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "build"))
from req_lib import Pack

P = Pack("c0", "분류편0 규칙으로가르기 — 캐릭터 × 인공지능", ROOT,
         "Mood: a drawing textbook — notebooks, a blackboard with blank formula boxes (no writing), rulers and calm cool colors; white or very light background.")
A = P.add
ALL = ["haru", "sia", "moa", "doctor", "fly", "bot"]

# 0. 작화 선생님 설정 시트 — 가장 먼저(이후 대화마다 teacher_sheet.png로 첨부)
A("il_01", 0, "설정 시트", "작화 선생님 설정 시트 — 앞·옆·뒤 전신과 표정 셋(새 인물, 분류 0·생성 0)", "16:9", "cel", [],
  "a clean character reference sheet of ONE new character on a white background: front view, side view and back view full body standing in a row, plus three head close-ups (gentle smile, thinking, slightly troubled 'something is off' look). Character: an adult woman in her late thirties, short dark navy bob haircut, one yellow pencil tucked behind her right ear, gray work shirt with rolled-up sleeves, dark straight trousers, brown shoes, a croquis sketchbook under her arm; calm warm eyes, slim normal adult build. She must NOT have white hair, round glasses or a round body. A small color palette strip at the bottom (color chips only, no text).")

# 표지 7 (픽셀)
A("cover_index", 0, "표지", "분류편 0 표지 — 칠판 앞 작화 선생님과 공식을 받아 적는 주판봇", "16:9", "pixel", ALL + ["teacher"],
  "a bright lab classroom corner: the Drawing Teacher stands by a big blackboard covered with blank boxes and arrows (no writing); AbaBot copies furiously into a notebook; Haru, Sia and Moa sit at desks with sketchbooks; the Fruit Fly carries a ruler; the Professor leans on the doorframe")
for i, s in enumerate([
    "three colored transparent boxes float above a table; picture cards drop into the box of their color; AbaBot checks each card with a magnifying glass and nods proudly",
    "Sia and Moa both pull the same picture card toward their own sorting box; AbaBot stands between them holding two rule cards",
    "Moa is half buried under an endlessly long scroll of rules rolling out of a machine; the Fruit Fly tries to roll it back",
    "the Fruit Fly carries a black-and-white picture card that fits into none of the three colored boxes; the boxes glow gray",
    "the Drawing Teacher looks at a drawing with a slightly troubled face while AbaBot waits with a pen and empty notebook; Haru watches from the side",
    "four small workbenches in the lab; Haru, Sia, Moa and the Fruit Fly each work at one; AbaBot rolls between them with a checklist"], 1):
    A(f"cover_p{i}", i, "표지", f"{i}부 표지" if i < 6 else "연습장 표지", "16:9", "pixel", ALL + ["teacher"] if i == 5 else ALL, s)

BODY = {
 1: [("규칙 한 줄 — 이러면 이렇다", ["haru", "teacher"], "the Drawing Teacher points at a blackboard with a single big arrow from a pink color swatch to a small portrait frame (no letters); Haru nods holding a notebook"),
     ("머리 영역의 색을 실제로 잰다", ["sia", "fly"], "Sia holds a large clear ruler-shaped color meter over the top part of a face drawing on a desk; a small glowing color swatch appears on the meter; the Fruit Fly reads it"),
     ("아무 규칙에도 안 맞으면 '모름'", ["bot", "moa"], "AbaBot drops a strange picture card into a gray tray marked only with a question-mark-shaped empty frame (no text); Moa watches curiously"),
     ("규칙의 장점 — 까닭이 바로 보인다", ["doctor", "haru"], "the Professor holds a picture card and a single rule card side by side, a glowing thread connecting the color swatch on the rule card to the hair in the picture; Haru smiles")],
 2: [("두 규칙이 같은 그림에 걸린다", ["sia", "moa"], "two overlapping colored transparent boxes on a table, one pink and one golden; a picture card sits exactly in the overlap; Sia and Moa both point at it"),
     ("먼저 볼 규칙 정하기", ["bot", "fly"], "AbaBot stacks three rule cards in a vertical tray, the Fruit Fly moves the golden card to the top of the stack"),
     ("더 구체적인 규칙을 먼저", ["teacher", "moa"], "the Drawing Teacher holds a narrow golden box above a wide pink box, showing the narrow one goes first; Moa takes notes"),
     ("순서를 바꾸면 판정이 바뀐다", ["sia", "haru"], "two identical piles of picture cards sorted into trays in two different ways side by side, one with many cards in the pink tray, one with many in the golden tray; Sia and Haru compare")],
 3: [("특징 다섯 × 값 넷 = 1,024가지", ["moa", "fly"], "a wall of small drawers, 4 columns repeated in a long row stretching far into the distance; Moa looks up at it amazed; the Fruit Fly flies along the row"),
     ("특징 하나가 늘면 네 배", ["bot", "doctor"], "the drawer wall suddenly multiplies into four walls behind it; AbaBot drops his notebook; the Professor raises an eyebrow"),
     ("규칙끼리 부딪칠 수 있는 짝", ["haru", "sia"], "many rule cards on a table connected to each other by thin red threads forming a dense web; Haru and Sia untangle it"),
     ("다 쓰지 못한 조합", ["moa", "teacher"], "a large grid of tiny squares on the floor where only a small corner is colored in; Moa holds an almost empty paint bucket; the Drawing Teacher points at the huge uncolored area")],
 4: [("규칙 상자 밖은 '모름'", ["fly", "haru"], "the Fruit Fly holds a black-and-white manga-style card that floats outside three colored boxes; Haru tilts her head"),
     ("상자를 넓히면 겹친다", ["sia", "bot"], "AbaBot stretches the pink box wider with both arms until it overlaps the golden and dark boxes; Sia warns him with a raised hand"),
     ("예외 규칙에 또 예외", ["moa", "fly"], "Moa adds a small extra box onto the side of a big box, and another tiny box onto that, like a growing chain; the Fruit Fly brings yet another strange card"),
     ("규칙은 출발점", ["doctor", "haru", "teacher"], "the Professor, Haru and the Drawing Teacher stand at a door that opens to a room full of picture piles; the rule boxes stay on a shelf behind them")],
 5: [("아는 것보다 말할 수 있는 것이 적다", ["teacher", "bot"], "the Drawing Teacher looks at a drawing with a slightly troubled expression, one hand on her chin; AbaBot waits with pen and an empty notebook"),
     ("규칙을 만드는 데 사람이 든다", ["teacher", "doctor"], "the Drawing Teacher sits at a desk piled high with rule cards to write, the Professor brings another stack; a clock on the wall (no numbers)"),
     ("예시 몇 장을 보여 주는 쪽이 빠르다", ["haru", "bot"], "Haru shows AbaBot a fan of six example picture cards of the same character in different poses; AbaBot's screen eyes light up"),
     ("패러디 고백 — 그리고 싶어요", ["haru", "bot"], "in the bright lab, AbaBot kneels on the floor with his head bowed and arms reaching forward toward Haru, who stands in front of him and smiles gently; seen from a slightly high wide angle; other members watch from far behind")],
}
for i, steps in BODY.items():
    for k, (alt, ch, sc) in enumerate(steps, 1):
        A(f"s{i}_{k}", i, "본문", alt, "16:9", "calm", ch, sc)
B = {
 1: [("s1_3", "'모름' 상자를 없애면", "remove the gray tray; AbaBot forces the strange card into the pink box instead.", "회색 상자가 사라졌나 · 이상한 카드가 분홍 상자에 들어갔나"),
     ("s1_4", "까닭을 잇는 실을 끊으면", "remove the glowing thread between the rule card and the picture.", "실이 사라졌나 · 박사와 하루는 그대로인가")],
 2: [("s2_1", "두 상자가 겹치지 않으면", "move the two boxes apart so they do not overlap; the card sits only in the golden box.", "겹침이 사라졌나 · 카드가 한 상자에만 있나"),
     ("s2_2", "순서를 거꾸로", "the Fruit Fly moves the golden card to the BOTTOM of the stack instead of the top.", "카드 순서가 바뀌었나")],
 3: [("s3_2", "특징이 줄면", "the drawer wall shrinks to one quarter of its size instead of multiplying.", "벽이 작아졌나 · 주판봇이 안도하나"),
     ("s3_4", "규칙을 넓게 쓰면", "large areas of the floor grid are now colored in, with some squares colored twice in mixed colors.", "칠한 면적이 늘었나 · 겹쳐 칠한 곳이 보이나")],
 4: [("s4_1", "컬러 카드라면", "the card the Fruit Fly holds is now a full-color picture and it fits inside the pink box.", "카드가 컬러가 됐나 · 상자 안에 들어갔나"),
     ("s4_2", "상자를 좁히면", "AbaBot squeezes the pink box smaller so it no longer overlaps any other box, and many cards fall outside it.", "겹침이 사라지고 밖으로 떨어진 카드가 늘었나")],
 5: [("s5_1", "선생님이 술술 설명한다면", "the Drawing Teacher now explains confidently with a big gesture and AbaBot's notebook is full of neat diagrams.", "선생님 표정이 바뀌었나 · 공책이 채워졌나"),
     ("s5_3", "예시가 한 장뿐이면", "Haru shows only ONE example card; AbaBot looks unsure.", "카드가 한 장인가 · 주판봇 표정")],
}
for i, lst in B.items():
    for n_, (a, alt, ch, chk) in enumerate(lst, 1):
        P.addB(f"m{i}_{n_}b", i, a, alt, ch, chk)
items = P.items; bs = [x for x in items if x.get("b_of")]; rest = [x for x in items if not x.get("b_of")]; out = []
for x in rest:
    out.append(x); out += [b for b in bs if b["b_of"] == x["key"]]
P.items = out

IL = [
 (1, "작화 선생님이 칠판에 공식을 쓰고 주판봇이 받아 적는 장면", ["teacher", "bot"], "the Drawing Teacher draws simple proportion guide lines of a standing figure on a blackboard (head units as stacked ovals, no numbers or letters); AbaBot copies them into a notebook at top speed"),
 (2, "시아와 모아가 같은 그림 카드를 서로 자기 상자에 넣으려는 장면", ["sia", "moa"], "Sia and Moa playfully tug the same picture card toward their own sorting trays"),
 (3, "모아가 끝없이 길어지는 규칙표 두루마리에 파묻히는 장면", ["moa"], "Moa sits on the floor half buried in an endless paper scroll of blank table rows spilling out of a cabinet"),
 (4, "초파리가 어느 상자에도 들어가지 않는 흑백 그림 카드를 들고 오는 장면", ["fly"], "the Fruit Fly carries a black-and-white card past three glowing colored boxes that all reject it"),
 (5, "패러디 장면 — 연구실 바닥에 무릎 꿇은 주판봇과 조수 하루(전신)", ["bot", "haru", "sia", "moa", "doctor", "fly"], "wide high-angle view of the bright lab: AbaBot kneels on the floor in the center, head bowed, reaching toward Haru who stands before him with a gentle smile; Sia, Moa, the Professor and the Fruit Fly stand in a loose circle far behind, surprised; sunlight from tall windows"),
 (5, "패러디 장면 — 주판봇의 얼굴 가까이", ["bot"], "close-up of AbaBot's CRT screen face looking up, pixel eyes trembling with big pixel tears, determined; soft light from above"),
 (5, "작화 선생님이 '어딘가 이상해' 하며 그림을 들여다보는 장면", ["teacher"], "the Drawing Teacher holds up a drawing to the window light, squinting thoughtfully"),
 (6, "연구실 작업대 네 곳에서 하루·시아·모아·초파리가 각자 작업하는 장면", ["haru", "sia", "moa", "fly"], "four workbenches: Haru adjusts sliders on a rule machine, Sia untangles colored boxes, Moa counts drawers, the Fruit Fly studies strange cards with a loupe"),
 (0, "고정 장면 ① 연구실 단체 사진 — 분류편 0판", ALL + ["teacher"], "a group photo in the lab: Haru in the center, Sia and Moa beside her, the Professor and the Drawing Teacher behind, the Fruit Fly on Haru's shoulder, AbaBot in front holding a notebook; white background with faint graph-paper lines"),
 (0, "고정 장면 ② 주판봇의 작업대 — 분류편 0판", ["bot"], "AbaBot's workbench seen from the front: an abacus, a thick notebook full of blank boxes and arrows, three small colored transparent boxes, a magnifying glass; AbaBot leans on it proudly"),
 (0, "시리즈 첫 장면 — 하루와 주판봇이 처음 만나는 연구실 문 앞", ["haru", "bot"], "Haru opens the lab door and finds AbaBot standing nervously outside holding a stack of notebooks"),
]
for j, (part, alt, ch, sc) in enumerate(IL, 2):
    A(f"il_{j:02d}", part, "개념 일러스트", alt, "16:9", "calm", ch, sc)

KEY = ("공부", "필기", "책상", "수업", "칠판", "노트", "울", "눈물", "외치", "감정", "무릎", "밤")
def prefer(r, m):
    fam = any("유명 작품" in f for f in (r.get("flags") or []))
    txt = " ".join(str(r.get(k, "")) for k in ("summary", "pose", "expression", "background", "composition"))
    return 2 * sum(k in txt for k in KEY) + ("구도" in (r.get("use") or [])) - 5 * fam
picks = P.pick_refs(41, prefer, no_famous=True)
if len(picks) < 41:   # 새 후보가 모자라면 생성 1에서 쓰고 눈으로 확인한 참고 그림을 다시 쓴다(다른 트랙)
    picks = P.pick_refs(41, prefer, reuse_from=("g1",))
P.add_gallery(picks, [1, 2, 3, 4, 5, 6], "Keep the reference's own art style as described above.")
lab = list(csv.DictReader(open("/home/claude/character_x_ai/data/ahnboat_dataset/labels.csv", encoding="utf-8-sig")))
src = [r["file"] for r in lab if r["kind"] in ("sheet", "scene") and r["character"] in ("haru", "sia", "doctor")]
NREM = 58 - len(picks)
rem = src[5::max(1, len(src) // NREM)][:NREM]
P.add_remakes(rem, [1, 2, 3, 4, 5, 6], ["calm", "rough", "watercolor", "flat", "manga_bw", "retro80"], "교본 삽화 화풍으로")

if __name__ == "__main__":
    zp, nconv, cnt = P.make("/home/claude/request_zips")
    print(len(P.items), nconv, cnt, zp)
