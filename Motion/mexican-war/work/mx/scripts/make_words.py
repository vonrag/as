# ASR (faster-whisper, scripts/asr_mx.json) -> src/audio-words.json (слова субтитров с реальными таймингами голоса)
import json, re
A = json.load(open('scripts/asr_mx.json'))
# хвост «Thanks for watching!» — галлюцинация ASR после конца речи
while A and A[-1]['w'].lower().strip('!.,') in ('watching', 'for', 'thanks'):
    A.pop()
FIX = {'monterey': 'Monterrey', 'kearney': 'Kearny', 'rebellion': 'rebellion'}
out = []
for x in A:
    w = x['w']
    if re.match(r'^[,%]', w) and out:               # «5 ,000» → «5,000», «55 %» → «55%»
        out[-1]['w'] += w; out[-1]['e'] = x['e']; continue
    out.append({'w': w, 's': x['s'], 'e': x['e']})
# склейки по смыслу
i = 0
res = []
while i < len(out):
    w = out[i]
    nxt = out[i + 1] if i + 1 < len(out) else None
    if w['w'].lower() == 'mill' and nxt and nxt['w'].lower().startswith('race'):
        res.append({'w': 'millrace' + nxt['w'][4:], 's': w['s'], 'e': nxt['e']}); i += 2; continue
    if w['w'].startswith('$15') and nxt and nxt['w'].lower().startswith('dollars'):   # «$15 million. dollars.» → «15 million dollars.»
        pass
    res.append(w); i += 1
# «$15 million. dollars.» → «$15 million dollars.»
for k in range(len(res) - 1):
    if res[k]['w'] == 'million.' and res[k + 1]['w'].lower() == 'dollars.':
        res[k]['w'] = 'million'
for w in res:
    base = re.sub(r'[^A-Za-z]', '', w['w']).lower()
    if base in FIX:
        w['w'] = re.sub(re.escape(re.sub(r'[^A-Za-z]', '', w['w'])), FIX[base], w['w'], flags=re.I)
    w['w'] = w['w'].replace('$15', '15')
# тайминги: слово не короче 0.08 с, маленькие щели внутри фразы закрываем
prev = 0
for w in res:
    w['s'] = round(max(w['s'], prev), 3); w['e'] = round(max(w['e'], w['s'] + 0.08), 3); prev = w['e']
for k in range(len(res) - 1):
    g = res[k + 1]['s'] - res[k]['e']
    if 0 < g < 0.25: res[k]['e'] = res[k + 1]['s']
json.dump(res, open('src/audio-words.json', 'w'), ensure_ascii=False)
print(len(res), 'слов, конец речи', res[-1]['e'])
print(' '.join(w['w'] for w in res))
