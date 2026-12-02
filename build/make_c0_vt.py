# -*- coding: utf-8 -*-
"""분류편 0 · '글과 숫자로 풀어 보기' 자료 — 그림을 만든 프롬프트의 낱말과, 판정기가 그 그림에서 잰 숫자 벡터를 나란히 놓는다
- A·B 그림(같은 장면에서 낱말 하나만 바꾼 쌍): 얼굴을 찾아 머리 자리 세 숫자와 판정을 잰다(make_c0_gallery.py와 같은 방법)
- 연구실 얼굴: 하루 f_0030, 모아 f_0017, 시아 f_0001, 박사 얼굴 13장(잘못 잘린 3장은 따로 표시)
- 처음 보는 화풍: 흑백 만화 하루 c1_r2_03
결과: assets/js/c0_vt_data.js (C0VT) — 페이지의 '벡터 → 글' 실험과 build/check_numbers_c0.py가 쓴다"""
import os, json
import numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'assets/js/rule_data.js')).read(); D = json.loads(s[s.index('{'):s.rindex('}') + 1]); RULES = D['rules']
casc = cv2.CascadeClassifier('/home/claude/models/lbpcascade_animeface.xml')


def judge(f):
    for k, (w, cs) in enumerate(RULES):
        if all(lo <= f[i] < hi for i, lo, hi in cs): return w, k + 1
    return 'unknown', 0


def head(a):
    h = a[2:12, 6:34].reshape(-1, 3).mean(0); return [round(float(h.mean()), 3), round(float(h[0] - h[1]), 3), round(float(h[1] - h[2]), 3)]


def face_file(path):
    return head(np.asarray(Image.open(path).convert('RGB').resize((40, 40), Image.BOX), dtype=np.float64) / 255)


def detect(key):
    im = Image.open(os.path.join(ROOT, 'assets/img/c0', key + '.webp')).convert('RGB'); W, H = im.size
    g = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2GRAY)
    fs = sorted([tuple(int(v) for v in r) for r in casc.detectMultiScale(cv2.equalizeHist(g), 1.1, 5, minSize=(40, 40))], key=lambda r: -r[2] * r[3])[:4]
    out = []
    for (x, y, w, h) in fs:
        p = int(w * 0.25); box = (max(0, x - p), max(0, y - int(h * 0.45)), min(W, x + w + p), min(H, y + h + int(h * 0.15)))
        f = head(np.asarray(im.crop(box).resize((40, 40), Image.BOX), dtype=np.float64) / 255)
        out.append(dict(box=[round(box[0] / W, 4), round(box[1] / H, 4), round((box[2] - box[0]) / W, 4), round((box[3] - box[1]) / H, 4)], f=f, who=judge(f)[0], rule=judge(f)[1]))
    return out


AB = ['s1_3', 'm1_1b', 's1_4', 'm1_2b', 's2_1', 'm2_1b', 's2_2', 'm2_2b', 's3_2', 'm3_1b', 's3_4', 'm3_2b', 's4_1', 'm4_1b', 's4_2', 'm4_2b', 's5_1', 'm5_1b', 's5_3', 'm5_2b']
out = dict(ab={k: detect(k) for k in AB})
LAB = [('f_0030.webp', 'haru', '하루'), ('f_0017.webp', 'moa', '모아'), ('f_0006.webp', 'sia', '시아'),
       ('f_0004.webp', 'doctor', '박사 · 평상복'), ('f_0174.webp', 'doctor', '박사 · 흰 위생모'), ('f_0176.webp', 'doctor', '박사 · 노란 안전모'), ('f_0042.webp', 'doctor', '박사 · 픽셀 클로즈업')]
out['faces'] = [dict(name=n, who=w, label=lb, src='faces', f=face_file(os.path.join(ROOT, 'assets/faces', n))) for n, w, lb in LAB]
out['faces'].append(dict(name='c1_r2_03.webp', who='haru', label='하루 · 흑백 만화', src='faces_new', f=[round(v, 3) for v in [x for x in D['new'] if x['name'] == 'c1_r2_03.webp'][0]['f']]))
for x in out['faces']: x['judge'] = judge(x['f'])[0]
# 박사 얼굴 13장 — 얼굴 찾기 도구가 엉뚱하게 자른 3장(모아 스티커 1, 보라 불꽃 2)은 따로 센다
import csv
rows = list(csv.DictReader(open(os.path.join(ROOT, 'assets/faces/faces.csv'), encoding='utf-8')))
BAD = {'f_0040.webp', 'f_0528.webp', 'f_0529.webp'}
doc = [dict(name=r['file'], f=face_file(os.path.join(ROOT, 'assets/faces', r['file'])), bad=r['file'] in BAD) for r in rows if r['character'] == 'doctor']
for x in doc: x['judge'] = judge(x['f'])[0]
out['doctor'] = doc
open(os.path.join(ROOT, 'assets/js/c0_vt_data.js'), 'w').write('/* build/make_c0_vt.py로 생성 */\nvar C0VT=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
for k, v in out['ab'].items(): print(k, [(x['f'], x['who']) for x in v])
for x in out['faces']: print(x['label'], x['f'], x['judge'])
from collections import Counter
print('doctor clean', Counter(x['judge'] for x in doc if not x['bad']), 'bad', [(x['name'], x['judge']) for x in doc if x['bad']])
