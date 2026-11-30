# -*- coding: utf-8 -*-
"""분류편 1 · 그림 요청 꾸러미 (109장). python3 build/requests_c1.py
표지 9 · 본문 28 · 개념 일러스트 10 · 참고 갤러리 48(참고 그림 34 + 연구실 그림 다시 그리기 14) · 직접 만들기 B 14
본문 그림의 프롬프트는 페이지 '직접 만들어 보기'의 A 프롬프트로 그대로 쓰인다."""
import os, sys, csv
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "build"))
from req_lib import Pack

P = Pack("c1", "분류편1 모아서정리하기 — 캐릭터 × 인공지능", ROOT,
         "Mood: the classifying track — field-guide cards, sorting trays, an inspection desk, calm cool colors; white or very light background.")
A = P.add
ALL = ["haru", "sia", "moa", "doctor", "fly", "bot"]

# ---------------- 표지 9 (픽셀)
A("cover_track", 0, "표지", "분류편 트랙 표지 — 연구실 검수대 위 그림 카드가 분류 상자 여섯 개로 나뉘어 들어가는 장면", "16:9", "pixel", ALL,
  "a long inspection desk in the lab; hundreds of tiny picture cards fly from a messy pile on the left into six neat sorting trays on the right; Haru leads, Sia and Moa hold trays, the Professor watches with arms crossed, the Fruit Fly hovers with a magnifying glass, AbaBot carries a stack of cards")
A("cover_index", 0, "표지", "분류편 1 표지 — 이름표 없는 그림 카드 더미 앞에 선 연구실 사람들", "16:9", "pixel", ALL,
  "a huge pile of blank-backed picture cards (no labels) in the middle of the lab floor; Haru, Sia and Moa look at it puzzled, the Fruit Fly lands on top of the pile, AbaBot tries to carry the whole pile at once and wobbles, the Professor holds an empty clipboard")
for i, s in enumerate([
    "AbaBot opens one picture card and the picture turns into a glowing grid of tiny colored squares floating above it; Sia counts the squares with a pointer",
    "the Fruit Fly stamps a small round seal on each picture card; two cards with the same seal glow and snap together; Moa puts the extra copy into a box",
    "twelve small colored flags stand on the lab floor and picture cards slide across the floor toward the nearest flag; Haru plants a new flag",
    "a big cloud of glowing dots is pressed flat by a large glass plate held by the Professor and Sia; the flattened dots project as a tidy shadow map on the floor",
    "most picture cards sit calmly in neat rows while a few cards glow red and float away; the Fruit Fly catches one red card, Haru marks the others with a flag",
    "Haru cuts a picture card in half; Sia and Moa hold the two halves apart and try to match them, AbaBot covers part of another card with a sticky note",
    "the three judges stick blank name tags on sorting trays and point in different directions, arguing cheerfully; the Professor stands between them as referee"], 1):
    A(f"cover_p{i}", i, "표지", f"{i}부 표지", "16:9", "pixel", ALL if i in (1, 7) else ["haru", "sia", "moa", "doctor", "fly", "bot"], s)

