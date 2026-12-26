# Changes

Each version is one commit. Open that commit on GitHub to see or download it as it was.

## v35 - 26 December 2026
Words you can read on a phone, and one nasty bug.
- Fixed: on phones, the words in story scenes were one thin column, one word on each line. That mistake came in with v33.
- Fixed: the whole world could turn black if a character aimed a gun before taking a first step.
- Phones: spoken lines, hints, the ammo count, the Skip button and the other buttons no longer cover each other, upright or sideways.
- Phones: the colour buttons in shops are round again, and the Close map button fits on one line.
- New test: `words.mjs` checks all of this at three screen sizes.

## v34 - 26 December 2026
The stutter after pressing Play is gone.
- The sound system now starts, silent, behind the loading bar. It used to stop the picture for almost half a second when you pressed Play.
- Sound files are prepared one at a time, in small slices between pictures. Before, all 40 were done at once.
- The lights on the ground are drawn once while loading, so the first one you see no longer causes a pause.
- New test: `stutter.mjs` lists every pause after Play.

## v33 - 26 December 2026
A polish round: quicker to start, smoother, and easier to read.
- The game is ready much sooner. On the test computer a first visit went from about 55 seconds to about 9.
- A loading bar and a picture of the coast from the first second, in place of an empty blue screen.
- Fewer short freezes while you play, such as when police first appear.
- The yellow, blue, orange and green lights on the ground are a soft glow. They used to look like solid paint.
- Phones: spoken lines no longer hide behind the buttons, and the radio button no longer covers messages.
- Computers: three short lines of key help in place of eleven. All keys are still in the menu, under Controls.
- The start screen shows more of the city, and the "Download this map" button is gone.
- The browser tab has an icon.

## v32 - 25 December 2026
The rainy opening is gone.
- A new game no longer starts with the night police chase and the storm video. Press Play and you get the title, then the sunny morning with the three friends.
- The morning starts with the name of the suburb, not "Nine days earlier".

## v31 - 24 December 2026
Act two is now spoken, with Australian voices.
- 83 new recorded lines for Kai, Jess, Marco, Crane and Danny. The first three sound the same as before.
- Dominic Crane has a new Australian voice in the whole game.

## v30 - 24 December 2026
Act two, "Undertow": chapters 6 to 8 are rewritten and carry on from the end of act one.
- Chapter 6, Deep Water: chase a courier who never speaks and never takes off his helmet. His boat smokes and slows down as it is damaged.
- Chapter 7, Low Tide: you can now sneak onto the yacht. Stay low, wait until the guard looks away and take the case. If you are seen, the fight starts. Unseen, there are fewer guards.
- Chapter 8, High Ground: free Kai from the roof, then follow the black boat from the air until it runs for the beach.
- 10 new film scenes. Act two has words on the screen, no voices yet.
- Pay is lower, in line with act one: $5,000, $6,000 and $7,000.
- Fixed: a parked helicopter that was shot to pieces could not be entered and did not explode, so chapter 8 could get stuck.
- Fixed: gang guards no longer have the same face as Dominic Crane.

## v29 - 24 December 2026
The opening and all of act one are now spoken.
- 78 new recorded lines for Kai, Jess, Marco, Vince and Rico, in the same voices as before.
- Dominic Crane has a voice of his own.
- Marco can be heard in the short video of the opening.
- The secret meeting in chapter 4 lasts five seconds longer, so that everybody can finish speaking.
- The voices of the opening load while the start screen is showing.

## v28 - 24 December 2026
Act one, "Small Money": chapters 1 to 5 now tell the story that the opening begins.
- The surf club's rent is due in nine days, and every chapter counts down. Each one has its own time of day, from morning to dusk.
- Chapter 1: the bag is not what it seems.
- Chapter 2: after the race Rico jumps in, and talks while you lose the police.
- Chapter 3: walk into one of Vince's shops, take the ledger from behind the counter, and get away from the black car that waits outside.
- Chapter 4: sneak up on a secret meeting. Stay low, keep out of the guards' sight and listen. Then run.
- Chapter 5: Vince rides with you to the beach, and act one ends with a question.
- New scenes in all five chapters. The new lines have no recorded voices yet, only words on the screen.
- The story pays less now, so side jobs, guns and cars matter more.
- Dominic Crane and Rico look different. Passers-by no longer walk through the scenes.
- Fixed: starting a chapter from the menu during the opening caused an error.

