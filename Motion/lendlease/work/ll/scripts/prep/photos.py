"""Prepare the user's photos for the plates: strip the thin dark frames that come with
screenshots, upscale 2x (Lanczos) with a light unsharp mask, save as JPEG into public/photos.
usage: python3 photos.py SRC_DIR OUT_DIR  (SRC files named <key>.png или <key>.jpg)"""
import sys, os
from PIL import Image, ImageFilter
import numpy as np

src, out = sys.argv[1], sys.argv[2]

# обрезки (left, top, right, bottom) в пикселях исходника: значок «Google Lens» и метки размера у скриншотов из поиска
CROP = {'arctic': (0, 0, 0, 150), 'unload': (0, 0, 0, 150), 'attack': (0, 0, 0, 160), 'iran': (0, 0, 0, 150), 'vlad': (0, 0, 0, 190), 'katyusha': (0, 0, 0, 150), 'tushonka': (175, 14, 0, 28), 'cobra': (170, 0, 0, 0), 'column': (0, 0, 0, 152)}   # значок «Google Lens» внизу слева
# закраска водяного знака архива на ровном фоне: (x0, y0, x1, y1, порог яркости) — тёмные пиксели ниже порога внутри
# прямоугольника заменяются сглаженным фоном вокруг (только «светлые» источники), плюс лёгкое зерно
INPAINT = {}
KEYS = ['arctic', 'unload', 'attack', 'iran', 'vlad', 'cobra', 'katyusha', 'tushonka', 'column']

def is_frame(line):
    m, s = line.mean(), line.std()
    return 30 <= m <= 56 and s < 3.0

def gblur(arr, sigma):
    r = int(3 * sigma)
    k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    p = np.pad(arr, ((r, r), (r, r)), mode='edge')
    tmp = np.apply_along_axis(lambda v: np.convolve(v, k, mode='valid'), 0, p)
    return np.apply_along_axis(lambda v: np.convolve(v, k, mode='valid'), 1, tmp)

def inpaint(im, box):
    x0, y0, x1, y1, thr = box
    a = np.asarray(im).astype(np.float32)
    g = a.mean(axis=2)
    mask = np.zeros(g.shape, bool)
    mask[y0:y1, x0:x1] = g[y0:y1, x0:x1] < thr
    mask = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    mask[:y0, :] = False
    keep = ((~mask) & (g > thr - 21)).astype(np.float32)
    den = gblur(keep, 6)
    out = a.copy()
    noise = np.random.default_rng(5).normal(0, 2.5, size=g.shape).astype(np.float32)
    for c in range(3):
        fill = gblur(a[..., c] * keep, 6) / np.maximum(den, 1e-3) + noise
        out[..., c] = np.where(mask, fill, a[..., c])
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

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
    p = next((os.path.join(src, k + e) for e in ('.png', '.jpg', '.jpeg') if os.path.exists(os.path.join(src, k + e))), None)
    if not p: continue
    im = Image.open(p).convert('RGB')
    if k in INPAINT:
        im = inpaint(im, INPAINT[k])
    if k in CROP:
        cl, ct, cr, cb = CROP[k]
        im = im.crop((cl, ct, im.width - cr, im.height - cb))
    a = np.array(im)
    t, b, l, r = strip(a)
    im = im.crop((l, t, im.width - r, im.height - b))
    f = 2 if im.width < 1000 else 1
    big = im.resize((im.width * f, im.height * f), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.4, percent=70, threshold=2))
    big.save(os.path.join(out, k + '.jpg'), quality=93, subsampling=0)
    print(k, im.size, 'cropped', (t, b, l, r), '->', big.size)
