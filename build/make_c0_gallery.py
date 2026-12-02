# -*- coding: utf-8 -*-
"""분류편 0 · '그림으로 보는 예' 분석 자료: 받은 그림 58장을 규칙 판정기로 실제로 잰다
- 얼굴 찾기: lbpcascade_animeface(1편 '처음 보는 화풍'과 같은 방법), 얼굴마다 머리 쪽으로 넓혀 자르고 40×40으로 줄인다
- 머리 영역(위 2~11줄 × 6~33줄) 평균색 → 밝기·붉은빛·노란빛 → 1부 규칙 세 줄로 판정, 판정 이유(영수증)
- 그림 전체: 40×40으로 줄인 숫자 표의 평균색, 흰 배경 비율
결과: assets/js/c0_gallery_data.js (C0GAL)"""
import os, sys, json
import numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'assets/js/rule_data.js')).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1])
RULES = D['rules']; FEAT = ['밝기', '붉은빛', '노란빛']; NM = {'haru': '하루', 'sia': '시아', 'moa': '모아', 'unknown': '모름'}
items = json.load(open(os.path.join(ROOT, 'docs/image_requests/c0/items.json')))
casc = cv2.CascadeClassifier('/home/claude/models/lbpcascade_animeface.xml')
def measure(a):
    h = a[2:12, 6:34, :].reshape(-1, 3).mean(0); r, g, b = h
    return [float((r + g + b) / 3), float(r - g), float(g - b)], [float(r), float(g), float(b)]
def match(r, f): return all(c[1] <= f[c[0]] < c[2] for c in r[1])
def judge(f):
    for k, r in enumerate(RULES):
        if match(r, f): return r[0], k + 1
    return 'unknown', 0
out = {}
for it in items:
    if it['use'] != '참고 갤러리': continue
    k = it['key']; im = Image.open(os.path.join(ROOT, 'assets/img/c0', k + '.webp')).convert('RGB'); W, H = im.size
    g = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2GRAY)
    fs = casc.detectMultiScale(cv2.equalizeHist(g), 1.1, 5, minSize=(40, 40))
    fs = sorted([tuple(int(v) for v in r) for r in fs], key=lambda r: -r[2] * r[3])[:4]
    faces = []
    for (x, y, ww, hh) in fs:
        p = int(ww * 0.25); box = (max(0, x - p), max(0, y - int(hh * 0.45)), min(W, x + ww + p), min(H, y + hh + int(hh * 0.15)))
        a = np.asarray(im.crop(box).resize((40, 40), Image.BOX), dtype=np.float64) / 255
        f, rgb = measure(a); who, rn = judge(f)
        faces.append(dict(box=[round(box[0] / W, 4), round(box[1] / H, 4), round((box[2] - box[0]) / W, 4), round((box[3] - box[1]) / H, 4)],
                          f=[round(v, 3) for v in f], rgb=[round(v, 3) for v in rgb], who=who, rule=rn))
    t = np.asarray(im.resize((40, 40), Image.BOX), dtype=np.float64) / 255
    white = float((t.min(axis=2) > 0.85).mean())
    out[k] = dict(w=W, h=H, chars=it.get('chars', []), faces=faces, mean=[round(float(v), 3) for v in t.reshape(-1, 3).mean(0)], white=round(white, 3),
                  thumb=[int(v) for v in np.round(t * 255).astype(np.uint8).reshape(-1)])
for kk, vv in out.items():
    if kk not in ('g1_06', 'g5_47'): vv.pop('thumb', None)
open(os.path.join(ROOT, 'assets/js/c0_gallery_data.js'), 'w').write('/* build/make_c0_gallery.py로 생성 */\nvar C0GAL=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
for k, v in out.items():
    print(k, v['chars'], 'faces', len(v['faces']), [(NM[x['who']], x['rule'], x['f']) for x in v['faces']], 'mean', v['mean'], 'white', v['white'])