# ---------------- 본문 28 (부마다 4장, 단계 그림)
BODY = {
 1: [("그림을 확대하면 작은 색 네모가 보인다", ["sia", "fly"], "Sia holds a giant magnifying glass over a large drawing of a flower on an easel; inside the lens the drawing becomes clearly visible square color tiles; the Fruit Fly sits on the rim of the lens"),
     ("두 픽셀 옮겼을 뿐인데 모든 점이 어긋난다", ["moa", "bot"], "two identical transparent drawings of a cat face laid on top of each other on a light box, the top one shifted slightly to the right; AbaBot looks confused because every tiny square is now mismatched; Moa slides the sheet with one finger"),
     ("미리 배운 눈은 모양과 종류를 본다", ["doctor", "haru"], "the Professor puts on Haru a pair of large brass goggles with many small lenses; through the goggles, cards of drawings appear tagged with simple glowing shape icons (circle, ear shape, wheel) instead of colors"),
     ("두 지도 — 밝기로 모인 지도와 종류로 모인 지도", ["sia", "moa"], "two big floor maps side by side: on the left the picture cards are lined up from dark to bright like a gradient; on the right the cards form groups of similar kinds (people, animals, robots); Sia stands on the left map, Moa on the right, comparing")],
 2: [("그림을 작게 줄여 지문을 만든다", ["fly", "haru"], "the Fruit Fly feeds a large drawing into a small brass machine; out of the other side comes a tiny 8-by-8 checkerboard of black and white squares like a fingerprint; Haru holds the result with tweezers"),
     ("같은 그림, 거의 같은 그림, 다른 그림", ["moa", "sia"], "three pairs of picture cards on a desk: an identical pair glowing green, a pair differing only in brightness glowing yellow, and a completely different pair glowing gray; Moa sorts them, Sia checks with a loupe"),
     ("기준이 너무 엄하면 놓치고, 너무 느슨하면 다른 그림까지 지운다", ["bot", "doctor"], "AbaBot turns a large dial on a sieve machine: at one end of the dial almost nothing falls through, at the other end even different pictures fall into the trash bin; the Professor raises a hand to stop at the middle"),
     ("지운 뒤 남은 그림 더미", ["haru", "sia", "moa"], "a tall pile of picture cards next to a slightly lower tidy pile and a small box of removed duplicates; Haru, Sia and Moa high-five")],
 3: [("가까운 그림은 닮은 그림", ["sia", "fly"], "picture cards scattered on a large floor grid; Sia stretches a measuring tape between two similar cards that lie close together, while two very different cards lie far apart; the Fruit Fly flies along the tape"),
     ("깃발 꽂기 → 모이기 → 깃발 옮기기", ["haru", "moa", "bot"], "three-panel layout without borders: Haru plants three colored flags; picture cards slide to the nearest flag; Moa and AbaBot carry each flag to the middle of its group"),
     ("무리 수 고르기 — 팔꿈치처럼 꺾이는 곳", ["doctor", "sia"], "the Professor and Sia look at a big wooden staircase-shaped bar model where each step is lower than the last, steep at first and almost flat later; Sia points at the bend like an elbow"),
     ("무리마다 대표 그림 한 장", ["moa", "haru"], "twelve small piles of cards each with a colored flag; on top of each pile one card stands upright in a little frame as the representative; Moa and Haru place the frames")],
 4: [("특징이 너무 많으면 지도가 안 그려진다", ["bot", "fly"], "AbaBot is tangled in hundreds of thin colored threads, each thread pulling in a different direction; the Fruit Fly tries to pull out just three threads"),
     ("가장 넓게 퍼진 방향", ["sia", "doctor"], "an elongated cloud of glowing dots like a rugby ball floats in the lab; Sia lays a long glowing rod along its longest direction; the Professor lays a shorter rod across it"),
     ("몇 축이면 충분한가", ["haru", "moa"], "Haru stacks colored glass plates one by one into a frame; each new plate adds less color than the previous; Moa watches the frame become nearly full after a few plates"),
     ("축을 따라가며 뜻 읽기", ["sia", "fly"], "a long rail on the floor with picture cards placed along it, dark and detailed cards at the left end changing to bright and simple cards at the right end; Sia walks along the rail reading the cards, the Fruit Fly takes notes")],
 5: [("정상을 먼저 배운다", ["haru", "doctor"], "Haru and the Professor look through a big photo album filled with the lab's own character drawings, all calm and consistent; a warm lamp lights the album"),
     ("이상 점수 — 다시 그려 보고 차이 재기", ["moa", "bot"], "AbaBot redraws a card from memory on a small easel; next to it the original card; Moa holds a ruler between them; for an unusual card the redrawn version is very blurry and the ruler gap is wide"),
     ("채점 — 두 더미가 얼마나 잘 갈리나", ["sia", "fly"], "two piles of cards on a long seesaw-like scale: normal cards on one side, unusual cards on the other, most of them separated but a few overlapping in the middle; Sia and the Fruit Fly count the overlaps"),
     ("멀다고 다 위반은 아니다", ["doctor", "haru", "moa"], "a few red-glowing far-away cards on a table: when turned over, some are just a different art style (a watercolor flower, a pixel robot) and are fine; the Professor shakes his head, Haru and Moa put the harmless ones back")],
 6: [("가리고 맞히기", ["haru", "fly"], "Haru covers part of a drawing with sticky notes; the Fruit Fly guesses what is under the notes by drawing on a small notepad"),
     ("같은 그림의 두 조각", ["sia", "moa"], "Sia and Moa each hold a cropped piece of the same drawing (one zoomed, one color-shifted) and check whether they come from the same picture; matching pieces click together with a soft glow"),
     ("스스로 배운 눈으로 다시 무리 짓기", ["haru", "bot"], "AbaBot wears the brass goggles again, now with a new extra lens added by Haru; the card groups on the floor become tighter and neater"),
     ("큰 모델이 실제로 하는 일", ["doctor", "sia", "moa"], "a huge library-like room filled with millions of tiny cards; a giant friendly brass machine reads them all; the Professor explains to Sia and Moa standing small in front of it")],
 7: [("무리 판을 보고 이름 붙이기", ["haru", "judges"], "twelve corkboards each pinned with a group of picture cards; the three judges stand in front of them holding blank name tags; Haru points at one board"),
     ("사람마다 붙인 이름이 다르다", ["judges", "doctor"], "the three judges stick three different blank tags on the same board and argue cheerfully; the Professor counts how many tags agree with tally marks drawn as dots"),
     ("헷갈리는 그림만 사람에게 묻는다", ["fly", "sia"], "the Fruit Fly brings only two puzzling cards (half like one group, half like another) to Sia's desk, leaving the clear cards on the boards; Sia thinks with a pencil on her chin"),
     ("이름표가 생겼다 — 다음은 지도학습", ["haru", "sia", "moa", "doctor"], "the boards now all have name tags (blank colored tags, no writing); Haru opens a door leading to the next room with a large teaching blackboard; Sia, Moa and the Professor follow")],
}
for i, steps in BODY.items():
    for k, (alt, ch, sc) in enumerate(steps, 1):
        A(f"s{i}_{k}", i, "본문", alt, "16:9", "calm", ch, sc)
    # 직접 만들기 B: 부마다 2장 (원리 하나만 바꾼 비교)
