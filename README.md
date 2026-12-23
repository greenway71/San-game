# Ride the Gold Coast

A 3D browser game: ride a bike through Surfers Paradise, seen over the handlebars.
The idea comes from "Ride a bike through New York" (bikenyc.netlify.app). All code and art here is our own or free to use.

## Play

Download `play/index.html` and open it in Chrome or Edge. That one file is the whole game.
The first load of the real map can take up to a minute. With no map access, it uses a built-in stand-in map.

| Key | Action |
| --- | --- |
| W / S | pedal / brake |
| A / D | steer |
| Shift | sprint |
| R | turn around |
| M | map |
| B | bell |
| T | start the timed ride |
| L | change the light |
| Q | picture quality |
| Drag | look around |

## Online

Play it at https://greenway71.github.io/San-game/

GitHub Pages serves the `play/` folder. Every push to `main` publishes it through `.github/workflows/publish.yml`. This needs Settings > Pages > Source set to GitHub Actions, once.

`wrangler.jsonc` is for hosting the same folder on Cloudflare.

## What is where

| Folder | What it holds |
| --- | --- |
| `play/` | the finished game (built, do not edit by hand) and `maps/`, the real streets |
| `src/parts/` | the game code, joined in name order |
| `src/assets/` | finished textures and 3D bodies |
| `src/data/` | car shapes, skeletons and movement |
| `art/` | the raw generated pictures |
| `tools/` | scripts that turn `art/` into `src/assets/` |
| `tests/` | automatic fault checker and screenshot scripts |

Code parts: `1_map` loads streets, `2_materials` surfaces and light, `3_world` city, `4_life` cars, people and tram, `4a_people` skeletons and walking, `5_main` bike, sound and screen.

## Build

After changing anything in `src/`:

    python3 build.py

To refresh the real maps (OpenStreetMap data):

    python3 tools/maps.py

Only needed when changing the art or people:

    pip install numpy scipy opencv-python meshoptimizer
    python3 tools/assets.py
    python3 tools/people/loops.py
    python3 tools/people/people.py
    python3 tools/people/pack.py
    python3 build.py

## Test

Needs Node and Chrome. Set `CHROME` if Chrome is not at `/usr/bin/google-chrome`.

    cd tests && npm install
    node audit.mjs sketch check     # counts faults: cars clipping, people on roads, bike stuck
    node audit.mjs real check       # same, on the real Surfers Paradise
    node audit.mjs live check       # same, on a made-up map in the real map's format
    node sandbox.mjs                # starts under chat-preview limits (no network)
    node served.mjs                 # starts from a web address, as visitors get it
    node phone.mjs                  # starts at phone size
    node quality.mjs                # three quality levels and automatic speed control
    node speed.mjs                  # real speed on this computer's graphics card (opens a window)
    node real.mjs burleigh          # pictures from the real streets
    node race.mjs broadbeach sunrise # a robot rides the whole timed ride
    node touch.mjs                  # phone-sized run with taps and drags
    node motion.mjs                 # measures flicker while riding
                                    # options: page file, name, speed in metres per second

## Known gaps

- Speed is only measured on one computer (Intel Arc graphics). Phones are untested for speed.
- On the real map, moving cars still clip each other now and then.
- `play/index.html` opened as a file cannot read `play/maps/`. It asks the free map services instead, which are often busy.
- Hands look stiff close up.
- Two cars can very briefly overlap, and people sometimes stand close to the tram.

## Credits

- Map data © OpenStreetMap contributors (ODbL). Keep this credit on screen.
- 3D engine: three.js (MIT).
- Body shape and skeleton: MakeHuman (CC0, licence in `tools/people/source/`).
- Walking and jogging: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu.
- Pictures: generated with ElevenLabs. People and shop names are invented.
