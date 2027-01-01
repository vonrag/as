# ВРЕМЕННЫЕ тайминги слов (оценка 2,2 слова/с) — пока нет озвучки. Заменяются на реальные после выравнивания по WAV.
import json, re
T = open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','..','..','voice-text.txt'), encoding='utf-8').read()
out, t = [], 0.4
for para in T.strip().split('\n\n'):
    for w in para.split():
        if not re.search(r'[A-Za-zА-Яа-яЁё0-9]', w): continue   # тире отдельно не озвучиваем
        d = 0.13 + 0.050 * len(re.sub(r'[^\wЁё]', '', w))
        out.append({'w': w, 's': round(t, 2), 'e': round(t + d, 2)}); t += d + 0.02
        if re.search(r'[.?!]$', w): t += 0.30
    t += 0.45
json.dump(out, open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.abspath(__file__)),'..','..','src','audio-words.json'), 'w'), ensure_ascii=False)
print(len(out), 'слов, конец', out[-1]['e'])
