# Skins

Drop images here and push. Use JPG or PNG.

- `start.jpg` (or `start.png`): the start screen, about 2400 x 1350. It fills the screen and is cropped to fit, so keep the important part near the centre and leave the lower part calm for the buttons.
- `start-tall.jpg` (or `.png`): optional version for a phone held upright, about 1350 x 2400.

When there is a start image, the game hides its own title, so put the title in your picture.

## Dishes

`dishes/<name>.png`, square with a transparent background, 640 x 640. The name is the dish in lower case without accents, for example `dishes/ceviche-mixto.png` or `dishes/causa-limena.png`. Dishes without a picture keep the painted one.

If the background isn't transparent, `python3 tools/cutout.py picture.png skins/dishes/<name>.png` cuts out artwork that has a closed dark outline.

`python3 tools/import_dishes.py <folder> skins/dishes` trims and resizes a folder of badges that are already transparent.

## Motorcycle

`bike.webp`: the handlebars seen by the rider, with a transparent background and see-through mirror glass. The drawing is 16:9 and centred; below and beside it the picture continues (400/1530 more height, 520/2720 more width on each side) so that the arms always run off the screen. The game adds the reflections, speedometer and phone at positions set in `js/cockpit.js` (`drawnBike`), so a new drawing should keep the same layout.
