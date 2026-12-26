"""Trim transparent badges and size them for the game: import_dishes.py <folder> skins/dishes"""
import glob, os, sys
from PIL import Image, ImageChops, ImageFilter
src, out = sys.argv[1:3]
HAIRLINE = {'arroz-chaufa', 'tallarin-saltado'}  # these came with a stray thin ring around the badge
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    n = os.path.basename(f)[:-4]; im = Image.open(f).convert('RGBA'); a = im.getchannel('A')
    if n in HAIRLINE:
        solid = a.point(lambda v: 255 if v > 90 else 0).filter(ImageFilter.MinFilter(11)).filter(ImageFilter.MaxFilter(15)); a = ImageChops.multiply(a, solid); im.putalpha(a)
    im = im.crop(a.point(lambda v: 255 if v > 24 else 0).getbbox()); s = max(im.size); q = Image.new('RGBA', (s, s)); q.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
    q.resize((640, 640), Image.LANCZOS).quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(os.path.join(out, n + '.png'), optimize=True)
