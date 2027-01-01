"""Prepare the user's photos for the plates: strip the thin dark frames that come with
screenshots, upscale 2x (Lanczos) with a light unsharp mask, save as JPEG into public/photos.
usage: python3 photos.py SRC_DIR OUT_DIR  (SRC files named <key>.png)"""
import sys, os
from PIL import Image, ImageFilter
import numpy as np

src, out = sys.argv[1], sys.argv[2]
# manual crops (left, top, right, bottom) applied before the frame strip: 'factory' had a Google Lens button in the bottom-left corner
CROP = {'factory': (66, 0, 0, 0)}
KEYS = ['arizona', 'yamamoto', 'carrier', 'row', 'enterprise', 'roosevelt', 'nimitz', 'midway', 'factory', 'surrender']

def is_frame(line):
    m, s = line.mean(), line.std()
    return 30 <= m <= 56 and s < 3.0

def strip(a):
    g = a.astype(float).mean(axis=2)
    h, w = g.shape
    t = 0
    while t < 8 and is_frame(g[t]): t += 1
    b = 0
    while b < 8 and is_frame(g[h - 1 - b]): b += 1
    l = 0
    while l < 8 and is_frame(g[:, l]): l += 1
    r = 0
    while r < 8 and is_frame(g[:, w - 1 - r]): r += 1
    return t, b, l, r

for k in KEYS:
    p = os.path.join(src, k + '.png')
    if not os.path.exists(p): continue
    im = Image.open(p).convert('RGB')
    if k in CROP:
        cl, ct, cr, cb = CROP[k]
        im = im.crop((cl, ct, im.width - cr, im.height - cb))
    a = np.array(im)
    t, b, l, r = strip(a)
    im = im.crop((l, t, im.width - r, im.height - b))
    big = im.resize((im.width * 2, im.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=70, threshold=2))
    big.save(os.path.join(out, k + '.jpg'), quality=93, subsampling=0)
    print(k, im.size, 'cropped', (t, b, l, r), '->', big.size)