B = {
 1: [("s1_1", "확대하지 않으면 네모가 보이지 않는다", "Sia removes the magnifying glass, so the drawing looks smooth with no visible square tiles.", "네모가 사라졌나 · 같은 꽃 그림인가 · 시아 외형 그대로인가"),
     ("s1_4", "두 지도를 바꾸어 놓기", "swap the two floor maps: the gradient map is now on the right and the grouped map on the left.", "두 지도의 배치가 바뀌었나 · 카드 수가 같은가 · 시아·모아 자리는 그대로인가")],
 2: [("s2_3", "다이얼을 끝까지 느슨하게", "AbaBot has turned the dial all the way to the loose end, and many different pictures are falling into the trash bin.", "다른 그림까지 버려지나 · 박사가 놀라는가 · 기계 모양은 그대로인가"),
     ("s2_2", "거의 같은 쌍이 다른 쌍으로", "the middle pair (differing only in brightness) now glows gray like the completely different pair.", "가운데 쌍 색이 바뀌었나 · 나머지 두 쌍은 그대로인가")],
 3: [("s3_2", "깃발을 옮기지 않으면", "in the third panel the flags stay where they were planted instead of moving to the middle of their groups.", "깃발이 그대로인가 · 카드 무리 모양이 어색해 보이나"),
     ("s3_4", "대표 그림 없이", "remove the upright representative frames; the piles have only flags.", "대표 그림이 빠졌나 · 깃발과 더미는 그대로인가")],
 4: [("s4_2", "짧은 방향에 긴 막대를", "the long glowing rod is now laid across the shortest direction of the dot cloud.", "막대 방향이 바뀌었나 · 점구름 모양은 그대로인가"),
     ("s4_3", "판이 모두 같은 양이면", "every glass plate adds the same amount of color.", "판마다 색이 같은가 · 하루·모아 외형 그대로인가")],
 5: [("s5_4", "다른 화풍을 모두 버리면", "the Professor throws all far-away cards into the trash, including the harmless watercolor and pixel cards.", "무해한 그림까지 버려지나 · 인물 표정이 바뀌었나"),
     ("s5_3", "두 더미가 완전히 섞이면", "the normal and unusual cards are fully mixed on both sides of the scale.", "섞였나 · 저울 모양은 그대로인가")],
 6: [("s6_1", "가리는 곳을 더 크게", "almost the whole drawing is covered with sticky notes; only a small corner is visible.", "가린 부분이 커졌나 · 초파리가 더 어려워하나"),
     ("s6_2", "다른 그림의 두 조각", "Sia's piece and Moa's piece now come from two different drawings and do not fit.", "조각이 맞지 않나 · 빛남이 사라졌나")],
 7: [("s7_2", "모두 같은 이름표", "all three judges stick the same blank tag color on the board and nod in agreement.", "이름표 색이 같아졌나 · 박사가 웃나"),
     ("s7_3", "헷갈리는 그림 없이 모두 묻기", "the Fruit Fly brings a huge pile of every card to Sia's desk.", "카드 더미가 커졌나 · 시아가 지쳐 보이나")],
}
for i, lst in B.items():
    for n, (a, alt, ch, chk) in enumerate(lst, 1):
        P.addB(f"m{i}_{n}b", i, a, alt, ch, chk)
