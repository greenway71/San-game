# Glitter Strip

A 3D open-world browser game on the real streets of the Gold Coast, seen from behind your character.
Three friends to switch between, one main mission, cars and motorbikes to take, and police to lose.
All names, brands and people are invented. All code and art here is our own or free to use.

## Play

Play online (below), or download `play/index.html` and open it in Chrome or Edge.
The first load of the real map can take up to a minute. With no map access, it uses a built-in stand-in map.

| Key | Action |
| --- | --- |
| W A S D | walk or drive |
| Mouse | look around (click the picture first) |
| Shift | run |
| Space | jump, or handbrake |
| F | get in or out of any car or motorbike |
| X or click | shove |
| 1 2 3 | switch to Kai, Jess or Marco |
| M | map (click it to set a route) |
| V / C | camera distance / look back |
| H / L / Q | horn / light / picture quality |

On a phone: left thumb moves, right thumb looks, and the buttons do the rest.

**The characters:** Kai is best on a motorbike, Jess in a car, and Marco is hard to knock down.

**The mission:** walk into the yellow light. Vince Harlow has robbed the surf club, and you play all three friends to get the money back. If a part goes wrong, you retry only that part.

**Timed bike ride:** the earlier first-person ride is still on the start screen (W S A D, Shift, R to turn round, T to start again).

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
| `src/data/` | skeletons and movement |
| `art/` | the raw generated pictures |
| `tools/` | scripts that turn `art/` into `src/assets/` |
| `tests/` | automatic fault checker and screenshot scripts |

Code parts: `1_map` loads streets, `2_materials` surfaces and light, `3_world` city, `3b_vehicles` cars and motorbikes, `4_life` traffic, people and tram, `4a_people` skeletons and walking, `4b_race` timed ride, `4c_street` characters, driving, police and camera, `4d_story` mission, `4e_smash` things vehicles knock over, `4f_surf` surfers and their waves, `4g_bumps` people and cars bumping into each other, `5_main` bike, sound and screen.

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
    python3 tools/people/heroes.py   # sculpts the three characters, can be run on its own
    python3 build.py

## Test

Needs Node and Chrome. Set `CHROME` if Chrome is not at `/usr/bin/google-chrome`.

    cd tests && npm install
    node street.mjs burleigh day    # free roam: run, jump, take a car, get arrested, switch, drive wildly
    node story.mjs broadbeach       # a robot plays the whole mission
    node smash.mjs burleigh day     # drives into one of each breakable thing, watches the surfers
    node bump.mjs broadbeach        # walks, runs and drives into people
    node hero.mjs                   # close pictures of the three characters
    node drive.mjs                  # real speed of the street game (opens a window)
    node thumbs.mjs                 # the street game with taps and drags, tall and wide phone
    node cars.mjs                   # pictures of every vehicle
    node spot.mjs burleigh 64,831   # what is at one place on the map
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
- No guns, and the police stay in their cars.
- Crashed cars slow down and stop working but do not bend.
- Trees, planters, tram stops and lifeguard towers do not break. You cannot surf yourself.
- The mission robot sometimes gets wedged between parked cars and has to reverse out.
- Hands look stiff close up.
- Two cars can very briefly overlap, and people sometimes stand close to the tram.

## Credits

- Map data © OpenStreetMap contributors (ODbL). Keep this credit on screen.
- 3D engine: three.js (MIT).
- Body shape and skeleton: MakeHuman (CC0, licence in `tools/people/source/`).
- Walking and jogging: CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu.
- Pictures: generated with ElevenLabs. People and shop names are invented.
