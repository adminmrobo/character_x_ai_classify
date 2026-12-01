# -*- coding: utf-8 -*-
"""분류편 2 그림 장면 글 (requests_c2.py가 읽는다)"""
MOOD = "Mood: a field-guide and judging room — specimen cards, score sheets with blank boxes (no writing), sorting trays and calm cool colors; white or very light background."
STYLE = "calm"
ALL = ["haru", "sia", "moa", "doctor", "fly", "bot"]
J = ["judges"]
COVERS = [
 ("cover_index", 0, "분류편 2 표지 — 이름표를 단 그림 카드로 판별기를 가르치는 연구실", ALL + J, "a bright lab judging room: Haru pins name-tagged picture cards on a big board, the three judges hold up colored tags, Sia and Moa sort cards into trays, the Fruit Fly sets aside a separate sealed box of test cards, AbaBot studies a stack of practice cards, the Professor watches"),
 ("cover_p1", 1, "1부 표지", J + ["haru"], "the three judges stick different colored tags on the same picture card while Haru holds a clipboard with three blank columns"),
 ("cover_p2", 2, "2부 표지", ["bot", "haru"], "AbaBot slides a large glass pane between a pink pile of cards and a gray pile of cards on the lab floor; Haru adjusts its angle"),
 ("cover_p3", 3, "3부 표지", ["sia", "fly"], "Sia holds a new card while five similar cards around her glow and point at her like neighbors voting"),
 ("cover_p4", 4, "4부 표지", ["fly", "moa"], "a small branching signpost tree in the lab with yes/no arrows (no text); the Fruit Fly hangs question cards on each branch; Moa follows the path"),
 ("cover_p5", 5, "5부 표지", ["doctor", "haru"], "a stack of three translucent layers glowing in sequence, with seven small balance scales at the top weighing a picture card; the Professor and Haru watch"),
 ("cover_p6", 6, "6부 표지", ["bot", "fly"], "AbaBot proudly shows a perfect practice sheet while the Fruit Fly hands him a brand-new test sheet that makes him freeze"),
 ("cover_p7", 7, "7부 표지", ["haru", "sia"], "an inspection desk with two baskets: caught cards and missed cards; Haru counts with an abacus bead, Sia adjusts a sliding threshold bar"),
 ("cover_p8", 8, "연습장 표지", ALL, "four workbenches in the lab — a tagging table, a glass-pane table, a signpost-tree table and an inspection desk — with the lab members at each"),
]
BODY = {
 1: [("정답은 사람이 정한다", ["haru", "judges"], "Haru hands a picture card to the three judges; each holds a blank tag of a different color, about to attach it"),
     ("셋이 같은 답을 낼까 — 일치도", ["judges", "doctor"], "the three judges place their tags next to a row of cards; some rows match in color, some do not; the Professor counts the matches with dots on a blank sheet"),
     ("기준을 글로 적으면 일치가 오른다", ["haru", "judges"], "Haru pins a short guideline card with simple pictograms (a hat, a black-and-white palette, a center target) on the board; the judges' tags now match more"),
     ("외부 그림은 공짜 이름표 — 우리 인물 아님", ["fly", "moa"], "the Fruit Fly drops a big pile of mosaic-blurred outside cards into a gray box; Moa stamps the whole box with a single gray tag")],
 2: [("직선 하나로 두 무리를", ["bot", "haru"], "a floor scattered with pink cards and gray cards; AbaBot lays a long ruler between them"),
     ("틀릴 때만 선을 옮긴다", ["bot", "fly"], "AbaBot nudges the ruler slightly each time the Fruit Fly holds up a card that landed on the wrong side"),
     ("경계에서 멀수록 확신", ["sia", "doctor"], "cards near the ruler glow faintly, cards far from it glow strongly; Sia and the Professor compare two cards at different distances"),
     ("3D에서는 면", ["haru", "moa"], "a transparent glass pane floats in a cloud of glowing card points, splitting pink points from gray ones; Haru and Moa walk around it")],
 3: [("가장 가까운 한 장", ["sia", "fly"], "Sia holds a new card; a single closest card on the table lights up and a thread connects them; the Fruit Fly observes"),
     ("k장에게 투표", ["sia", "moa"], "five nearby cards raise tiny colored flags to vote; Sia counts the flags; Moa tallies"),
     ("축의 크기를 맞춰야 한다", ["doctor", "bot"], "a map where one axis is stretched very long; the Professor squeezes it back to equal proportions with both hands; AbaBot watches neighbors change"),
     ("이웃이 멀면 '모르겠다'", ["fly", "haru"], "a lone card far away from all others on the floor with a big empty circle around it; the Fruit Fly shrugs, Haru puts a gray 'unknown' tray next to it (no text)")],
 4: [("예·아니오로 내려간다", ["moa", "fly"], "a tree of signposts on the lab floor; Moa carries a card down the branches choosing left or right at each post"),
     ("가장 잘 가르는 질문부터", ["fly", "doctor"], "the Fruit Fly tries several question cards at the first signpost and keeps the one that splits the pile most cleanly; the Professor nods"),
     ("사람이 쓴 나무 대 배운 나무", ["teacher", "haru"], "two signpost trees side by side: one hand-built by the Drawing Teacher with a few posts, one grown neatly by the machine; Haru compares the results trays"),
     ("나무가 깊으면 외운다", ["bot", "sia"], "an enormous over-grown signpost tree with hundreds of tiny branches, each leading to a single card; AbaBot is lost inside it; Sia trims it")],
 5: [("특징을 층층이 쌓는다", ["haru", "doctor"], "three transparent layers stacked like glass sheets; simple color blobs on the first, shapes on the second, whole faces on the third; Haru and the Professor look through them"),
     ("일곱 점수를 확률로", ["sia", "moa"], "seven small balance scales in a row weighing one picture card, one scale tipping much more than the others; Sia and Moa read them"),
     ("낮은 특징과 높은 특징", ["fly", "haru"], "the Fruit Fly holds a color swatch and a face outline side by side, comparing what each layer notices; Haru points"),
     ("속는 그림", ["bot", "doctor"], "AbaBot confidently labels a card of the Professor as Moa because of a similar beige background; the Professor raises an eyebrow")],
 6: [("연습 문제와 시험 문제를 나눈다", ["fly", "haru"], "the Fruit Fly seals 30 percent of the cards into a locked box before training; Haru keeps the rest on the desk"),
     ("경계가 꼬불꼬불하면 외운 것", ["bot", "sia"], "a wiggly snake-like boundary rope winding around every single card on the floor; AbaBot proud, Sia worried"),
     ("한 화풍만 보면 화풍을 외운다", ["bot", "moa"], "AbaBot studied only calm standing-pose cards and now freezes in front of dynamic action-pose cards; Moa holds the action cards"),
     ("여러 번 나눠 보기 — 교차 검증", ["haru", "doctor"], "the cards are split into five colored bundles; each bundle takes a turn as the test box; Haru and the Professor rotate them")],
 7: [("'모두 정상'이 95%", ["bot", "fly"], "AbaBot stamps every card 'OK' with a green stamp while only a few cards are actually broken; the Fruit Fly holds up a broken one"),
     ("걸러 낸 것 중 진짜 — 정밀도", ["haru", "sia"], "a basket of caught cards: most are truly broken, a few are fine; Haru separates them into two small piles"),
     ("진짜 중 걸러 낸 것 — 재현율", ["sia", "moa"], "all the truly broken cards lined up: most were caught, two slipped past into the normal pile; Sia and Moa count"),
     ("처음 본다 — 아는 이름 밖의 인물", ["haru", "bot"], "a new unfamiliar adult character card (short copper wolf-cut hair, freckles) is placed on the desk; AbaBot tries to stamp it 'Haru' and Haru stops him")],
}
B = {
 1: [("s1_3", "기준 카드가 없으면", "remove the guideline card; the judges' tags go back to mismatched colors.", "기준 카드가 사라졌나 · 이름표 색이 다시 어긋났나"),
     ("s1_4", "외부 그림을 넣지 않으면", "the gray box stays empty; the outside cards are left on the floor untagged.", "회색 상자가 비었나")],
 2: [("s2_1", "직선으로 가를 수 없게 섞이면", "the pink and gray cards are thoroughly mixed so no straight ruler can split them.", "섞였나 · 주판봇이 곤란한가"),
     ("s2_3", "모든 카드가 똑같이 빛나면", "all cards glow with the same strength regardless of distance.", "빛 세기가 같아졌나")],
 3: [("s3_2", "한 장에게만 묻는다면", "only ONE nearby card raises a flag.", "깃발이 하나인가"),
     ("s3_3", "축을 맞추지 않으면", "the Professor leaves the axis stretched; different cards are now the closest neighbors.", "축이 늘어난 채인가")],
 4: [("s4_4", "나무를 다듬으면", "Sia has trimmed the tree to only three levels of signposts.", "나무가 작아졌나 · 주판봇이 빠져나왔나"),
     ("s4_2", "아무 질문이나 먼저", "the Fruit Fly picks a random question card that barely splits the pile.", "더미가 고르게 안 갈렸나")],
 5: [("s5_2", "확신이 고르면", "all seven scales are balanced almost equally.", "저울이 고르게 기울었나"),
     ("s5_4", "속지 않았다면", "AbaBot correctly labels the Professor's card and the Professor smiles.", "주판봇이 맞혔나")],
 6: [("s6_2", "경계가 부드러우면", "the boundary rope is a smooth gentle curve, leaving a few cards on the wrong side.", "밧줄이 매끈해졌나"),
     ("s6_3", "여러 자세를 봤다면", "AbaBot has studied both standing and action cards and confidently sorts the action cards.", "주판봇이 자신 있어 보이나")],
 7: [("s7_2", "기준을 낮추면", "the caught basket is now overflowing and contains many fine cards too.", "바구니가 넘치나 · 멀쩡한 카드가 늘었나"),
     ("s7_4", "아는 이름만 고르면", "AbaBot successfully stamps the new character card with Haru's color tag; Haru looks surprised.", "새 인물에 하루 이름표가 붙었나")],
}
IL = [
 (1, "평가단 세 위원이 같은 그림 카드에 서로 다른 이름표를 붙이려는 장면", J, "the three judges each reach for the same card with a differently colored tag, cheerfully arguing"),
 (2, "주판봇이 커다란 유리판을 그림 카드 무리 사이에 끼우려는 장면", ["bot"], "AbaBot carries a huge glass pane toward the gap between two piles of cards"),
 (3, "시아가 처음 보는 그림 카드를 들고 닮은 카드 다섯 장에게 의견을 묻는 장면", ["sia"], "Sia holds up a card surrounded by five lookalike cards like a small council"),
 (4, "초파리가 갈림길 표지판마다 예·아니오 질문 카드를 거는 장면", ["fly"], "the Fruit Fly hangs blank question cards on a branching signpost"),
 (5, "일곱 개의 막대 저울이 인물 카드 하나의 점수를 재는 장면", ["doctor"], "seven bar scales lined up on a bench weighing one portrait card; the Professor watches"),
 (6, "주판봇이 연습장 정답을 통째로 외웠다가 새 시험지 앞에서 굳어 버린 장면", ["bot"], "AbaBot surrounded by memorized practice sheets freezes in front of a fresh test sheet"),
 (7, "검사 데스크에서 하루가 걸러 낸 카드와 놓친 카드를 두 바구니에 나눠 세는 장면", ["haru"], "Haru at an inspection desk sorting cards into two baskets"),
 (8, "연구실 작업대 네 곳에서 평가단·하루·초파리·모아가 각자 판별기를 다루는 장면", J + ["haru", "fly", "moa"], "four workbenches with the judges, Haru, the Fruit Fly and Moa each busy"),
 (0, "고정 장면 ① 연구실 단체 사진 — 분류편 2판", ALL + J, "a group photo in the lab judging room: everyone holds a colored name tag; white background"),
 (0, "고정 장면 ② 주판봇의 작업대 — 분류편 2판", ["bot"], "AbaBot's workbench: an abacus, a stack of tagged cards, a small glass pane, a signpost model and a score sheet with blank boxes"),
]
KEYS = ("채점", "검사", "심사", "회의", "분류", "고르", "비교", "시험", "표정", "여럿", "모여")
