"""Подготовка фото для «Дороги на Москву»: обрезка значка поиска и свастики, серый тон, портреты.
usage: python3 scripts/prep/newphotos.py ../../materials public [key …]"""
import os, sys
from PIL import Image, ImageFilter, ImageOps
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {'border': (160, 112, 1125, 680), 'planes': (160, 106, 1125, 674), 'buinichi': (160, 34, 1125, 602), 'simonov': (8, 64, 1116, 716), 'lights': (160, 30, 1125, 598), 'militia': (92, 2, 1120, 607), 'katukov': (0, 8, 861, 776), 't34': (157, 40, 1125, 610), 'cadets': (38, 2, 1110, 632), 'pillbox': (170, 205, 1002, 694), 'polosukhin': (20, 70, 930, 900), 'ditches': (0, 10, 1125, 672), 'abandoned': (160, 40, 1125, 608), 'panfilov': (4, 6, 822, 722)}
FACE = {'hoth': (85, 92, 665, 672), 'pavlov': (76, 66, 590, 713), 'lukin': (126, 112, 646, 767), 'brauchitsch': (130, 146, 646, 662)}
src, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
for d, box, W in (('photos', CROP, 1500), ('portraits', FACE, 520)):
    for k, b in box.items():
        p = os.path.join(src, k + '.jpg')
        if (keys and k not in keys) or not os.path.exists(p): continue
        im = ImageOps.autocontrast(Image.open(p).convert('L').crop(b), cutoff=0.5)
        f = min(2.0, W / im.width)
        im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
        if f > 1: im = im.filter(ImageFilter.UnsharpMask(1.6, 55, 2))
        im.convert('RGB').save(os.path.join(out, d, k + '.jpg'), quality=92); print(k, im.size)