## v27 - 24 December 2026
A new opening: press Play and you are already in a police chase.
- A new game starts at night in a storm. Jess is at the wheel, Kai is beside her and the police are right behind. The car drives itself until you touch the controls, and nobody can lose here.
- Then a short video of Marco on the beach, the title "Glitter Strip: King Tide", and "Nine days earlier": a sunny morning, the three friends, and breakfast at a café table, where Marco hears that the surf club's rent is gone.
- Everything can be skipped. A saved game goes on where you left it, without the opening. "New game" plays it again.
- Police cars now throw red and blue light on the road, in the whole game.
- Chapter 1 starts faster, because the three friends have already been introduced.
- Fewer keys on the screen when you start. The menu still lists all of them.

## v26 - 24 December 2026
Every shop is open: walk in, look around, buy things and use them.
- Every shop in Surfers Paradise, Broadbeach and Burleigh Heads now has a door you can walk through. There is no loading screen and the camera follows you in.
- Shops that were only a counter in the wall (cafes, bars, burgers, kebabs, sushi, bakeries and more) now have a proper front with a doorway, a table and space to stand.
- Go to the counter and press G, or tap the button on a phone. Each of the 34 kinds of shop sells its own things, and they all do something. Food and drinks give health, and you see yourself eat. Coffee makes you faster for a while. Beer makes you wobble.
- New clothes, caps and sunglasses in the colour you pick, for all three characters. The laundromat gives you your own clothes back.
- Sleep in a hotel, train at the gym, get a haircut or a tattoo, have your car repaired or painted at a garage, play the claw machine, trade opals, buy a police scanner, or buy a flat that earns rent.
- Changing your look makes the police lose you, as long as they are not watching. You can also hide in a shop, but officers will follow you through the door.
- You can sit down at free tables, or hold up the shop if you want trouble.
- What you buy is part of the saved game. A new game starts with $100.
- Walls on sharp corners with no space for a room behind them now have a closed roller shutter instead of a shop front.

## v25 - 24 December 2026
Real shops of the Gold Coast, with a twist.
- About a thousand real cafes, bars, restaurants and shops now have a twin at the same spot in Surfers Paradise, Broadbeach and Burleigh Heads: the same kind of shop, with a joke for a name.
- Every shop has its own sign, with its own colours, letters and logo. Some are painted, some are timber, some light up or glow at night. About half also have a small sign hanging over the footpath.
- Eighteen new kinds of shop, each with its own room, staff and customers: barber, tattoo studio, bottle shop, burger bar, kebab shop, sushi bar, bakery, real estate office, grocer, phone shop, arcade bar, gym, laundromat, clinic, restaurant, hotel lobby, garage and florist.
- More to see in the old shops: lit OPEN signs, menus, pictures, door mats, sauce bottles, tip jars, hanging sale cards.
- Things outside the doors: menu boards, pot plants, clothes racks, surfboards, fruit crates, flower buckets, ice boxes, tyres and barber poles. Cars knock them over.

## v24 - 24 December 2026
Three new story chapters against the Undertow gang. They follow chapter 5.
- Chapter 6, Deep Water: Kai chases a courier's black speedboat along the beach. Ram it or shoot at it, then bring the bag ashore.
- Chapter 7, Low Tide: Marco takes a boat to the gang's yacht, takes out the guards, finds the case in the cabin and gets away from the police boats.
- Chapter 8, High Ground: Jess lands a helicopter on a guarded roof, frees Kai, and loses the police helicopter between the towers.
- Ten new or longer film scenes, and a new enemy: Dominic Crane. The new lines are words on the screen, without recorded voices.
- The gang has its own black speedboats.
- If a part goes wrong you retry only that part. You always start a fight in chapters 7 and 8 with a pistol and bullets.
- You can get out of a boat in shallow water and wade ashore.
- On a phone held sideways, the radio button no longer covers the speed.

## v23 - 24 December 2026
Inside the yacht, up on the roofs, and finer detail.
- The yacht has a cabin you can walk into: lounge, bar, dining table, bookshelf, and the wheel at the front with the sea behind the windows. It is lit at night. The cash case lies on the low table, and two guards wait inside.
- Land the helicopter on a flat roof and get out. A stair house takes you down to the street. You stop at the edge, but a jump takes you over it, and a long fall knocks you out. Police on the street cannot arrest you up there. The yacht's upper deck works the same way.
- You can no longer fly through the machine rooms on top of the towers.
- Cars have clear door lines, handles, a chrome line under the windows, wheel arches, bumpers, exhausts, fog lamps, wipers and readable number plates.
- The helicopter has rivets, grilles, steps and wipers. The yacht has rails, cleats, a life ring, seats upstairs and a name: Low Tide.

