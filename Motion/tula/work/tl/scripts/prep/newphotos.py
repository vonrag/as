"""Подготовка фото для шортса про Тулу: обрезка значка Google Lens и рамок, увеличение, портреты шириной 640.
usage: python3 scripts/prep/newphotos.py MATERIALS PUBLIC [key …]"""
import os, sys
from PIL import Image, ImageFilter, ImageOps
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {'zenitka': (248, 0, 1060, 505), 'workers': (15, 0, 1125, 606), 'barricades': (215, 75, 1125, 641), 'repair': (148, 0, 1125, 607), 'frost': (160, 90, 1115, 684)}
COLOR = set()
FACE = {'volnyansky': (4, 0, 820, 955), 'boldin': (85, 10, 655, 623)}
src, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
for k, b in CROP.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = (Image.open(p) if k in COLOR else Image.open(p).convert('L')).convert('RGB').crop(b)
    f = min(2.0, 1500 / im.width)
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
    im.save(os.path.join(out, 'photos', k + '.jpg'), quality=92); print(k, im.size)
for k, b in FACE.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = ImageOps.autocontrast(Image.open(p).convert('L').crop(b), cutoff=0.5).resize((640, round(640 * (b[3] - b[1]) / (b[2] - b[0]))), Image.LANCZOS).convert('RGB')
    im.save(os.path.join(out, 'portraits', k + '.jpg'), quality=93); print(k, im.size)
