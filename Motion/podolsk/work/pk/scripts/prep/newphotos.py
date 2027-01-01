"""Подготовка фото для «Подольских курсантов»: обрезка кнопки поиска и адреса сайта, серый тон, портреты.
usage: python3 scripts/prep/newphotos.py ../../materials public [key …]"""
import os, sys
from PIL import Image, ImageFilter, ImageOps
# прямоугольник обрезки (left, top, right, bottom) в пикселях исходника
CROP = {'tanks': (4, 262, 1118, 955), 'memorial': (160, 62, 1125, 662)}
COLOR = {'memorial'}  # снимок наших дней — в цвете
FACE = {'starchak': (60, 16, 920, 922), 'smirnov': (108, 2, 712, 740), 'aleshkin': (0, 205, 765, 1012)}
src, out, keys = sys.argv[1], sys.argv[2], sys.argv[3:]
for d, box, W in (('photos', CROP, 1500), ('portraits', FACE, 640)):
    for k, b in box.items():
        p = os.path.join(src, k + '.jpg')
        if (keys and k not in keys) or not os.path.exists(p): continue
        im = Image.open(p).convert('RGB').crop(b) if k in COLOR else ImageOps.autocontrast(Image.open(p).convert('L').crop(b), cutoff=0.5)
        f = min(2.0, W / im.width)
        im = im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)
        if f > 1: im = im.filter(ImageFilter.UnsharpMask(1.6, 55, 2))
        im.convert('RGB').save(os.path.join(out, d, k + '.jpg'), quality=92); print(k, im.size)
