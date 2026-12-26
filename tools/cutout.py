"""Cut a badge out of its background and size it for the game.

    python3 tools/cutout.py picture.png skins/dishes/ceviche-mixto.png

Works on artwork with a closed dark outline: everything outside that line becomes transparent.
"""
import sys
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1:3]
im = Image.open(src).convert('RGB')
im.thumbnail((2000, 2000), Image.LANCZOS)
w, h = im.size
# walls = the dark outline; flood the rest from outside
walls = im.convert('L').point(lambda v: 0 if v < 70 else 255)
pad = Image.new('L', (w + 2, h + 2), 255)
pad.paste(walls, (1, 1))
ImageDraw.floodfill(pad, (0, 0), 128)
mask = pad.crop((1, 1, w + 1, h + 1)).point(lambda v: 0 if v == 128 else 255)
# drop specks left in the background, then tuck the edge just inside the outline
mask = mask.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3))
share = sum(mask.histogram()[128:]) / (w * h)
if not .15 < share < .97:
    sys.exit(f'The outline could not be followed ({share:.0%} kept). Is it closed and dark?')
im.putalpha(mask)
im = im.crop(mask.getbbox())
side = max(im.size)
sq = Image.new('RGBA', (side, side))
sq.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
sq = sq.resize((640, 640), Image.LANCZOS)
sq.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(out, optimize=True)
print(f'{out}: 640 x 640, {share:.0%} of the picture kept')