# B는 짝 A 바로 뒤로 옮긴다
items = P.items; bs = [x for x in items if x.get("b_of")]; rest = [x for x in items if not x.get("b_of")]; out = []
for x in rest:
    out.append(x); out += [b for b in bs if b["b_of"] == x["key"]]
P.items = out

# ---------------- 개념 일러스트 10 (부마다 1 + 고정 장면 2 + 1부 하나 더)
IL = [
 (1, "주판봇이 그림 더미를 한 장씩 손으로 나르다 지친 모습", ["bot", "fly"], "AbaBot carries picture cards one by one across a huge lab, sweating, with a mountain of cards still waiting; the Fruit Fly offers a small cart"),
 (1, "그림이 숫자 표로 바뀌는 장면", ["haru"], "a drawing of Haru's own face on a sheet slowly dissolves from left to right into a neat grid of small colored tiles that float upward like confetti; Haru watches in wonder"),
 (2, "초파리가 그림마다 도장(지문)을 찍는 장면", ["fly", "moa"], "the Fruit Fly with a rubber stamp jumps from card to card on a conveyor; Moa catches the stamped cards"),
 (3, "연구실 바닥에 깃발 열두 개를 꽂고 그림 카드가 모여드는 장면", ["haru", "sia", "moa"], "a high view of the lab floor with twelve colored flags; thousands of tiny cards stream toward the flags like flocks of birds; Haru, Sia and Moa stand among them"),
 (4, "커다란 점구름을 납작한 판에 눌러 비추는 장면", ["sia", "doctor"], "a giant glowing dot cloud above a projector table casts a flat colorful shadow map on the wall; Sia and the Professor adjust the projector"),
 (5, "초파리가 붉게 빛나는 카드 몇 장을 집어 드는 장면", ["fly"], "the Fruit Fly lifts three red-glowing cards out of a calm sea of normal cards"),
 (6, "하루가 그림을 반으로 잘라 두 조각을 맞추는 장면", ["haru"], "Haru sits at a desk with scissors, matching pairs of cut drawing pieces like a puzzle"),
 (7, "X1·X2·X3가 무리 카드에 이름표를 붙이며 의견이 갈리는 장면", ["judges"], "the three judges pull the same sorting tray in three directions, each holding a different blank name tag"),
 (0, "고정 장면 ① 연구실 단체 사진 — 분류편 1판", ALL, "a group photo in the lab: Haru in the center, Sia and Moa beside her, the Professor behind, the Fruit Fly on Haru's shoulder, AbaBot in front; everyone holds a sorting tray; white background with faint graph-paper lines"),
 (0, "고정 장면 ② 주판봇의 작업대 — 분류편 1판", ["bot"], "AbaBot's workbench seen from the front: an abacus, a stack of picture cards, a small magnifying glass, a brass stamp and twelve tiny flags in a cup; AbaBot leans on the bench proudly"),
]
for j, (part, alt, ch, sc) in enumerate(IL, 1):
    A(f"il_{j:02d}", part, "개념 일러스트", alt, "16:9", "calm", ch, sc)

# ---------------- 참고 갤러리 48 = 참고 그림 34 + 다시 그리기 14 (1편 주제: 여러 화풍 모음)
def prefer(r, m):   # 화풍이 다양하도록 무리(cl_resnet)마다 고르게, 학습용으로 좋은 '화풍·구도' 쓰임 우선
    use = r.get("use") or []
    fam = any("유명 작품" in f for f in (r.get("flags") or []))
    return ("화풍" in use) * 2 + ("구도" in use) - 5 * fam
picks = P.pick_refs(34, prefer)
P.add_gallery(picks, [1, 2, 3, 4, 5, 6, 7], "Keep the reference's own art style as described above (this gallery collects many different styles).")
lab = list(csv.DictReader(open("/home/claude/character_x_ai/data/ahnboat_dataset/labels.csv", encoding="utf-8-sig")))
sheets = [r["file"] for r in lab if r["kind"] in ("sheet", "scene") and r["character"] in ("haru", "sia", "moa", "doctor")]
rem = sheets[::max(1, len(sheets) // 14)][:14]
P.add_remakes(rem, [1, 2, 3, 4, 5, 6, 7], ["watercolor", "retro80", "manga_bw", "flat", "gloss", "rough", "cg3d"], "같은 인물을 여러 화풍으로 — 1부 '그림은 숫자의 표' 실험 자료")

if __name__ == "__main__":
    zp, nconv, cnt = P.make("/home/claude/request_zips")
    if "--redo" in sys.argv:
        from req_lib import make_redo
        import results_c1 as RS
        print(make_redo(P, RS.REVIEW, RS.REDO, "/home/claude/request_zips"))
    print(len(P.items), nconv, cnt, zp)
