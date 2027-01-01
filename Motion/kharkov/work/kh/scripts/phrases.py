# проверяет, что каждая фраза из tw('…') есть в озвучке (в нужном номере повтора)
import json, re, sys
norm = lambda s: re.sub(r'[^а-яa-z0-9]', '', s.lower().replace('ё', 'е'))
W = [norm(x['w']) for x in json.load(open('src/audio-words.json'))]
src = open('src/data.ts').read().split('export const LAST_E')[1]; bad = 0
for m in re.finditer(r"tw\('([^']+)'(?:,\s*(\d+))?", src):
    T = [norm(x) for x in re.split(r'\s+', m[1]) if norm(x)]; n = int(m[2] or 0)
    c = sum(W[i:i+len(T)] == T for i in range(len(W) - len(T) + 1))
    if c <= n: bad += 1; print(m[1], '#', n, 'найдено', c)
print('плохих фраз:', bad)
