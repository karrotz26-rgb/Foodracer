# ¡Al Toque!

A first-person arcade delivery game set in Lima, with five districts: Barranco at sunset, Miraflores on a busy morning, central Lima at night, Surco in the noon mist and San Isidro at dusk. Pick up food, ride your Chaski 110 through traffic, and deliver it while it's hot. The faster you arrive, the more you score.

## Play

Open `index.html` in a browser. There is nothing to install or build. Opened straight from a folder, the game uses its built-in motorcycle and adverts; the pictures in `skins/` need a web server, such as GitHub Pages or `python3 -m http.server`.

| Action | Keyboard | Gamepad | Touch |
| --- | --- | --- | --- |
| Steer | A / D or left / right | Left stick | Tilt the phone, or drag on the left |
| Throttle | W or up | Right trigger | Automatic |
| Brake, reverse | S or down | Left trigger | Brake |
| Turbo | Shift | A | Turbo |
| Slide | Space | X | Slide |
| Horn | H | Y | Horn |
| Pause / sound | P / M | | Pause button |

On iPhone, open the game in Safari over https and allow motion when asked. The way you hold the phone when a shift starts, or when you resume from pause, counts as straight ahead. Pause to change tilt sensitivity or switch to drag steering.

## Districts

| District | Light | Traffic |
| --- | --- | --- |
| Barranco | Sunset | Steady |
| Miraflores | Bright morning | Heavy, with traffic lights and a roundabout |
| Central Lima | Night | Gridlock |
| Surco | Misty noon, drizzle | Fast avenues and a highway |
| San Isidro | Blue hour | Rush hour, with big parks to cut through |

Each keeps its own best score. Only the chosen district is built, and switching reloads the page, so more districts don't use more memory.

## Modes

- **Shift:** race the clock. Deliveries add time.
- **Free ride:** no clock and no cancelled orders. Explore, or deliver at your own pace. End it from the pause menu. It doesn't change your best shift score.

## Look

The game is drawn as a printed comic: ink lines, halftone dots and misaligned colour plates. Switch to the classic look from the pause menu. The filter is in `js/comic.js`.

## Scoring

- Every order has a base price that grows with distance, plus a speed bonus of up to twice the base price. The bonus shrinks every second.
- Arrive with 45% of the order time left and it counts as "al toque". Consecutive ones build a multiplier.
- Crashes damage the food and cut the payment.
- Near misses, jumps, slides and smashed crates pay stunt points and fill the turbo.
- The shift clock gains time on each pickup and delivery. Those bonuses shrink as the shift goes on.

## Files

- `js/core.js`: helpers and the geometry builder
- `js/textures.js`: painted facades, murals and signs
- `js/levels.js`: the list of districts with their light, traffic and music
- `js/miraflores.js`: Miraflores street plan
- `js/lima.js`: central Lima street plan and landmarks
- `js/surco.js`: Surco street plan, landmarks, metro and park train
- `js/sanisidro.js`: San Isidro street plan, olive grove and golf course
- `js/district.js`: builds a district from a street plan with any angles
- `js/city.js`: Barranco street layout, terrain, buildings, restaurants and customers
- `js/cockpit.js`: motorcycle, gloves, gauge, mirrors, phone map
- `js/people.js`: characters and their walk
- `js/detail.js`: street detail, food carts, birds, paragliders
- `js/murals.js`: six original murals for Barranco
- `js/trades.js`: bodegas, ferreterías and other small shops, unfinished upper floors, building sites and cranes; `MIX` sets how many each district gets
- `js/street.js`: street food carts and street sellers; `MIX` sets how many, which ones and around which places in each district
- `js/lang.js`: the three languages (Spanglish, Spanish, Spanish with English underneath) and all customer comments
- `js/room.js`: playing with friends: the menu screens, the race and the other riders
- `js/net.js`: rooms in Firebase Realtime Database; loaded only when somebody opens a room. `firebase-rules.json` holds the security rules, which are pasted into the Firebase console by hand
- `vendor/firebase.min.js`: the parts of the Firebase web SDK 13.5.1 (Apache 2.0) that `net.js` uses, bundled with esbuild
- `js/places.js`: billboards, the 28 de Julio crossings, the Jorge Chávez market
- `js/life.js`: traffic, pedestrians, breakables
- `js/audio.js`: engine and effects, all synthesised
- `js/music.js`: the band: festejo, salsa, cumbia, merengue and cha-cha-cha, all original
- `js/dishes.js`: a painting of every dish
- `js/map.js`: the comic map for choosing a district
- `skins/`: your own images, such as the start screen
- `js/tilt.js`: tilt steering and motion permission
- `js/game.js`: riding physics, orders, scoring, HUD, input

Handy tuning spots in `js/game.js`: `clock: 75` (starting time), `vmax` (top speed), `G.price` (pay), `tight` (how fast the shift gets harder).

Street names, avenue angles and landmark positions are based on data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), with layouts simplified and distances compressed. The restaurants, delivery app and motorcycle are invented. Rendering uses [three.js](https://threejs.org) (MIT, in `vendor/`).

After changing any file, run `python3 tools/stamp.py` before committing. It marks the links in `index.html` so browsers fetch the new version instead of a saved one.

On a phone held upright the page is drawn a quarter turn round (`js/core.js`), so the game is always landscape. Layout rules in `style.css` therefore use `@container` and `cqw`/`cqh` rather than `@media` and `vw`/`vh`. Added to the home screen it opens full screen.
