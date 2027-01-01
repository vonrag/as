"""Подготовка фото для шортса про Смоленское сражение: обрезка значка Google Lens и рамок, увеличение, портреты 640×640.
usage: python3 scripts/prep/newphotos.py MATERIALS PUBLIC [key …]"""
import os, sys
from PIL import Image, ImageFilter, ImageOps
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {'tanks': (0, 250, 680, 673), 'ruins': (165, 100, 1120, 694), 'pontoon': (235, 20, 1105, 561), 'yelnya': (165, 25, 1120, 619)}
COLOR = set()
FACE = {'rokossovsky': (70, 10, 790, 730), 'halder': (25, 12, 815, 802)}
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
    im = Image.open(p).convert('L').crop(b).resize((640, 640), Image.LANCZOS).convert('RGB')
    im.save(os.path.join(out, 'portraits', k + '.jpg'), quality=93); print(k, im.size)
