# -*- coding: utf-8 -*-
"""분류편 5 그림 장면 글 (requests_c5.py가 읽는다). 결말 장면은 생성 5의 마지막 장면과 같은 구도의 앞 장면"""
MOOD = "Mood: a records room where piles of paper are stamped again and again with the same stamp, slowly tilting; at the end a colorful character encyclopedia opens again; white or very light background. No text anywhere."
STYLE = "calm"
ALL = ["haru", "sia", "moa", "doctor", "fly", "bot"]
COVERS = [
 ("cover_index", 0, "분류편 5 표지 — 같은 도장이 반복되는 서류 더미와 다시 펼쳐지는 도감", ALL, "a sunny records room: on the left AbaBot stamps a towering pile of picture cards with one identical stamp and the pile leans; on the right Haru, Sia, Moa and the Professor open a big colorful character encyclopedia; the Fruit Fly carries fresh cards between them"),
 ("cover_p1", 1, "1부 표지", ["bot", "haru"], "AbaBot stamps unlabeled picture cards with his own stamp; Haru watches with a worried face"),
 ("cover_p2", 2, "2부 표지", ["bot", "fly"], "a line chart drawn with ribbons on the wall goes up a little; AbaBot cheers while the Fruit Fly points to another ribbon going down"),
 ("cover_p3", 3, "3부 표지", ["moa", "sia"], "a pile of cards of Moa wrongly stamped with Sia's color; Moa and Sia stand side by side in their aprons looking at it"),
 ("cover_p4", 4, "4부 표지", ["doctor", "haru"], "the Professor's page in an encyclopedia slowly being painted over in Haru's pink color; the Professor and Haru look surprised"),
 ("cover_p5", 5, "5부 표지", ["bot"], "AbaBot opens a hardened judging box and finds only a few old formula sheets inside"),
 ("cover_p6", 6, "6부 표지", ["judges", "haru"], "the three judges return with fresh stamps and fix the cards while the encyclopedia reopens in many colors; Haru welcomes them"),
 ("cover_p7", 7, "연습장 표지", ALL, "three workbenches with generation counters, prescription dials and a bias meter; the lab members work at each"),
]
BODY = {
 1: [("확신 기준을 넘는 판정만", ["bot", "fly"], "AbaBot stamps only the cards that make a confidence meter needle pass a line; the Fruit Fly holds the meter"),
     ("기준을 높이면", ["haru", "bot"], "with a high line only a few cards get stamped; Haru counts them"),
     ("기준을 낮추면", ["sia", "bot"], "with a low line many cards get stamped and some are clearly wrong; Sia frowns"),
     ("세대 단추", ["doctor", "bot"], "the Professor presses a big round button and a new generation of the same machine prints out")],
 2: [("처음 몇 세대", ["bot", "haru"], "a ribbon chart rises gently for the first few steps; AbaBot cheers"),
     ("이름표가 불어난다", ["fly", "moa"], "the stamped pile grows taller each generation; the Fruit Fly measures it"),
     ("쉬운 그림만 더 쉬워진다", ["sia", "haru"], "the easy, clear cards get a deeper stamp while blurry ones are left aside"),
     ("무엇을 배우지 않았나", ["doctor", "fly"], "the Professor lifts a few unstamped tricky cards from the bottom of the pile")],
 3: [("틀린 이름표가 정답이 된다", ["moa", "bot"], "a wrongly stamped Moa card is used as the answer sheet for the next generation"),
     ("같은 방향으로 커진다", ["moa", "sia"], "more and more Moa cards slide onto Sia's shelf"),
     ("경계가 기운다", ["haru", "doctor"], "a rope dividing two areas on the floor slowly drifts toward Moa's side"),
     ("확신은 오르고 맞힘은 떨어진다", ["bot", "fly"], "AbaBot's confidence meter rises while a correctness meter beside it falls")],
 4: [("드문 인물은 이름표가 적다", ["doctor", "haru"], "the Professor holds only one stamped card while others hold big stacks"),
     ("다수 인물로 끌려간다", ["doctor", "haru"], "the Professor's cards are pulled by a magnet toward Haru's big stack"),
     ("판정 비율 그래프", ["fly", "moa"], "a pie made of colored paper loses its teal slice; the Fruit Fly points"),
     ("다양성이 줄어든다", ["sia", "bot"], "a colorful shelf of character folders becomes only a few colors")],
 5: [("굳은 판별기를 규칙으로", ["bot", "doctor"], "AbaBot opens the hardened judging box and finds eight rule cards"),
     ("분류 0의 규칙표와 나란히", ["bot", "haru"], "AbaBot lays the new rule cards next to his old formula sheet from the very first episode"),
     ("주판봇의 깨달음", ["bot"], "AbaBot sits down and stares at the two sheets that look alike"),
     ("무엇이 빠졌나", ["doctor", "fly"], "there is an empty slot where the Professor's rule card should be")],
 6: [("사람이 다시 보기", ["judges", "haru"], "the three judges re-check a few stamped cards each generation"),
     ("새 이름표 섞기", ["fly", "moa"], "the Fruit Fly mixes a handful of fresh correctly labeled cards into the pile"),
     ("헷갈리는 그림 묻기", ["haru", "judges"], "Haru brings only the most confusing cards to the judges"),
     ("세 처방을 함께", ["doctor", "haru"], "the encyclopedia reopens in full color and the Professor's page is back")],
}
B = {
 1: [("s1_2", "기준을 더 높이면", "the line is set even higher and no card gets stamped at all.", "하나도 안 찍혔나"),
     ("s1_3", "기준을 더 낮추면", "the line is very low and AbaBot stamps every card including obvious outsiders.", "모두 찍혔나")],
 2: [("s2_1", "오르지 않으면", "the ribbon chart goes down from the start; AbaBot looks confused.", "처음부터 내려가나"),
     ("s2_4", "어려운 그림도 배운다면", "the tricky cards are stamped correctly too.", "어려운 카드도 찍혔나")],
 3: [("s3_2", "실수가 없다면", "every Moa card stays on Moa's shelf.", "모아 선반에 그대로인가"),
     ("s3_4", "확신도 같이 떨어지면", "both meters fall together.", "두 바늘이 함께 내려갔나")],
 4: [("s4_1", "이름표가 많다면", "the Professor holds a big stack of correctly stamped cards like the others.", "박사 더미가 커졌나"),
     ("s4_3", "다양성이 지켜지면", "the paper pie keeps all seven colors.", "일곱 색이 그대로인가")],
 5: [("s5_4", "박사 규칙이 남았다면", "the Professor's rule card is in its slot.", "박사 카드가 있나"),
     ("s5_2", "규칙표가 다르다면", "the new rule cards look completely different from the old formula sheet.", "모양이 다른가")],
 6: [("s6_3", "아무나 묻는다면", "Haru brings random easy cards to the judges and the encyclopedia stays pale.", "도감이 옅은가"),
     ("s6_4", "처방이 없다면", "the encyclopedia stays closed and only a few colors remain.", "도감이 닫혀 있나")],
}
IL = [
 (1, "같은 판정 도장을 이름표 없는 그림 더미에 쾅쾅 찍는 주판봇", ["bot"], "AbaBot stamping a pile of unlabeled cards"),
 (2, "처음에 올라가는 그래프에 만세를 부르는 주판봇", ["bot", "fly"], "AbaBot cheering at a rising ribbon chart"),
 (3, "한쪽으로 기울어 무너지려는 서류 더미", ["moa"], "a leaning pile of identically stamped papers"),
 (4, "박사 쪽이 하루 색으로 칠해지는 도감", ["doctor"], "an encyclopedia page being painted pink"),
 (5, "굳은 상자 속에서 나온 0편의 낡은 공식표", ["bot"], "old formula sheets coming out of a box"),
 (6, "평가단이 도장을 고치고 다시 펼쳐지는 도감", ["judges"], "the judges fixing stamps as the encyclopedia reopens"),
 (7, "작업대 세 곳의 세대 계기판", ["haru", "fly"], "three workbenches with generation counters"),
 (0, "고정 장면 ① 연구실 단체 사진 — 분류편 5판", ALL, "a group photo in the records room holding the reopened colorful encyclopedia; white background"),
 (0, "고정 장면 ② 주판봇의 작업대 — 분류편 5판", ["bot"], "AbaBot's workbench: an abacus, a pile of stamped cards, and the old formula sheet"),
 (0, "결말 장면 — 생성편 5의 마지막 장면 바로 앞", ALL, "the whole lab gathers at a long table at sunset light from the window; on the table the reopened colorful encyclopedia lies next to an empty easel waiting for the next drawing"),
 (0, "다채로운 도감 펼침 그림", ["haru", "sia", "moa"], "a two-page spread of a colorful character encyclopedia held open by Haru, Sia and Moa"),
]
KEYS = ("여러", "정리", "표", "비교", "나란히", "도감", "모음", "시트", "그리드")
