"""Подготовка фото для шортса про 33-ю армию: обрезка значка Google Lens и рамок, увеличение, портреты 400×400.
usage: python3 scripts/prep/newphotos.py MATERIALS PUBLIC [key …]"""
import os, sys
from PIL import Image, ImageFilter
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {
    'march': (95, 8, 1125, 648), 'wehrmacht': (160, 112, 1125, 712), 'plane': (310, 28, 1095, 516), 'flood': (0, 170, 1125, 870), 'grave': (0, 90, 835, 609), 'monument': (60, 30, 1081, 665),
}
FACE = {'zhukov': (130, 0, 690, 560), 'belov': (5, 0, 725, 720)}
src, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
for k, b in CROP.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = Image.open(p).convert('L').convert('RGB').crop(b)
    f = max(1.0, min(2.0, 1500 / im.width))
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
    im.save(os.path.join(out, 'photos', k + '.jpg'), quality=92); print(k, im.size)
for k, b in FACE.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = Image.open(p).convert('L').crop(b).resize((400, 400), Image.LANCZOS).convert('RGB')
    im.save(os.path.join(out, 'portraits', k + '.jpg'), quality=93); print(k, im.size)
