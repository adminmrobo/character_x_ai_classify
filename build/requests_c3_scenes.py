# -*- coding: utf-8 -*-
"""분류편 3 그림 장면 글 (requests_c3.py가 읽는다) — 표지 8 · 본문 24 · 개념 일러스트 11 · B 12"""
MOOD = "Mood: a game training ground and an inspection line — slot machines with blank screens, conveyor belts of picture cards, score boards with dots only (no text, no numbers); calm cool colors on a white or very light background."
STYLE = "calm"
ALL = ["haru", "sia", "moa", "doctor", "fly", "bot"]
J = ["judges"]
COVERS = [
 ("cover_index", 0, "분류편 3 표지 — 슬롯머신과 검수 라인이 있는 연구실 훈련장", ALL + J, "a bright lab training ground: three slot machines with blank screens on the left, a conveyor belt of picture cards on the right; AbaBot pulls a lever, the Fruit Fly points at another machine, Haru inspects cards on the belt, the judges hold up tags, Sia and Moa count, the Professor watches"),
 ("cover_p1", 1, "1부 표지", ["bot", "judges"], "AbaBot asks the three judges about one card at a time from a big box; each question costs a small coin he drops into a jar"),
 ("cover_p2", 2, "2부 표지", ["fly", "bot"], "the Fruit Fly drags AbaBot from his favorite slot machine toward an untried one"),
 ("cover_p3", 3, "3부 표지", ["sia"], "Sia picks only the cards whose little balance scales are almost level"),
 ("cover_p4", 4, "4부 표지", ["haru"], "Haru points at a row of gift boxes on a calendar, each box a bit smaller further in the future"),
 ("cover_p5", 5, "5부 표지", ["bot", "haru"], "AbaBot at an inspection line with three lanes, writing dots on a score table as he tries each lane; Haru watches"),
 ("cover_p6", 6, "6부 표지", ["bot", "doctor"], "AbaBot proudly stacks easy-to-find broken cards while the Professor holds up a missed hidden broken card"),
 ("cover_p7", 7, "연습장 표지", ALL, "four workbenches: a coin jar desk, a slot machine desk, an inspection lane desk and a reward scale desk"),
]
BODY = {
 1: [("상태 → 행동 → 보상", ["bot", "haru"], "a simple loop drawn as three stations on the floor: a judging machine, a hand picking one card, a small glowing gauge; AbaBot walks the loop, Haru guides"),
     ("예산 — 물어볼 수 있는 횟수", ["bot", "judges"], "AbaBot holds only a few coins; each coin buys one answer from the judges"),
     ("무작위로 묻기", ["bot", "fly"], "AbaBot blindly grabs random cards from a huge box while the Fruit Fly shakes its head"),
     ("정답 대신 점수", ["haru", "doctor"], "the Professor hands Haru a gauge needle reading instead of an answer card")],
 2: [("레버 세 개, 어디가 이득인지 모른다", ["fly", "bot"], "three slot machines with different colored levers and blank screens; AbaBot and the Fruit Fly stand in front, puzzled"),
     ("늘 아는 최선만", ["bot"], "AbaBot keeps pulling only the first lever, ignoring the other two machines covered in dust"),
     ("열 번 중 한 번은 새 시도", ["fly", "bot"], "a strip of ten tickets, nine green and one orange; the orange one sends AbaBot to a different machine; the Fruit Fly cheers"),
     ("덜 골라 본 곳에 가산점", ["haru", "fly"], "Haru sticks a small bonus star on the least-tried machine")],
 3: [("판별기가 망설이는 그림", ["sia", "doctor"], "a card on a balance scale that is almost perfectly level; Sia and the Professor look closely"),
     ("헷갈리는 것부터", ["sia", "judges"], "Sia hands only the almost-level cards to the judges, leaving the clearly tipped ones aside"),
     ("적게 물어 같은 정확도", ["haru", "bot"], "two climbing ropes: Haru climbs higher with fewer knots, AbaBot climbs slower with many knots"),
     ("헷갈림만 쫓으면", ["fly", "sia"], "a pile of strange odd cards accumulates on Sia's desk; the Fruit Fly holds a weird one up")],
 4: [("보상이 나중에 온다", ["haru", "bot"], "a gift box at the far end of a path of three stepping stones; AbaBot on the first stone"),
     ("할인율 0.9", ["haru", "fly"], "three gift boxes in a row getting slightly smaller toward the future; the Fruit Fly measures them"),
     ("할인율 0.5", ["moa", "fly"], "three gift boxes shrinking quickly toward the future; Moa is surprised"),
     ("멀리 보는 정도 고르기", ["doctor", "haru"], "the Professor adjusts a telescope's zoom ring while Haru looks through it at the future boxes")],
 5: [("검수 상태와 행동 표", ["bot", "haru"], "a grid table on a board with dots of different sizes in each box (no text); AbaBot points, Haru explains"),
     ("해 보고 표를 조금씩 고친다", ["bot", "fly"], "AbaBot nudges one dot on the table after each trip down the inspection line; the Fruit Fly records"),
     ("순서가 저절로", ["moa", "sia"], "three inspection lanes; lane markers light up in an order (red, orange, green) as the best route; Moa and Sia follow it"),
     ("표가 커지면 모델로", ["doctor", "haru"], "an enormous table spills off the board; the Professor replaces it with a small glowing machine")],
 6: [("재는 것이 목표가 되면", ["doctor", "bot"], "the Professor holds a gauge whose needle AbaBot is pushing with his finger"),
     ("쉬운 실패만 찾는 검수기", ["bot", "fly"], "AbaBot fills a basket with obviously broken cards from the easy lane only; the Fruit Fly looks at the untouched hard lane"),
     ("보상에 놓친 실패를 넣는다", ["haru", "sia"], "Haru adds a red weight for missed hard cards onto a balance; the balance tips toward the even strategy; Sia nods"),
     ("사람이 가끔 직접 본다", ["judges", "doctor"], "the three judges spot-check random cards from the line while the Professor watches")],
}
B = {
 1: [("s1_3", "무작위 대신 골라서", "AbaBot carefully picks one card after looking at the scales instead of grabbing randomly.", "골라 드는가"),
     ("s1_2", "예산이 넉넉하면", "AbaBot holds a huge bag of coins.", "동전이 많아졌나")],
 2: [("s2_2", "다른 레버도 당겼다면", "AbaBot has pulled all three levers; no dust on any machine.", "먼지가 사라졌나"),
     ("s2_3", "모두 새 시도라면", "all ten tickets are orange.", "표가 모두 주황인가")],
 3: [("s3_2", "확신하는 그림만 묻는다면", "Sia hands only clearly tipped scales to the judges.", "기운 저울만인가"),
     ("s3_4", "이상한 그림이 없다면", "Sia's desk holds only normal cards.", "이상한 카드가 사라졌나")],
 4: [("s4_2", "할인이 없다면", "all three gift boxes are the same size.", "상자 크기가 같은가"),
     ("s4_4", "눈앞만 본다면", "the telescope is turned around to look only at the nearest box.", "가까운 상자만 보나")],
 5: [("s5_3", "순서가 거꾸로라면", "the lane lights go green, orange, red in the opposite order.", "순서가 바뀌었나"),
     ("s5_2", "표를 고치지 않으면", "AbaBot walks the line but the table dots never change.", "점이 그대로인가")],
 6: [("s6_2", "골고루 본다면", "AbaBot takes cards evenly from all three lanes.", "세 줄에서 고루 꺼내나"),
     ("s6_3", "벌점이 없다면", "remove the red weight; the balance tips toward the easy strategy.", "저울이 반대로 기울었나")],
}
IL = [
 (1, "주판봇이 이름표 상자에서 아무 카드나 마구 꺼내 묻는 장면", ["bot"], "AbaBot pulls random cards from a box in a rush, coins flying"),
 (2, "초파리가 슬롯머신 레버 세 개 앞에서 낯선 레버를 당겨 보자고 주판봇을 설득하는 장면", ["fly", "bot"], "the Fruit Fly tugs AbaBot's arm toward an untried slot machine"),
 (3, "시아가 저울 두 쪽이 거의 같은 높이인 카드만 골라 드는 장면", ["sia"], "Sia lifts a card from a scale whose pans are level"),
 (4, "하루가 달력 위에 놓인 보상 상자가 날마다 조금씩 작아지는 모습을 가리키는 장면", ["haru"], "Haru points at gift boxes on calendar days shrinking day by day"),
 (5, "주판봇이 검수 라인 세 줄 앞에서 표에 점수를 적어 가며 순서를 바꾸는 장면", ["bot"], "AbaBot updates a dot table beside three inspection lanes"),
 (6, "주판봇이 쉬운 실패 카드만 잔뜩 쌓아 놓고 자랑하는데 박사가 놓친 카드를 들어 보이는 장면", ["bot", "doctor"], "AbaBot shows off a tall stack while the Professor holds up a missed card"),
 (7, "연구실 작업대 네 곳에서 평가단·초파리·하루·주판봇이 각자 고르기 실험을 하는 장면", J + ["fly", "haru", "bot"], "four workbenches with lab members running choice experiments"),
 (0, "고정 장면 ① 연구실 단체 사진 — 분류편 3판", ALL + J, "a group photo in the training ground: everyone holds a coin or a lever handle; white background"),
 (0, "고정 장면 ② 주판봇의 작업대 — 분류편 3판", ["bot"], "AbaBot's workbench: an abacus, a coin jar, a tiny slot machine, a dot table and a stack of cards"),
 (0, "검수 라인 전경 — 세 줄로 흐르는 그림 카드", ["moa", "sia"], "a wide view of a three-lane conveyor carrying picture cards; Moa and Sia stand at the lanes"),
 (0, "평가단이 '둘 중 고르기'로 답하는 장면 — 생성 3으로 넘어가는 자료", J + ["haru"], "the three judges each pick one of two portrait cards held up by Haru"),
]
KEYS = ("게임", "점수", "뽑기", "고르", "검수", "줄", "기계", "선택", "버튼")
