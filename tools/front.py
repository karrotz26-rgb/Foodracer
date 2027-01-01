"""Turn a picture of a house front into skins/buildings/<name>.webp, and optionally repaint its walls:

    python3 tools/front.py picture.jpg barranco-2 [--crop 14,10,2030,808] [--paint '#d9607c' --keep 344,284,540,670 ...]

--crop cuts off the margin (left, top, right, bottom). --paint gives the strongly coloured walls a new
colour, with their stains and cracks; --keep marks boxes, in the original picture, that stay as they are
(wooden doors, shutters, glass). Keep --width modest: every picture takes up graphics memory on the phone.
"""
import argparse
import numpy as np
from PIL import Image
a = argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('name'); a.add_argument('--crop'); a.add_argument('--paint'); a.add_argument('--keep', nargs='*', default=[]); a.add_argument('--width', type=int, default=1536); a = a.parse_args()
im = Image.open(a.src).convert('RGB'); box = lambda s: tuple(int(v) for v in s.split(','))
if a.paint:
    p = np.asarray(im).astype(float) / 255; hi, lo = p.max(2), p.min(2); sat = (hi - lo) / np.maximum(hi, .01); m = np.clip((sat - .34) / .14, 0, 1)
    m = np.maximum(m, np.clip((p[..., 1] + p[..., 2] - 2 * p[..., 0] - .06) / .1, 0, 1)) # faded blues and greens are paint too; bare plaster is not
    m *= np.clip((hi - .18) / .2, 0, 1) # the ink stays black
    for k in a.keep: x0, y0, x1, y1 = box(k); m[y0:y1, x0:x1] = 0
    lum = p @ [.3, .59, .11]; new = np.array([int(a.paint[i:i + 2], 16) for i in (1, 3, 5)]) / 255; ref = np.zeros_like(lum)
    wide = np.concatenate([np.full(1, 0), np.linspace(0, lum.shape[1], 9).astype(int)[1:]]) # walls may have several colours: even them out strip by strip
    for x0, x1 in zip(wide[:-1], wide[1:]): ref[:, x0:x1] = np.median(lum[:, x0:x1][m[:, x0:x1] > .9])
    p = p * (1 - m[..., None]) + np.clip(new * (lum / ref)[..., None], 0, 1) * m[..., None]; im = Image.fromarray((p * 255).astype('uint8'))
if a.crop: im = im.crop(box(a.crop))
im = im.resize((a.width, round(im.height * a.width / im.width)), Image.LANCZOS); out = f'skins/buildings/{a.name}.webp'; im.save(out, quality=82, method=6); print(out, im.size)