## v22 - 24 December 2026
Police in the air and at sea.
- From three stars a police helicopter comes. It circles above you with a searchlight that really lights up the street at night, and tells the others where you are. From four stars, or when you fly yourself, it shoots.
- Lose it by keeping a building or a roof between you and it. Or shoot it down: about twenty rifle bullets. Another one comes later.
- From two stars police boats chase you on the water. They ram, shoot from three stars, and arrest you when you stop.
- Fixed: after eight officers were down, no new ones came while you looked at them.

## v21 - 24 December 2026
Better gunfights.
- Bullets stop at cars, walls, crates and trunks, for everybody. Press C (Cover on a phone) to crouch behind the nearest thing. Aim to come up and shoot, let go to drop down again.
- Police and gangsters take cover too. They come up to shoot, duck when you hit them, and some walk around you when you stay hidden.
- First aid kits: lifeguard towers, the gang's corner, or $250 at the gun dealer. Carry three, press Z or tap the green cross.
- Body armour, $900 at the gun dealer. The blue bar under your health shows what is left.
- Health comes back by itself only up to 60 percent, then slowly.
- Kits and armour are saved.
- Fixed: damaged cars looked striped all over, windows too. Now they have scrapes and dents in the paint.

## v20 - 24 December 2026
Helicopter, speedboats, a yacht, and a gang.
- A helicopter waits on a round landing pad near the start. Space up, Shift down, W A S D to fly. It hovers by itself and lands on open ground, sand, roofs, water and the yacht. It breaks if you hit towers. Phones get Up and Down buttons.
- A speedboat lies on the beach and a second one is tied to a small jetty on the river. They bounce over the waves, lean in turns, and leave foam and spray.
- A 45 metre yacht lies off the beach. You can walk its decks, land on it, and drive it once the guards are gone.
- The Undertow, an invented gang: six on a street corner and five on the yacht. They warn you first, then shoot, chase on foot, and two follow in a car. Beat them for their cash case. They come back after about five minutes.
- New dots on the map, and rows in the menu under Missions that set a route. The police cannot arrest you in the air or out at sea.

## v19 - 24 December 2026
Police on foot, guns, and dealers.
- Police officers get out of their cars, run to you and arrest you: hands up, then handcuffs. They also pull you out of a car. Drive off and they get back in.
- Five guns with invented names for Kai, Jess and Marco. Tab or the mouse wheel switches, right click aims, left click shoots, R reloads. Phones have a gun button and a Fire button.
- Shooting brings the police, and people run or duck. Officers shoot back when you shoot or from four stars. Cars can be shot until they burn and blow up. No blood.
- A gun dealer sells guns and bullets. A car dealer sells cars and motorbikes in six colours, and buys the ones you drive there. Both are on the map and in the menu under Missions.
- Guns, bullets and bought vehicles are saved.

## v18 - 24 December 2026
Living shops, and a day that goes by.
- Shop windows open into real rooms with counters, shelves, stock, lamps, stools and tables, instead of a flat picture. 16 kinds of shop, about 1,900 in Surfers Paradise.
- People work there, dressed for the job: chefs, baristas, chemists in white coats, bartenders, waiters with trays and shop assistants tidying shelves. Guests eat and drink at the counters and tables.
- People from the street walk in, order, and leave with a cup or a bag.
- Time of day and weather change by themselves. Sun, sky, shadows, windows and street lamps change smoothly, and showers build up and dry off. The L and K keys are gone.
- Fixed: ragged white patches on some house doors at night.

## v17 - 24 December 2026
A shorter start screen: press Play and find the story yourself.
- The start screen has only Play (or Continue and New game) and the choice of suburb. The chapter names, the timed bike ride and the light and rain buttons are gone from it.
- The story always waits at the first chapter you have not finished. Look for the yellow light.
- The pause menu shows only the chapters you have reached, so later names stay a surprise. Finished chapters can still be played again.
- Light, rain and the timed bike ride are gone from the pause menu too. The ride is hidden for now, not deleted.

## v16 - 24 December 2026
Your game is saved, and there is a pause menu.
- The game saves by itself on your own device: who you play, where all three friends stand, cash, chapters, suburb, light, rain, radio and picture quality. A small "Saving" sign shows when it does.
- The start screen shows Continue and New game. New game asks first. Best times and settings stay.
- You always come back standing somewhere safe. A mission you left can be started again.
- New pause menu: the Menu button, P or Esc. The game stops and goes quiet. It has a map, missions, stats, settings, controls and a Game page.
- The Game page can save, load the last save, restart the mission, start a new game or go back to the start screen, all without reloading the page.
- Any open chapter, side job, surf session or the timed ride can be started from the Missions page.
- Settings for game sound, music, radio, light, rain, camera distance and picture quality are kept for next time.
- Surfing: "Back to the start screen" on the pause panel and "Back to the beach" on the result.
- Fixed: the timed ride had no way out, the big map had no close button, a light you had chosen was forgotten, and buttons and words sat on top of each other on phones.

