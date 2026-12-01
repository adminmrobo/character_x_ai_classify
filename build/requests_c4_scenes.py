# -*- coding: utf-8 -*-
"""분류편 4 그림 장면 글 (requests_c4.py가 읽는다)"""
MOOD = "Mood: a bright inspection line in the lab: a conveyor of picture cards, whiteboards with colored sticky notes, tool racks, and red approval stamps; white or very light background. No text anywhere."
STYLE = "calm"
ALL = ["haru", "sia", "moa", "doctor", "fly", "bot"]
COVERS = [
 ("cover_index", 0, "분류편 4 표지 — 그림 카드가 검수 라인을 따라 흐르는 연구실", ALL, "a sunny lab with a small conveyor carrying picture cards past stations: a magnifier station, a tool rack, a filing cabinet, and a stamp desk; Haru holds a big red approval stamp, the Fruit Fly sticks notes on a whiteboard, AbaBot reaches for a big delete lever, the Professor watches"),
 ("cover_p1", 1, "1부 표지", ["haru", "bot"], "Haru sticks six sticky notes in a row on a whiteboard with arrows between them; AbaBot tries to stick one giant note over all of them"),
 ("cover_p2", 2, "2부 표지", ["haru", "sia"], "a wall-mounted tool rack with five different instruments (a magnifier, a fingerprint pad, a radar dish, a filing drawer, a sketchbook); Haru and Sia pick tools"),
 ("cover_p3", 3, "3부 표지", ["fly", "moa"], "the Fruit Fly looks at a card through a magnifier, then flips open a sketchbook to compare, walking around a circular track drawn on the floor; Moa holds the card"),
 ("cover_p4", 4, "4부 표지", ["moa", "haru"], "Moa pulls an old folder from a tall filing cabinet and finds a crumpled wrong note inside; Haru holds a fresh note to replace it"),
 ("cover_p5", 5, "5부 표지", ["bot", "haru"], "AbaBot's hand hovers over a big red delete lever while Haru stops him by holding out an approval stamp pad"),
 ("cover_p6", 6, "6부 표지", ["fly", "judges"], "two studio windows facing each other: from the drawing studio a tray of picture cards slides through to the inspection room, and an envelope of notes slides back; the Fruit Fly and the judges pass them"),
 ("cover_p7", 7, "연습장 표지", ALL, "four workbenches on the inspection line: sticky-note boards, a tool rack, a circular track, and a stamp desk; the lab members work at each"),
]
BODY = {
 1: [("큰 일은 작은 일의 목록", ["haru", "bot"], "a big box of picture cards on one side, six labeled-by-icon trays in a row on the other; Haru sorts the job into trays"),
     ("순서가 있는 일", ["sia", "fly"], "two identical picture cards on the conveyor; Sia removes one before it reaches the magnifier station; the Fruit Fly nods"),
     ("너무 잘게 쪼개면", ["bot", "moa"], "AbaBot has split the work into dozens of tiny sticky notes covering the whole wall and is lost among them; Moa laughs"),
     ("계획은 도중에 바뀐다", ["haru", "doctor"], "Haru adds a new sticky note in the middle of the row when a strange card arrives; the Professor approves")],
 2: [("도구 상자", ["haru", "sia"], "five instruments on a rack, each with a small icon tag: magnifier, fingerprint pad, radar dish, filing drawer, sketchbook"),
     ("도구 설명서", ["fly", "haru"], "the Fruit Fly reads a small manual card with input and output arrows (icons only) attached to the radar dish"),
     ("맞는 도구 고르기", ["moa", "bot"], "Moa picks the fingerprint pad for two identical cards while AbaBot tries to use a hammer"),
     ("도구도 틀린다", ["sia", "doctor"], "the magnifier shows a blurry wrong image of a card; Sia frowns and the Professor raises a finger")],
 3: [("생각 → 도구 → 결과 보기", ["fly", "haru"], "a circular track on the floor with three stations: a thought cloud bench, a tool rack, and a viewing window; the Fruit Fly walks it"),
     ("애매하면 다시 보기", ["fly", "moa"], "the Fruit Fly looks at a card again with a second instrument after the first gave a weak signal; Moa waits"),
     ("멈춤 조건", ["haru", "bot"], "Haru holds up a hand at the third lap of the circular track and hands the card to a human desk; AbaBot is still running in circles"),
     ("고리마다 기록", ["sia", "doctor"], "Sia writes a short log line on a clipboard after each lap; the Professor reads it")],
 4: [("지금 일의 메모", ["haru", "bot"], "a small whiteboard next to the conveyor with checkmarks showing how far the batch has gone; Haru updates it"),
     ("설정집 찾아 쓰기", ["moa", "haru"], "Moa compares a card with the character reference sheet pinned on the wall"),
     ("비슷한 과거 사례", ["sia", "fly"], "Sia pulls a past inspection folder with a similar card inside from a filing cabinet"),
     ("낡은 기억 고치기", ["moa", "doctor"], "Moa replaces a wrong old note in the filing cabinet with a fresh one; the Professor checks it")],
 5: [("되돌릴 수 없는 일 앞에서 멈춘다", ["bot", "haru"], "a big red delete lever with a transparent safety cover; Haru keeps the cover closed while AbaBot pouts"),
     ("비용·횟수 한도", ["doctor", "fly"], "a coin jar beside the tool rack nearly empty; the Professor taps it and the Fruit Fly pauses"),
     ("승인 기록", ["haru", "sia"], "Haru stamps an approval sheet and Sia files it into a binder"),
     ("잘 돌지만 나아지지 않는다", ["bot", "doctor"], "the conveyor runs smoothly but the magnifier keeps making the same mistake on every lap; the Professor points to a door leading to a training room")],
 6: [("넘김 문서", ["judges", "fly"], "a judge slides a neat form with icon columns through a window to the drawing studio"),
     ("고칠 점을 말로 돌려보내기", ["fly", "moa"], "the Fruit Fly reads a returned note and sketches a corrected drawing of Moa"),
     ("같은 실수를 놓친다", ["bot", "sia"], "AbaBot draws a picture and then checks it with the very same magnifier, missing an obvious mistake; Sia shakes her head"),
     ("사람이 마지막에 본다", ["doctor", "haru"], "at the end of the line the Professor and Haru look at the final tray of cards together")],
}
B = {
 1: [("s1_2", "순서를 거꾸로 하면", "the two identical cards both reach the magnifier station before Sia can remove one.", "두 장 다 돋보기에 갔나"),
     ("s1_3", "알맞게 쪼개면", "AbaBot now has only six neat notes on the wall.", "메모가 여섯 장인가")],
 2: [("s2_3", "엉뚱한 도구", "Moa also picks the hammer for the identical cards.", "망치를 들었나"),
     ("s2_4", "도구가 맞으면", "the magnifier shows a sharp correct image; Sia smiles.", "또렷해졌나")],
 3: [("s3_3", "멈춤 조건이 없으면", "Haru does not stop him and AbaBot keeps running many laps.", "계속 도는가"),
     ("s3_2", "다시 보지 않으면", "the Fruit Fly puts the card in the tray after one weak look.", "한 번만 봤나")],
 4: [("s4_2", "설정집 없이", "the reference sheet on the wall is missing; Moa guesses.", "설정집이 없나"),
     ("s4_4", "고치지 않으면", "the wrong old note stays in the cabinet and Moa uses it.", "낡은 쪽지를 쓰나")],
 5: [("s5_1", "덮개가 없으면", "the safety cover is gone and AbaBot has pulled the lever; cards are falling into a bin.", "카드가 버려지나"),
     ("s5_3", "기록하지 않으면", "Haru stamps nothing and the binder stays empty.", "바인더가 비었나")],
 6: [("s6_3", "다른 눈으로 보면", "Sia checks AbaBot's picture with a different instrument (the sketchbook) and finds the mistake.", "실수를 찾았나"),
     ("s6_1", "넘김 문서가 엉망이면", "the judge slides a crumpled messy note instead of a neat form.", "구겨진 쪽지인가")],
}
IL = [
 (1, "하루가 화이트보드에 포스트잇 여섯 장을 순서대로 붙이는 장면", ["haru"], "Haru arranging six colored sticky notes in a row on a whiteboard"),
 (2, "하루가 도구 다섯 개를 공구함에 정리하는 장면", ["haru"], "Haru organizing five instruments on a tool rack"),
 (3, "초파리가 돋보기와 설정집으로 두 번 확인하는 장면", ["fly"], "the Fruit Fly checking a card with a magnifier then with a sketchbook"),
 (4, "모아가 두꺼운 검수 기록철에서 틀린 쪽지를 발견하는 장면", ["moa"], "Moa flipping through a thick binder and spotting a wrong note"),
 (5, "주판봇이 삭제 레버를 당기려는 순간 하루가 승인 도장을 내미는 장면", ["bot", "haru"], "AbaBot about to pull a red lever while Haru offers a stamp pad"),
 (6, "두 작업실 창구 사이로 그림 카드와 고칠 점 쪽지가 오가는 장면", ["fly", "judges"], "cards and notes passing through a window between two rooms"),
 (6, "같은 돋보기로 그리고 검사하는 주판봇", ["bot"], "AbaBot drawing and checking with the same magnifier"),
 (7, "검수 라인 작업대 네 곳에서 하루·시아·모아·주판봇이 일하는 장면", ["haru", "sia", "moa", "bot"], "four inspection workbenches with sticky notes and stamps"),
 (0, "고정 장면 ① 연구실 단체 사진 — 분류편 4판", ALL, "a group photo on the inspection line: everyone holds a sticky note, a stamp or a magnifier; white background"),
 (0, "고정 장면 ② 주판봇의 작업대 — 분류편 4판", ["bot"], "AbaBot's workbench: an abacus, a magnifier, a red stamp, a stack of picture cards and a covered delete lever"),
 (0, "고정 장면 ③ 검수 라인 전경", ["haru", "fly"], "a wide view of the whole inspection line from receiving tray to report desk"),
]
KEYS = ("비교", "여러", "정리", "표", "검수", "카드", "나란히", "설정", "시트")
