"""Подготовка фото для шортса про Чосинское водохранилище: обрезка значка Google Lens и рамок, увеличение, портреты 400×400.
usage: python3 scripts/prep/newphotos.py MATERIALS PUBLIC [key …]"""
import os, sys
from PIL import Image, ImageFilter
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {
    'treadway': (250, 118, 1054, 618), 'refugees': (52, 90, 1072, 724),
    'column': (200, 250, 2858, 1903),
    'chinese': (160, 140, 1125, 740), 'airlift': (160, 8, 1125, 608), 'blown': (160, 100, 1125, 700),
}
FACE = {'smith': (186, 0, 1443, 1257)}
src, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
for k, b in CROP.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = Image.open(p).convert('L').convert('RGB').crop(b)
    f = min(2.0, 1500 / im.width)
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
    im.save(os.path.join(out, 'photos', k + '.jpg'), quality=92); print(k, im.size)
for k, b in FACE.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = Image.open(p).convert('L').crop(b).resize((400, 400), Image.LANCZOS).convert('RGB')
    im.save(os.path.join(out, 'portraits', k + '.jpg'), quality=93); print(k, im.size)
