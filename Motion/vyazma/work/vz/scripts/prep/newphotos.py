"""Подготовка фото для шортса про Вяземский котёл: обрезка значка Google Lens и рамок, увеличение, портреты 640×640.
usage: python3 scripts/prep/newphotos.py MATERIALS PUBLIC [key …]"""
import os, sys
from PIL import Image, ImageFilter, ImageOps
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {'tanks': (160, 165, 1125, 765), 'pilots': (160, 2, 1123, 601), 'prisoners': (162, 70, 1122, 667)}
SOFT = {'tanks'}  # без растяжки контраста
FACE = {}  # Лукин и Болдин — готовые портреты из «Дороги на Москву»
src, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
for k, b in CROP.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = Image.open(p).convert('L').crop(b)
    im = (im if k in SOFT else ImageOps.autocontrast(im, cutoff=0.5)).convert('RGB')
    f = min(2.0, 1500 / im.width)
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
    im.save(os.path.join(out, 'photos', k + '.jpg'), quality=92); print(k, im.size)
for k, b in FACE.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = Image.open(p).convert('L').crop(b).resize((640, 640), Image.LANCZOS).convert('RGB')
    im.save(os.path.join(out, 'portraits', k + '.jpg'), quality=93); print(k, im.size)
