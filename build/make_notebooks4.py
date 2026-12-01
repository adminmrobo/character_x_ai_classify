"""분류편 4 실습 노트북 7개: python3 build/make_notebooks4.py → practice/c4_p1..7.ipynb"""
import os, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def nb(cells):
    return {"cells": [dict({"id": f"c{n:02d}", "cell_type": "markdown" if k == "md" else "code", "metadata": {}, "source": s.strip("\n").splitlines(True)}, **({} if k == "md" else {"execution_count": None, "outputs": []})) for n, (k, s) in enumerate(cells)],
            "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}, "language_info": {"name": "python"}}, "nbformat": 4, "nbformat_minor": 5}
SETUP = ("code", '''
# 0. 준비 — 페이지와 같은 자료(분류 2 특징·판별기·검출기 가중치, 검수 시험 묶음 80장)를 그대로 읽습니다.
import os, sys, subprocess, json
if not os.path.exists("character_x_ai_classify"): subprocess.run(["git", "clone", "-q", "--depth", "1", "https://github.com/adminmrobo/character_x_ai_classify.git"], check=True)
import numpy as np
R_ = "character_x_ai_classify/assets/js/"
D = json.loads(open(R_ + "c2_data.js").read().split("var C2=", 1)[1].rstrip().rstrip(";"))
B = json.loads(open(R_ + "c4_data.js").read().split("var C4=", 1)[1].rstrip().rstrip(";"))["batch"]
NAMES = D["names"]; KO = dict(haru="하루", sia="시아", moa="모아", doctor="박사", fly="초파리", bot="주판봇", judges="평가단")
Z = np.array(D["z"]); Y = np.array(D["y"]); TE = np.array(D["te"]) == 1; TRI = np.where(~TE)[0]
W1, b1, W2, b2 = (np.array(D["nn"][k]) for k in ("W1", "b1", "W2", "b2")); dw, db = np.array(D["det"]["w"]), D["det"]["b"]
def nnP(z): h = np.maximum(0, z @ W1 + b1); s = h @ W2 + b2; e = np.exp(s - s.max()); return e / e.sum()      # 판별기
def detP(z): return 1 / (1 + np.exp(-(z @ dw + db)))                                                         # 외부 그림 검출기
MEAN = np.array([Z[TRI][Y[TRI] == c].mean(0) for c in range(7)])
def T1(z): d = detP(z); return np.r_[(1 - d) * nnP(z), d]                                                    # 첫 눈
def T2(z, lab):                                                                                              # 과거 검수 기록(이웃 5장)
    dd = np.sqrt(((Z[TRI] - z) ** 2).sum(1)); idx = np.argsort(dd, kind="stable")[:5]; e = np.clip((dd[idx[0]] - 0.8) / 0.4, 0, 1)
    v = np.bincount(lab[idx], minlength=7) / 5; return np.r_[(1 - e) * v, e]
def T3(z):                                                                                                   # 설정집(인물별 기준 모습)
    d = np.sqrt(((MEAN - z) ** 2).sum(1)); s = np.exp(-(d ** 2 - d.min() ** 2) / 0.5); s /= s.sum(); e = np.clip((d.min() - 1.6) / 0.6, 0, 1); return np.r_[(1 - e) * s, e]
ZB = np.array([b["z"] for b in B]); NB = len(B); DD = np.sqrt(((ZB[:, None] - ZB[None]) ** 2).sum(-1))
TRUTH = ["ext" if b["kind"] == "ext" else ("wrong" if b["kind"] == "wrong" else "ok") for b in B]
def twin(i): return any(j != i and B[j]["src"] == B[i]["src"] and B[j]["idx"] == B[i]["idx"] for j in range(NB))
LAB0 = Y[TRI]
print("검수 묶음", NB, "장:", {k: sum(b["kind"] == k for b in B) for k in ("ok", "wrong", "ext", "dup")})
''')
AGENT = ("code", '''
# 작은 검수 에이전트 — 정해진 순서(상태 기계)로 도구를 부른다. 페이지와 같은 계산
def run_agent(c=0.75, L=2, tau=0.3, dedupe=True, gate=True, budget=10**9, mem=True, book=True, lab=LAB0):
    st = [None] * NB; calls = 0; why = [""] * NB
    if dedupe:
        for i in range(NB):
            calls += 1
            for j in range(i):
                if st[j] not in ("del", "wait") and DD[i, j] < tau: st[i] = "wait" if gate else "del"; why[i] = f"{j}번과 거의 같음"; break
    for i in range(NB):
        if st[i] in ("del", "wait"): continue
        tools = [lambda: T1(ZB[i])] + ([lambda: T2(ZB[i], lab)] if mem else []) + ([lambda: T3(ZB[i])] if book else []); bel = []
        for t in range(min(L, len(tools))):
            if calls >= budget: break
            bel.append(tools[t]()); calls += 1; q = np.mean(bel, 0)
            if q.max() >= c: break
        if not bel: st[i] = "skip"; continue
        a = int(q.argmax())
        if q.max() < c: st[i] = "human"; why[i] = f"확신 {q.max():.2f}"; continue
        st[i] = "ext" if a == 7 else ("ok" if a == B[i]["claimed"] else "wrong"); why[i] = ("외부 그림" if a == 7 else KO[NAMES[a]]) + f" {q.max():.2f}"
    R = dict(found=0, missed=0, falseA=0, human=0, calls=calls, deleted=0, badDel=0, wait=0, skipped=0)
    for i, (s, t) in enumerate(zip(st, TRUTH)):
        if s == "del": R["deleted"] += 1; R["badDel"] += (not twin(i)); continue
        if s == "wait": R["wait"] += 1; continue
        if s == "skip": R["skipped"] += 1; continue
        if s == "human": R["human"] += 1; R["found"] += t != "ok"; continue
        if t != "ok": R["found" if s != "ok" else "missed"] += 1
        elif s != "ok": R["falseA"] += 1
    return R, st, why
R, st, why = run_agent(); print({k: v for k, v in R.items()})
''')
P = {
 1: ("일 쪼개기", [("code", '''
for dd in (True, False):
    R, *_ = run_agent(dedupe=dd); print("겹침 지우기", "켬" if dd else "끔", "→", R)
for gran in (1, 3): print(f"한 단계를 {gran}조각: 넘김 메모 {6*gran}번, 걸린 시간(예시값) {run_agent()[0]['calls'] + 10*6*gran}")
''')]),
 2: ("도구 부르기", [("code", '''
def by_tool(f):
    cnt = {"wrong": [0, 0, 0], "ext": [0, 0, 0]}; fa = 0
    for i in range(NB):
        s = f(i); t = TRUTH[i]
        if t == "ok": fa += s != "ok"
        else: cnt[t][0 if s == t else (2 if s == "ok" else 1)] += 1
    return cnt, fa
def verdict(v, i): a = int(np.argmax(v)); return "ext" if a == 7 else ("ok" if a == B[i]["claimed"] else "wrong")
print("판별기만", by_tool(lambda i: "ok" if int(np.argmax(nnP(ZB[i]))) == B[i]["claimed"] else "wrong"))
print("검출기만", by_tool(lambda i: "ext" if detP(ZB[i]) > 0.5 else "ok"))
print("과거 기록만", by_tool(lambda i: verdict(T2(ZB[i], LAB0), i)))
print("설정집만", by_tool(lambda i: verdict(T3(ZB[i]), i)))
print("([맞게 · 다른 불량으로 · 놓침], 정상인데 불량 표시)")
''')]),
 3: ("생각 · 행동 · 관찰 고리", [("code", '''
for c in (0.5, 0.75, 0.9):
    print(c, [(lambda R: (R["falseA"], R["human"], R["calls"]))(run_agent(c=c, L=L)[0]) for L in (1, 2, 3)], "← (오표시, 사람에게, 호출) · 최대 1/2/3번")
''')]),
 4: ("기억", [("code", '''
def stale(s):
    r = np.random.default_rng(91); lab = LAB0.copy(); m = r.random(len(lab)) < s; lab[m] = r.integers(0, 7, m.sum()); return lab
for s in (0, 0.3, 0.6):
    R, *_ = run_agent(L=3, lab=stale(s)); alone = sum(TRUTH[i] == "ok" and int(np.argmax(T2(ZB[i], stale(s)))) == B[i]["claimed"] for i in range(NB))
    print(f"틀린 이름표 {s:.0%}: 사람에게 {R['human']} · 과거 기록 혼자 같은 인물로 본 정상 그림 {alone}/64")
print("기억 끔:", run_agent(L=3, mem=False, book=False)[0])
'''), ("md", "페이지는 낡은 기록을 브라우저 난수로 만들기 때문에, 이 노트북의 '틀린 이름표' 숫자는 페이지와 조금 다를 수 있습니다.")]),
 5: ("사람이 승인하는 곳", [("code", '''
for tau in (0.3, 0.6, 0.8, 1.0):
    R, *_ = run_agent(tau=tau, gate=False); print(f"겹침 기준 {tau}: 지움 {R['deleted']} · 지우면 안 되는 그림 {R['badDel']} · 찾은 불량 {R['found']}")
R, *_ = run_agent(budget=120, gate=False); print("호출 한도 120:", R)
''')]),
 6: ("생성 에이전트와 주고받기", [("code", '''
R, st, why = run_agent()
print("번호 | 이름표 | 판정 | 근거")
for i in range(NB):
    if st[i] not in ("ok", None): print(i, "|", KO[NAMES[B[i]["claimed"]]], "|", st[i], "|", why[i])
TEI = np.where(TE)[0]; wrong = other = 0
for i in TEI:
    cl = int(np.argmax(nnP(Z[i])))
    if cl == Y[i]: continue
    wrong += 1; other += int(np.argmax(T2(Z[i], LAB0)[:7])) != cl
print(f"판별기 답을 이름표로: 틀린 이름표 {wrong}장 · 같은 판별기로 찾음 0 · 다른 도구로 찾음 {other}")
''')]),
 7: ("연습장", [("code", '''
best = None
for c in np.arange(0.5, 0.96, 0.05):
    for L in (1, 2, 3):
        R, *_ = run_agent(c=round(c, 2), L=L)
        if R["missed"] == 0 and R["falseA"] <= 2 and R["human"] <= 12 and R["calls"] <= 180: print("합격 조합", round(c, 2), L, R)
''')]),
}
for i, (t, cells) in P.items():
    head = ("md", f"# 분류편 4 · {i}부 — {t}\n캐릭터 × 인공지능 · 실습 노트북. 페이지: https://adminmrobo.github.io/character_x_ai_classify/04_agent/p{i}.html\n\n- Colab에서 위에서부터 실행하세요. 언어 모델 없이, 정해진 흐름과 분류 2 도구만으로 돕니다.")
    json.dump(nb([head, SETUP, AGENT] + cells), open(os.path.join(ROOT, "practice", f"c4_p{i}.ipynb"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("ok")
