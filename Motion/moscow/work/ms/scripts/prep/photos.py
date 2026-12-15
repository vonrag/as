"""Подготовка открытых фото для плашек: оригиналы <ключ>.jpg из SRC_DIR -> public/photos/<ключ>.jpg.
Ширина доводится до 1544 px (окно плашки 772 px, запас под zoom/2x): меньшие снимки увеличиваются Lanczos
с лёгким unsharp mask, большие уменьшаются. usage: python3 photos.py SRC_DIR OUT_DIR"""
import sys, os
from PIL import Image, ImageFilter

src, out = sys.argv[1], sys.argv[2]
KEYS = ['germans', 'typhoon', 'vyazma', 'mud', 'zhukov', 'hedgehogs', 'parade', 'winter', 'siberia', 'klin']
TARGET_W = 1544
# ручные обрезки (left, top, right, bottom) в долях кадра, если нужно убрать подписи/рамки
CROP = {}

for k in KEYS:
    p = os.path.join(src, k + '.jpg')
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB')
    if k in CROP:
        l, t, r, b = CROP[k]
        im = im.crop((int(im.width * l), int(im.height * t), int(im.width * (1 - r)), int(im.height * (1 - b))))
    w, h = im.size
    if w != TARGET_W:
        im = im.resize((TARGET_W, round(h * TARGET_W / w)), Image.LANCZOS)
        if w < TARGET_W:
            im = im.filter(ImageFilter.UnsharpMask(radius=1.4, percent=60, threshold=2))
    im.save(os.path.join(out, k + '.jpg'), quality=93, subsampling=0)
    print(k, (w, h), '->', im.size)