## v15 - 24 December 2026
Barrel Run fixes: smoother surfing, fewer glitches.
- The Rider camera went black when you stood up. It now shows the wave from paddling to the barrel.
- The camera follows one smooth path in and out of the barrel instead of jumping. The Photographer and Drone cameras no longer lose the surfer inside the wave.
- The surfer no longer jumps at the top of the wave, spins at the end of a ride, or flashes far away for a moment.
- The surfer ducks and leans under the roof, so the head very rarely touches the water.
- After a fall the surfer comes back up and sits on the board, beside the score.
- Every wave size now starts at the same easy moment. Small waves no longer break on you before you can stand.
- Foam looks like foam: no grey, purple or brown patches. The lip has a natural ragged edge and the board's trail is softer.
- The tip to let go of S only shows while you hold S.

## v14 - 24 December 2026
Barrel Run: go surfing from any beach.
- Surfboards stand in the sand and show as blue dots on the map. Press G there to paddle out.
- One big breaking wave you can ride inside, with see-through water, a curling lip, foam and spray. Four sizes, both directions, morning, sunrise or night.
- Stand up, pump, stall, carve, jump and grab. Tricks and time in the barrel score points from five judges.
- Free surf, a 5 minute heat against two rivals for up to $2,000, and practice in steps.
- Four cameras and a replay of every wave. Works with keys or thumbs.
- Kai, Jess and Marco wear a wetsuit in the water.

## v13 - 24 December 2026
New characters, fewer glitches, and a street that reacts.
- Kai, Jess, Marco, Vince and everyone on the street are new, detailed people with real faces, hair, clothes and hands. They blink, their mouths move when they talk, and they grip the handlebars.
- Footpaths rebuilt: they stop at crossing roads, have proper kerbs, and people, bins and seats stand on the ground. Cars tip over kerbs on springs.
- Fixed: posts standing on roads, people sitting inside buildings, and traffic driving into other cars at junctions.
- The camera no longer goes through walls, posts, people or cars.
- Tyre smoke, skid marks, dust on sand and grass, spray in the rain, sparks and glass in a crash, and engine smoke. Cars get scratched and bent.
- People nearby run from a hard crash. Gulls circle over the beach. The camera feels the weight of the car.
- Full-face motorbike helmets, sharper shadows, and less smear behind moving cars.

## v12 - 24 December 2026
Night, rain and real city sound.
- Night: moon and stars, lit windows, glowing shops, pools of light under every street lamp, and headlights that light the road. Press L, or pick Night on the start screen.
- Rain: falling drops, grey skies, puddles, wet streets that mirror lamps, shops and cars, and now and then thunder. Roads are a little more slippery. Press K, or pick Rain on the start screen.
- Real sounds for the sea, traffic, birds, night insects, crowds, rain, engines, tyres, crashes, doors, horn and siren. Cars are heard going past on the left or right, and footsteps differ on sand and paving.

## v11 - 24 December 2026
Film scenes, voices and a car radio.
- Every chapter opens and ends with a scene made inside the game: black bars, moving cameras, titles, and the characters talking. Shorter scenes play at key moments. Space, Enter, a tap on Skip leaves a scene.
- A longer opening introduces Kai, Jess, Marco and Vince before chapter 1.
- All spoken lines in the story and side jobs have voices.
- Car radio with three invented stations (Coast FM, Block 95, Rip Rock), six new songs and a host. R or the button changes the station. It gets quieter when somebody talks.

## v10 - 24 December 2026
A story, side jobs, and new faces and bodies.
- Kai, Jess and Marco have new faces, hair, hands and clothes, with painted skin and cloth in much finer detail.
- Story mode: five chapters, each opening the next. The old mission is chapter 1. New ones are a race, timed deliveries, following a car unseen, and a final chase.
- Five side jobs at blue lights: Taxi ride, Parcel run, Street race, Borrowed car and Beach run.
- Progress, cash and best times are saved in the browser. J or "Stop mission" leaves a mission.
- Fixed: sound commands piled up while playing, which slowly used more memory and could crash the browser in long sessions.
- The start screen fits on phones.

