"""Подготовка 14 новых фото: обрезка значка Google Lens и рамок, увеличение, портреты 400×400.
usage: python3 scripts/prep/newphotos.py MATERIALS PUBLIC [key …]"""
import os, sys
from PIL import Image, ImageFilter
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {
    'badaev': (163, 150, 1121, 733), 'tikhvin': (163, 65, 1123, 648), 'vavilov': (12, 0, 844, 1040),
    'tanya': (10, 0, 757, 1122), 'diary': (217, 300, 1123, 757),
    'kronstadt': (165, 30, 1125, 613), 'thunder': (345, 0, 1125, 473), 'guns44': (165, 40, 1125, 623),
    'danger': (142, 12, 982, 522),
    'myasnoy': (160, 95, 1125, 680), 'cleaning': (4, 0, 886, 540), 'cabbage': (8, 8, 775, 1106),
}
FACE = {'zhukov': (125, 0, 705, 580), 'manstein': (90, 80, 730, 720)}
src, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
for k, b in CROP.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = Image.open(p).convert('RGB').crop(b)
    f = max(1.0, min(2.0, 1500 / im.width))
    im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 55, 2))
    im.save(os.path.join(out, 'photos', k + '.jpg'), quality=92); print(k, im.size)
for k, b in FACE.items():
    p = os.path.join(src, k + '.jpg')
    if (keys and k not in keys) or not os.path.exists(p): continue
    im = Image.open(p).convert('L').crop(b).resize((400, 400), Image.LANCZOS).convert('RGB')
    im.save(os.path.join(out, 'portraits', k + '.jpg'), quality=93); print(k, im.size)
