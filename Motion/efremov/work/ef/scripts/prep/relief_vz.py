"""Детальная светотень (z11): Вязьма — Угра — Износки — Верея. Обзорные растры relief.jpg и relief_rz.jpg взяты из проекта «Ржев».
usage: EFDATA=… python3 scripts/prep/relief_vz.py"""
import os, re, json
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'relief_rz.py'), encoding='utf-8').read()
os.environ['RZDATA'] = os.environ.get('EFDATA', '/tmp/claude-0/s/165051780729/scratchpad/efdata')
exec(compile(src[:src.index('boxes={}')], 'relief_rz', 'exec'))
lo0, lo1, la0, la1, z, RL = 33.8, 36.6, 54.5, 55.55, 11, 16
B = boxof(lo0, lo1, la0, la1)
E = sample('vz', z, B, RL, (lo0, lo1), (la0, la1)); Sv = shade(E, B, RL, 5.0, tint_div=260.0, tint_amt=0.1, blur=6)
bx = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'boxes.json')))['rz']
G = Image.open(OUT + '/relief_rz.jpg').convert('L'); k = G.width / bx['w']
G = G.crop((round((B[0] - bx['x']) * k), round((B[1] - bx['y']) * k), round((B[0] + B[2] - bx['x']) * k), round((B[1] + B[3] - bx['y']) * k)))
g = np.asarray(G, np.float32) / 255   # под деталью лежит обзор: вычитаем его, чтобы сумма двух overlay была ровной
detail(Sv, g, OUT + '/relief_vz.jpg', 90)
print('BOX_VZ', dict(zip('xywh', B)))
