# Skins

Drop images here and push. Use JPG or PNG.

- `start.jpg` (or `start.png`): the start screen, about 2400 x 1350. The title is part of the picture. On wide phones the top and bottom are cropped a little; the buttons sit at the lower left.
- `start-tall.jpg` (or `.png`): optional version for a phone held upright, about 1350 x 2200. It is fitted to the width from the top, and should fade to #150a26 at the bottom, where the buttons sit.

When there is a start image, the game hides its own title, so put the title in your picture.

## Buildings

`buildings/<district>-<number>.webp`: a house front seen perfectly straight on, filling the picture from edge to edge. Barranco uses `barranco-0` to `barranco-3` (one-storey casonas, about 5:2), `4` to `8` (two storeys, 4:3, without a balcony: the game adds one at the middle door upstairs), `9` and `10` (flats, 7:8), `11` and `12` (corner shops, 3:2, with a blank band for the name). Surco uses names instead: `surco-dos` and `surco-tres` (brick over a painted ground floor), `surco-casa` (tiled house), `surco-villa` with its garden wall `surco-muro`, and `surco-torre` (four floors, stacked) on `surco-base`, each with a number per colour. Central Lima (`js/centro.js`): `lima-uno` and `lima-dos` (mansions without balconies), `lima-balcon` (nine bays, set on a 3D box), `lima-deco` and `lima-galo` (four floors, stacked), `lima-arcos` and `lima-tiendas` (ground floors). Each has a `-luz` picture with only its lit windows, which glow at night. San Isidro (`js/olivar.js`): `sanisidro-vidrio` and `-terraza` (four floors, stacked), `-lobby` and `-boutiques` (ground floors), `-tudor`, `-clasica` and `-moderna` (houses), with `-luz` pictures too. Miraflores (`js/costa.js`): `miraflores-curva`, `-ladrillo` and `-hotel` (four floors, stacked), `-cafe` and `-entrada` (ground floors), `-casona` and `-playa` (houses). `python3 tools/front.py picture.jpg barranco-1` prepares a picture, and can repaint the walls to make more houses out of one drawing.

## Dishes

`dishes/<name>.png`, square with a transparent background, 640 x 640. The name is the dish in lower case without accents, for example `dishes/ceviche-mixto.png` or `dishes/causa-limena.png`. Dishes without a picture keep the painted one.

If the background isn't transparent, `python3 tools/cutout.py picture.png skins/dishes/<name>.png` cuts out artwork that has a closed dark outline.

`python3 tools/import_dishes.py <folder> skins/dishes` trims and resizes a folder of badges that are already transparent.

## Motorcycle

`bike.webp`: the handlebars seen by the rider, with a transparent background and see-through mirror glass. The drawing is 16:9 and centred; below and beside it the picture continues (400/1530 more height, 520/2720 more width on each side) so that the arms always run off the screen. The game adds the reflections, speedometer and phone at positions set in `js/cockpit.js` (`drawnBike`), so a new drawing should keep the same layout.

## Logo

`logo.webp`: the title on a transparent background, 860 wide. Used on the loading, pause, score, settings and ready screens, and on a billboard.

## Music

`music/<district>.mp3`: a song for one district, for example `music/barranco.mp3`. Make it with `python3 tools/loop_song.py song.wav barranco`, which finds a place to loop and evens out the volume, then add the line it prints to `G.SONGS` in `js/music.js`. Districts without a song play the built-in band.
