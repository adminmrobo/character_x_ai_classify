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
for ep in EPS:
    ep.setdefault("wip", ep["slug"] != "c0")
    build(ep, ROOT)
DONE = {"0"}   # 본문까지 완성된 편(나머지는 뼈대만 있어 '제작 중'으로 표시)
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