## v9 - 23 December 2026
Stronger characters, and nobody walks through anybody.
- Kai, Jess and Marco have their own sculpted bodies: broader shoulders, bigger arms and chest, slimmer waist, muscle shading and cleaner faces. Kai is now a shirtless surfer in board shorts, Jess wears a coral top.
- People, the three characters and cars all take up room. Walk into someone and they step back, run into them and they fall.
- Slow cars nudge people aside, fast ones knock them down. Cars can hit you and the other two characters, and you are thrown.

## v8 - 23 December 2026
Clearer streets, things that break, and surfers.
- About two thirds fewer parked cars, less than half the people (and no more tight crowds), and far fewer trees, spaced well apart.
- Cars knock over cafe tables, chairs and umbrellas, bins, seats, signs, lamp posts, tram poles, beach umbrellas and flags. They tumble or topple and stay where they land. Lamp posts, tram poles and seats are too heavy for a motorbike.
- People surf at all three beaches: they paddle out, sit and wait, then ride a wave in.

## v7 - 23 December 2026
The game is now an open-world street game called Glitter Strip.
- You see your character from behind. Walk, run, jump, shove, and get into any car or onto any motorbike.
- Three characters to switch between at any time: Kai, Jess and Marco. The camera flies across the city from one to the next.
- One main mission in three parts, one for each character, in all three suburbs. Retry from the part you failed.
- New vehicles: coupe, SUV, hatch, ute, sedan, police car and motorbike, with shiny paint, glass and working lights. They replace the old photo cars.
- Police with one to five stars. Hide to lose them, stand still and you are arrested.
- Money, landmarks worth $250 each, a map route, engine, siren and crash sounds.
- Phones: a thumb stick, look by dragging, and buttons for the rest.
- The first-person bike ride is still there as "Timed bike ride".

## v6 - 23 December 2026
- Timed ride in every suburb: about 1.5 km through 8 arches, with arrows on the road, medals, best times kept in the browser and a share button.
- Two kinds of light: Morning and Sunrise (start screen, or press L).
- Smoother riding: the bike glides round cars and posts instead of stopping dead, drifts back in line with the street, and the view opens up at speed. Sprinting uses energy.
- Cars sweep through bends instead of snapping round them (34 jumps down to 0 in the real map check), and nobody parks on sharp bends.
- People turn back when a footpath runs onto a road.
- Phones: the bike pedals by itself, drag to steer, buttons for Stop, Turn and Sprint, smaller shadows and fewer people.

## v5 - 23 December 2026
First version tested on a real graphics card (Intel Arc, 1908 x 1002 picture) and on the real streets.
- Steady 60 frames a second in all three suburbs. On Surfers Paradise Boulevard, v4 dropped to 52 with 98 of 622 frames late. Now none are late.
- Shadows of buildings and trees are only redrawn when you have moved a few metres. Cars, people and the tram have their own shadow layer.
- Picture detail now follows the graphics card's own timing, so it adjusts before frames are late.
- People, bins and lamp posts cast proper shadows. Before, anything person-sized lost its shadow.
- The real maps of Surfers Paradise, Broadbeach and Burleigh Heads are stored with the game (`play/maps/`), so the online version always has the real streets.
- The bike can no longer stay wedged between parked cars.

## v4 - 23 December 2026
Smoother movement and a cleaner picture.
- Edges, leaves, railings and wires no longer flicker. In a slow-roll test, flicker dropped by about 70%.
- Trees and street items fade in and out with distance. They no longer pop.
- Shadows reach 430 m (was about 95 m), have soft edges and no longer crawl while riding.
- Everything is loaded onto the graphics card before the ride starts, to avoid hitches.
- Picture detail adjusts by itself to keep movement fluid on slower computers.
- Steadier frame timing, gentler handlebar shake, a mini map that turns smoothly, and no more streaks on white cars.

## Hosting setup - 23 December 2026
- Ready for Cloudflare: added `wrangler.jsonc`, a page-not-found page and a test for the hosted version. The game itself is unchanged.

## v3.1 - 23 December 2026 (commit 017dd5d)
- Fixed "Could not start" in the chat preview.

## v3 - 23 December 2026 (commit 16233f8)
- People are 3D bodies that walk and jog with their own legs. They also chat, sit, sunbathe and carry surfboards.
- Seven building styles based on what Surfers Paradise looks like, plus Q1, Soul, Circle on Cavill and Novotel.
- Eight new shops.
- Timber bins, council wheelie bins, benches, planters, cafe tables, street signs, parking bays, date palms and street trees.

## v2 - 23 December 2026 (commit 03ec122)
- Fixed cars clipping and jumping, people standing on roads and the bike passing through things.
- Redrew the big map.
