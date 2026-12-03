"""분류편 사이트 빌드: python3 build/build.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE)
from site_builder import build, head, AUTHOR, E
from content_c1 import EP as C1
from content_c0 import EP as C0
from content_c2 import EP as C2
from content_c3 import EP as C3
from content_c4 import EP as C4
from content_c5 import EP as C5
EPS = [C0, C1, C2, C3, C4, C5]
import big_builder
from big_builder import build_big
import site_builder as _SB
_SB.EPLIST = [("0 규칙", "00_rule", "분류편"), ("1 모아서 정리", "01_unsupervised", "분류편"), ("2 판별기", "02_supervised", "분류편"), ("3 묻는 순서", "03_reinforcement", "분류편"),
              ("4 검수 에이전트", "04_agent", "분류편"), ("5 자기 개선", "05_self_improve", "분류편")]
import big_c12, big_c345
BIGS = {**big_c12.BIG, **big_c345.BIG}; EPXS = {**big_c12.EPX, **big_c345.EPX}; CBS = {**big_c12.CB, **big_c345.CB}
big_builder.JOURNEY = [
    ("make", "x", "그림을 숫자로", "분류 1", "미리 배운 눈 · 특징"),
    ("make", "g", "겹침 · 튀는 그림 거르기", "분류 1", "지문 · 이상 점수"),
    ("make", "b", "경계로 판정", "분류 2", "판별기 · 확률"),
    ("make", "o", "무엇부터 볼까", "분류 3", "검수 순서"),
    ("make", "a", "묶어서 검수 · 보고", "분류 4", "에이전트 고리 · 승인"),
    ("learn", "s", "이름표 없이 정리", "분류 1", "무리 · 자기지도"),
    ("learn", "l", "사람 이름표로 배우기", "분류 2", "경계 · 평가"),
    ("learn", "q", "물어볼 그림 고르기", "분류 3", "능동학습 · 보상"),
    ("learn", "f", "스스로 다시 배우기", "분류 5", "가짜 이름표"),
]
big_builder.JT.update(make="그림 한 장을 판정할 때 — 들어온 그림이 '하루 · 다른 인물 · 외부 그림'으로 가려지기까지", learn="판별기가 배울 때 — 그림과 이름표로 미리",
                      mid="↑ 배운 결과(특징 · 경계 · 순서)를 판정할 때 꺼내 쓴다", name="그림 한 장의 여행",
                      note="진한 상자가 이 부에서 다루는 곳입니다. 위 줄은 그림 한 장을 판정할 때마다 일어나는 일, 아래 줄은 판별기를 만들 때 미리 배워 두는 일입니다. 실제 서비스마다 짜임은 다르고 대부분 공개되지 않았습니다. 이 그림은 널리 알려진 방법을 기준으로 합니다.")
for _s, _b in BIGS.items():
    big_builder.ALL[int(_s[1:])] = big_builder.labmap(None, _b)
big_builder.TRACK = "분류"
for ep in EPS:
    ep["wip"] = False
    if ep["slug"] in BIGS:
        for i, p in enumerate(ep["parts"], 1):
            if CBS[ep["slug"]].get(i):
                p["body"] = {k: (v[0], v[1]) for k, v in CBS[ep["slug"]][i].items()}
        ep["gallery_cats"] = ep["fill_empty"] = True
    if ep["slug"] == "c0":
        ep["gallery_cats"] = True   # 0편 목차에도 참고 갤러리(단계로 보기)를 모아 보인다 — 같은 그림은 부마다 '그림으로 보는 예'에도 실림
    build(ep, ROOT)
    if ep["slug"] in BIGS:
        build_big(ep, ROOT, BIGS[ep["slug"]], EPXS[ep["slug"]])
DONE = {"0", "1", "2", "3", "4", "5"}   # 본문까지 완성된 편
rows = [("0", "RULE BASE — 규칙으로 가르기", "00_rule/"), ("1", "비지도·자기지도 — 모아서 정리하기", "01_unsupervised/"), ("2", "지도학습 — 판별기 만들기", "02_supervised/"),
        ("3", "강화학습 — 무엇부터 물어보고 검수할까", "03_reinforcement/"), ("4", "에이전트 — 검수 에이전트", "04_agent/"), ("5", "자기 개선 — 자기 판정만 믿으면", "05_self_improve/")]
_tc = os.path.join(ROOT, "assets", "img", "c1", "cover_track.webp")
TRACK_COVER = ('<div class="cover" style="padding:0;border:0"><img src="assets/img/c1/cover_track.webp" alt="트랙 표지 · 16비트 RPG 픽셀아트"></div>'
               if os.path.exists(_tc) else '<div class="cover">트랙 표지 준비 중</div>')
h = [head("분류편 · 가르는 눈 — 캐릭터 × 인공지능", 0, []), '<main class="wrap">' + TRACK_COVER + '<span class="tag split">분류편 · 가르는 눈</span>',
     '<h1>모으고, 가르고, 검수한다</h1><p class="kicker">캐릭터 × 인공지능 — 인공지능 알고리즘으로 캐릭터 그림을 가르고 검수하는 일</p>', f'<p class="by">{AUTHOR}</p>',
     '<div class="parts">' + "".join((f'<a href="{u}"><b>{n}편 · {E(t)}</b><span>열기</span></a>' if n in DONE else f'<a href="{u}"><b>{n}편 · {E(t)}</b><span>제작 중 — 지도와 실험만 먼저 볼 수 있습니다</span></a>') for n, t, u in rows) + '</div>',
     '<p>읽는 순서: 분류 0 → 생성 0 → 분류 1 → 생성 1 → … · <a href="https://adminmrobo.github.io/character_x_ai/">시리즈 첫 화면</a> · <a href="https://adminmrobo.github.io/character_x_ai_generate/">생성편</a></p></main></body></html>']
open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8").write("".join(h))
print("built")
# 빌드가 지운 지식 색인과 외국어판 언어 고르기를 다시 덧붙인다(ahnboat_translations가 덧붙인 것)
import subprocess as _sp
for _cmd in (["kg/reapply.py", ROOT], ["tools/reapply_i18n.py"], ["build/make_gsteps_review.py"]):
    if os.path.exists(os.path.join(ROOT, _cmd[0])):
        _r = _sp.run([sys.executable, os.path.join(ROOT, _cmd[0])] + _cmd[1:], capture_output=True, text=True); print(_r.stdout.strip()[-120:])
