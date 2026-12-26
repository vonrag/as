"""Подготовка фото для шортса про Вторую ударную армию: обрезка значка Google Lens и рамок, увеличение, портреты 640×640.
usage: python3 scripts/prep/newphotos.py MATERIALS PUBLIC [key …]"""
import os, sys
from PIL import Image, ImageFilter, ImageOps
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {'skiers': (80, 14, 1013, 594), 'mud': (365, 250, 1121, 720), 'memorial': (165, 45, 1125, 642)}
COLOR = {'memorial'}   # современное фото оставляем цветным
FACE = {'vlasov': (45, 22, 755, 732)}
src, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
for k, b in CROP.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = (Image.open(p) if k in COLOR else Image.open(p).convert('L')).convert('RGB').crop(b)
    if k == 'mud': im = ImageOps.autocontrast(im, cutoff=1).point(lambda v: round(255 * (v / 255) ** 0.82))   # снимок тёмный
    f = min(2.0, 1500 / im.width)
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
    im.save(os.path.join(out, 'photos', k + '.jpg'), quality=92); print(k, im.size)
for k, b in FACE.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = Image.open(p).convert('L').crop(b).resize((640, 640), Image.LANCZOS).convert('RGB')
    im.save(os.path.join(out, 'portraits', k + '.jpg'), quality=93); print(k, im.size)
