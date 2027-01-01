"""Turn a picture of a house front into skins/buildings/<name>.webp, and optionally repaint its walls:

    python3 tools/front.py picture.jpg barranco-2 [--crop 14,10,2030,808] [--paint '#d9607c' --keep 344,284,540,670 ...]

--crop cuts off the margin (left, top, right, bottom). --paint gives the strongly coloured walls a new
colour, with their stains and cracks; --keep marks boxes, in the original picture, that stay as they are
(wooden doors, shutters, glass). Keep --width modest: every picture takes up graphics memory on the phone.
--loose 1.5 accepts more shades of it. --only repaints just the walls of that colour, for pale walls or a house where the brick should stay brick.
--cut does the same for white that touches any edge. --glow writes <name>-luz.webp, only the lamplight inside the given boxes, for
districts seen at night; a lower --warm also takes the palest light, when the boxes are tight.
--sky makes the white around the roofline see-through. --patch 158 fills it instead with the picture 158 pixels further in.
"""
import argparse
import numpy as np
from PIL import Image, ImageDraw
a = argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('name'); a.add_argument('--crop'); a.add_argument('--paint'); a.add_argument('--keep', nargs='*', default=[]); a.add_argument('--only'); a.add_argument('--warm', type=float, default=45); a.add_argument('--loose', type=float, default=1); a.add_argument('--sky', action='store_true'); a.add_argument('--cut', action='store_true'); a.add_argument('--glow', nargs='*', default=[]); a.add_argument('--patch', type=int); a.add_argument('--width', type=int, default=1536); a = a.parse_args()
im = Image.open(a.src).convert('RGB'); box = lambda s: tuple(int(v) for v in s.split(','))
def outside(im): # the white that touches the top of the picture
    w, h = im.size; g = Image.fromarray(np.where(np.asarray(im).min(2) > 236, 255, 0).astype('uint8')); big = Image.new('L', (w + 2, h + 2), 0); big.paste(255, (0, 0, w + 2, h + 2 if a.cut else 1)); big.paste(g, (1, 1)); ImageDraw.floodfill(big, (0, 0), 128); return np.asarray(big)[1:-1, 1:-1] == 128
if a.patch:
    p = np.asarray(im).copy(); m = outside(im); w = p.shape[1]; x = np.arange(w); q = p[:, np.where(x < w / 2, x + a.patch, x - a.patch)]; p[m] = q[m]; im = Image.fromarray(p)
if a.glow: # bright and warm is light; everything else is black
    p = np.asarray(im).astype(float); m = np.zeros(p.shape[:2]); q = np.clip((p[..., 0] - 165) / 45, 0, 1) * np.clip((p[..., 0] - p[..., 2] - a.warm) / 30, 0, 1)
    for k in a.glow: x0, y0, x1, y1 = box(k); m[y0:y1, x0:x1] = q[y0:y1, x0:x1]
    g = Image.fromarray((p * m[..., None]).astype('uint8')).crop(box(a.crop)); w = a.width // 2; g.resize((w, round(g.height * w / g.width)), Image.LANCZOS).save(f'skins/buildings/{a.name}-luz.webp', quality=80, method=6)
hole = outside(im) if a.sky or a.cut else None
if a.paint:
    p = np.asarray(im).astype(float) / 255; hi, lo = p.max(2), p.min(2); sat = (hi - lo) / np.maximum(hi, .01); m = np.clip((sat - .34) / .14, 0, 1)
    m = np.maximum(m, np.clip((p[..., 1] + p[..., 2] - 2 * p[..., 0] - .06) / .1, 0, 1)) # faded blues and greens are paint too; bare plaster is not
    if a.only:
        rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
        o = rgb(a.only); d = np.abs(p / np.maximum(p.mean(2), .02)[..., None] - o / o.mean()).max(2); m = np.clip((.2 * a.loose - d) / .09, 0, 1) if o.max() - o.min() > .3 else np.clip((.1 - d) / .04, 0, 1)
    m *= np.clip((hi - .18) / .2, 0, 1) # the ink stays black
    for k in a.keep: x0, y0, x1, y1 = box(k); m[y0:y1, x0:x1] = 0
    lum = p @ [.3, .59, .11]; new = np.array([int(a.paint[i:i + 2], 16) for i in (1, 3, 5)]) / 255; ref = np.zeros_like(lum)
    wide = np.concatenate([np.full(1, 0), np.linspace(0, lum.shape[1], 9).astype(int)[1:]]) # walls may have several colours: even them out strip by strip
    if a.only: wide = wide[[0, -1]]
    for x0, x1 in zip(wide[:-1], wide[1:]): ref[:, x0:x1] = np.median(lum[:, x0:x1][m[:, x0:x1] > .9])
    p = p * (1 - m[..., None]) + np.clip(new * (lum / ref)[..., None], 0, 1) * m[..., None]; im = Image.fromarray((p * 255).astype('uint8'))
if hole is not None: p = np.dstack([np.asarray(im), np.where(hole, 0, 255).astype('uint8')]); p[hole, :3] = (30, 26, 24); im = Image.fromarray(p, 'RGBA')
if a.crop: im = im.crop(box(a.crop))
im = im.resize((a.width, round(im.height * a.width / im.width)), Image.LANCZOS); out = f'skins/buildings/{a.name}.webp'; im.save(out, quality=82, method=6); print(out, im.size)
