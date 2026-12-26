# Skins

Drop images here and push. Use JPG or PNG.

- `start.jpg` (or `start.png`): the start screen, about 2400 x 1350. It fills the screen and is cropped to fit, so keep the important part near the centre and leave the lower part calm for the buttons.
- `start-tall.jpg` (or `.png`): optional version for a phone held upright, about 1350 x 2400.

When there is a start image, the game hides its own title, so put the title in your picture.

## Dishes

`dishes/<name>.png`, square with a transparent background, 640 x 640. The name is the dish in lower case without accents, for example `dishes/ceviche-mixto.png` or `dishes/causa-limena.png`. Dishes without a picture keep the painted one.

If the background isn't transparent, `python3 tools/cutout.py picture.png skins/dishes/<name>.png` cuts out artwork that has a closed dark outline.
