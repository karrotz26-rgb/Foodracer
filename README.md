# ¡Al Toque!

A first-person arcade delivery game set in Barranco, Lima. Pick up food, ride your Chaski 110 through traffic, and deliver it while it's hot. The faster you arrive, the more you score.

## Play

Open `index.html` in a browser. There is nothing to install or build.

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

## Modes

- **Shift:** race the clock. Deliveries add time.
- **Free ride:** no clock and no cancelled orders. Explore, or deliver at your own pace. End it from the pause menu. It doesn't change your best shift score.

## Scoring

- Every order has a base price that grows with distance, plus a speed bonus of up to twice the base price. The bonus shrinks every second.
- Arrive with 45% of the order time left and it counts as "al toque". Consecutive ones build a multiplier.
- Crashes damage the food and cut the payment.
- Near misses, jumps, slides and smashed crates pay stunt points and fill the turbo.
- The shift clock gains time on each pickup and delivery. Those bonuses shrink as the shift goes on.

## Files

- `js/core.js`: helpers and the geometry builder
- `js/textures.js`: painted facades, murals and signs
- `js/city.js`: street layout, terrain, buildings, restaurants and customers
- `js/cockpit.js`: motorcycle, gloves, gauge, mirrors, phone map
- `js/people.js`: characters and their walk
- `js/detail.js`: street detail, food carts, birds, paragliders
- `js/life.js`: traffic, pedestrians, breakables
- `js/audio.js`: engine, effects and music, all synthesised
- `js/tilt.js`: tilt steering and motion permission
- `js/game.js`: riding physics, orders, scoring, HUD, input

Handy tuning spots in `js/game.js`: `clock: 75` (starting time), `vmax` (top speed), `G.price` (pay), `tight` (how fast the shift gets harder).

The street names and landmarks are inspired by Barranco, with distances compressed. The restaurants, delivery app and motorcycle are invented. Rendering uses [three.js](https://threejs.org) (MIT, in `vendor/`).
