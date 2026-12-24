"""Подготовка фото для шортса про Ораниенбаум: обрезка значка Google Lens и рамок, увеличение, портреты 400×400.
usage: python3 scripts/prep/newphotos.py MATERIALS PUBLIC [key …]"""
import os, sys
from PIL import Image, ImageFilter
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {
    'marines': (160, 124, 1125, 724), 'gorka': (0, 0, 1100, 684), 'train': (160, 100, 1125, 700), 'iceroad': (165, 20, 1125, 617),
    'attack': (160, 40, 1125, 640), 'palace': (165, 8, 1125, 605),
    'attack': (160, 62, 1125, 662), 'palace': (165, 0, 1125, 597),
}
FACE = {'fedyuninsky': (0, 0, 600, 600)}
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
