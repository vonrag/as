import json, numpy as np
from PIL import Image
OV = dict(x=0, y=0, w=1000, h=765.5915934958201, R=3)
B = {}
for k in ('tx', 'cen', 'sw'):
    B[k] = json.load(open(f'relief_boxes_{k}.json'))[k]
def det(full, ref, refbox, box, out, R, gain=1.0, fe=50):
    F = np.asarray(Image.open(full), dtype=np.float32) / 255
    OH, OW = F.shape
    r = Image.open(ref); Rr = refbox['R']
    x0 = (box['x'] - refbox['x']) * Rr; y0 = (box['y'] - refbox['y']) * Rr
    c = r.crop((int(round(x0)), int(round(y0)), int(round(x0 + box['w'] * Rr)), int(round(y0 + box['h'] * Rr)))).resize((OW, OH), Image.BICUBIC)
    G = np.asarray(c, dtype=np.float32) / 255
    yy = np.minimum(np.arange(OH), OH - 1 - np.arange(OH))[:, None]; xx = np.minimum(np.arange(OW), OW - 1 - np.arange(OW))[None, :]
    ramp = np.clip(np.minimum(yy, xx) / float(fe), 0, 1); ramp = ramp * ramp * (3 - 2 * ramp)
    d = np.clip(0.5 + (F - G) * gain * ramp, 0, 1)
    Image.fromarray((d * 255).astype(np.uint8), 'L').save(out, quality=88)
    print(out, float(np.abs(d - 0.5).mean()))
for k in ('tx', 'cen', 'sw'):
    det(f'relief_{k}_full.jpg', 'relief_ov.jpg', OV, B[k], f'relief_{k}.jpg', B[k]['px'] / B[k]['w'])
json.dump({k: {kk: B[k][kk] for kk in ('x', 'y', 'w', 'h')} for k in B}, open('boxes.json', 'w'))
print(json.load(open('boxes.json')))
