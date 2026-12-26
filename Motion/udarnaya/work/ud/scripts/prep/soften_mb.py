"""Рельеф у Мясного Бора после relief_bl.py: сглаживание, слабее контраст, края растворяются в нейтральный серый (не видно рамки растра).
Болота: цвет воды прямо в картинке. usage: python3 scripts/prep/soften_mb.py SRC_relief_mb.jpg"""
import sys
import numpy as np
from PIL import Image, ImageFilter
a = np.asarray(Image.open(sys.argv[1]).convert('L').filter(ImageFilter.GaussianBlur(3.2))).astype(float)
h, w = a.shape
edge = lambda n, k: np.minimum(np.arange(n), np.arange(n)[::-1]) / (n * k)
s = lambda u: (lambda v: v * v * (3 - 2 * v))(np.clip(u, 0, 1))
m = s(edge(h, 0.16))[:, None] * s(edge(w, 0.14))[None, :]
Image.fromarray(np.clip(128 + (a - a.mean()) * 0.6 * m, 0, 255).astype('uint8')).save('public/relief_mb.jpg', quality=92)
b = np.array(Image.open('public/bog.png').convert('RGBA'))
b[..., :3] = (70, 132, 204)
Image.fromarray(b).save('public/bog.png', optimize=True)
