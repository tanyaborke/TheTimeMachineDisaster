# The Time Machine Disaster — Game Design & Mechanics

## 1. Project overview

**The Time Machine Disaster** is a children's educational English vocabulary adventure built as one web game with three connected mini-games.

Story:
- The Witch and her Smart Assistant have a problem.
- The Time Machine is broken.
- Three Time Crystals have been scattered across different eras.
- The player must travel to three worlds, complete one challenge in each world, collect all three crystals, and repair the Time Machine.

Crystal progression:
1. **Dinosaur Age → GREEN Time Crystal**
2. **Medieval Castle → BLUE Time Crystal**
3. **Future City → RED Time Crystal**

Final state: **GREEN + BLUE + RED** are active in the Time Machine.

The game is intended for young English learners. Interfaces should be simple, visual, readable, and forgiving.

---

## 2. Technical requirements

Use:
- HTML
- CSS
- vanilla JavaScript

Recommended project files:
- `index.html`
- `styles.css`
- `script.js`

All images, music, and sound effects already exist inside `assets/`.

**Important for Codex:** inspect the actual `assets` directory before referencing files. Do not invent, rename, or replace asset filenames.

---

## 3. Global game flow

### Screen 1 — Start Screen

The player sees the finished title artwork.

Interactive controls:
- `START GAME`
- `SOUND`

No Settings button.

When the player clicks `START GAME`:
1. play button click SFX if sound is enabled;
2. start background music if needed;
3. transition to the Story Screen.

### Screen 2 — Story Screen

Background: existing laboratory artwork.

Show a magical story panel with this text:

**OH NO!**

The Time Machine is broken!

Three Time Crystals are lost in different eras.

Help the Witch and Smart Assistant find them.

Travel to three worlds, complete the challenges and collect all 3 Time Crystals.

Then we can fix the Time Machine!

Button: `NEXT`

No video is needed. No character voice synchronization is required.

Clicking `NEXT` opens the portal laboratory.

### Screen 3 — Laboratory / Portal Selection

The player sees three world portals.

Initial state:
- Dinosaur Age: **UNLOCKED**
- Medieval Castle: **LOCKED**
- Future City: **LOCKED**

Portals unlock strictly in order:

`Dinosaur Age → Medieval Castle → Future City`

Locked portals must not be enterable.

When a locked portal is clicked:
- play the existing locked-door SFX.

When an unlocked portal is clicked:
- play the existing portal-open SFX;
- open that mini-game.

---

## 4. Global game state

Recommended central state:

```js
const gameState = {
  dinosaurCompleted: false,
  castleCompleted: false,
  futureCompleted: false,

  greenCrystal: false,
  blueCrystal: false,
  redCrystal: false
};
```

Optional global values:

```js
let soundEnabled = true;
let score = 0;
```

Portal access:

```js
const dinosaurUnlocked = true;
const castleUnlocked = gameState.dinosaurCompleted;
const futureUnlocked = gameState.castleCompleted;
```

---

## 5. Global audio system

Existing audio includes music and SFX.

Known SFX names created for the project include:
- `sfx_button_click.wav`
- `sfx_correct.wav`
- `sfx_wrong.wav`
- `sfx_door_open.wav`
- `sfx_door_locked.wav`
- `sfx_crystal_collect.wav`
- `sfx_crystal_fly.wav`
- `sfx_crystal_insert.wav`
- `sfx_level_complete.wav`
- `sfx_machine_start.wav`
- `sfx_machine_shaking.wav`
- `sfx_magic_explosion.wav`
- `sfx_portal_open.wav`
- `sfx_typing.wav`

Codex must still inspect the real folder and use exact paths.

Recommended reusable functions:

```js
playSfx(name);
startMusic();
stopMusic();
toggleSound();
```

Rules:
- background music loops;
- music begins after a user interaction because browser autoplay may be blocked;
- recommended music volume: about 20–25%;
- SOUND controls music and all SFX;
- do not create separate incompatible audio systems for each mini-game.

---

# 6. Mini-game 1 — Dinosaur Age: Crystal Catch

## Educational skill
Vocabulary recognition and category classification.

## Core idea
The Witch is in Dinosaur Age.

Magical word crystals fall from the top of the screen. Each crystal contains one English vocabulary word.

At the beginning of a round, the game randomly selects one target vocabulary category:
- Food
- Animals
- Colours
- Numbers
- Toys
- House
- Actions

The player must catch only words belonging to the target category.

Example target: `COLLECT FOOD`

Example falling words:
- `pizza` → correct
- `rabbit` → wrong
- `milk` → correct
- `purple` → wrong
- `burger` → correct

## Player controls
The Witch moves horizontally along the bottom of the screen.

Support:
- left/right arrow keys;
- optionally `A` / `D`;
- optional touch controls later.

## Round setup
At round start:
1. randomly select one of the 7 categories;
2. reset round progress;
3. set lives to 3;
4. set correct catches to 0;
5. begin spawning falling word crystals.

## Falling crystals
Each falling object:
- uses the existing generic word-crystal visual;
- receives a vocabulary word as HTML text;
- falls from a random horizontal position;
- has a controlled fall speed;
- is removed if it leaves the screen.

Do not create a separate image for every word.

Use `time_machine_vocabulary.json` as the word source.

The stream should mix:
- target-category words;
- distractor words from other categories.

## Correct catch
If the Witch catches a word from the target category:
- `+10` score;
- increment correct progress by 1;
- play correct SFX;
- show short magical glow / particle feedback;
- remove the crystal.

## Wrong catch
If the Witch catches a word from another category:
- lose 1 life;
- play wrong SFX;
- show short negative feedback;
- remove the crystal.

## Win condition
Goal: **10 correct catches**.

Progress: `0 / 10 → 10 / 10`

When the player reaches 10:
1. stop spawning crystals;
2. play level-complete SFX;
3. show the large **GREEN Time Crystal** reward;
4. play crystal collect effect;
5. set:

```js
gameState.dinosaurCompleted = true;
gameState.greenCrystal = true;
```

6. return to the laboratory.

## Lose condition
Default: 3 lives.

If all lives are lost:
- show a simple `TRY AGAIN` panel;
- reset only the Dinosaur mini-game;
- do not erase global adventure progress.

## UI
Recommended HUD:
- current target/category;
- score;
- lives;
- progress `x / 10`;
- HOME;
- SOUND;
- HOW TO PLAY / `?`.

---

# 7. Laboratory after Dinosaur Age

State:
- GREEN crystal: active/glowing;
- Dinosaur Age: completed;
- Medieval Castle: unlocked;
- Future City: locked.

The player can now enter Medieval Castle.

---

# 8. Mini-game 2 — Medieval Castle: Five Magic Doors

## Educational skill
Spelling familiar English words from pictures.

## Core idea
The player must open **5 magic doors**.

One challenge appears at a time.

Each challenge shows:
1. a vocabulary picture;
2. empty answer slots;
3. a virtual A–Z keyboard;
4. `CHECK`;
5. `CLEAR`.

The player identifies the picture and types the English word.

The approved Castle picture bank contains **35 images**:
- 5 Food
- 5 Animals
- 5 Colours
- 5 Numbers
- 5 Toys
- 5 House
- 5 Actions

These are listed in `time_machine_vocabulary.json` under `castle_image_subset`.

## Castle image conventions
Recommended path pattern:

`assets/images/castle/vocabulary/{category}/{word}.png`

Use lowercase English filenames and underscores for spaces.

## How a Castle run begins
1. create a pool from the 35 approved Castle words;
2. randomly select **5 unique challenges**;
3. shuffle them;
4. start at `Door 1 / 5`.

A new run can therefore give different pictures.

## Door sequence
Only one door is active at a time:
- Door 1 / 5
- Door 2 / 5
- Door 3 / 5
- Door 4 / 5
- Door 5 / 5

Recommended visuals:
- closed-door image before answer;
- open-door image after correct answer.

## Answer input
Player may:
- click letters on the virtual A–Z keyboard;
- optionally type using the physical keyboard.

Display blank slots based on answer length.

## CHECK
Compare a normalized player answer with the correct word.

Recommended normalization:
- lowercase;
- trim spaces;
- optionally ignore hyphens.

## Correct answer
If correct:
- `+10` score;
- play correct SFX;
- play door-open SFX;
- animate/open the door;
- show brief success feedback;
- advance to the next door.

## Wrong answer
If incorrect:
- lose 1 life;
- play wrong SFX;
- keep the same challenge active;
- keep the door closed.

### Hint system
After the first wrong attempt on a challenge:
- reveal the first letter OR pre-fill the first answer slot.

Do not reveal the whole word.

## Lives
Recommended: **3 lives**.

If lives reach 0:
- show `TRY AGAIN`;
- restart the Castle run with 5 challenges;
- preserve global adventure progress already earned before Castle.

## Win condition
After 5 correct doors:
1. play level-complete sound;
2. display the **BLUE Time Crystal** reward;
3. play crystal collect effect;
4. set:

```js
gameState.castleCompleted = true;
gameState.blueCrystal = true;
```

5. return to laboratory.

## Castle UI
Recommended:
- `Door 1 / 5`;
- image prompt;
- answer slots;
- virtual A–Z keyboard;
- CHECK;
- CLEAR;
- score;
- lives;
- HOME;
- SOUND;
- HOW TO PLAY / `?`.

---

# 9. Laboratory after Castle

State:
- GREEN crystal: active;
- BLUE crystal: active;
- RED crystal: inactive;
- Dinosaur Age: completed;
- Castle: completed;
- Future City: unlocked.

The player can now enter Future City.

---

# 10. Mini-game 3 — Future City: Repair Smart Assistant

## Educational skill
Fast word reading and semantic sorting by vocabulary category.

## Story idea
In Future City, the Smart Assistant's memory is damaged.

The repair panel has **7 memory modules**:
- Food
- Animals
- Colours
- Numbers
- Toys
- House
- Actions

The player restores the Assistant's memory by placing words into the correct modules.

## Initial state
All 7 modules begin inactive / OFF.

Progress display:

`Modules repaired: 0 / 7`

## Word deck
For one playthrough:
- randomly select **2 words from each of the 7 categories**;
- total = **14 word cards**;
- shuffle all 14.

Use the full vocabulary JSON as the source.

Each word appears on a futuristic data card / word card.

Do not create image art for every word.

## Interaction
Primary interaction: **drag and drop**.

Player drags a word card into one of the 7 category modules.

Optional accessibility fallback:
- click a card;
- then click a category.

## Correct placement
If the word belongs to the selected module:
- `+10` score;
- play correct SFX;
- animate the card being absorbed into the module;
- remove the word from the active deck;
- increment correct words for that category.

## Wrong placement
If the word does not belong to the selected module:
- lose 1 life;
- play wrong SFX;
- show brief negative feedback;
- return the card to its original position.

## Module activation
Each category has exactly 2 selected words in one run.

When both words for a category are placed correctly:
- switch the module from EMPTY/OFF image to ACTIVE/ON image;
- play a soft activation effect;
- increment `modulesRepaired`.

Example:

```text
Food: 2/2 → module ON
Animals: 1/2 → still OFF
```

## Lives
Recommended: **3 lives**.

If all lives are lost:
- show `TRY AGAIN`;
- restart the Future City mini-game;
- preserve already earned global Time Crystals.

## Win condition
When `Modules repaired = 7 / 7`:
1. Smart Assistant is restored;
2. play level-complete sound;
3. show the large **RED Time Crystal**;
4. play crystal collect sound;
5. set:

```js
gameState.futureCompleted = true;
gameState.redCrystal = true;
```

6. return to the final laboratory.

## Future City UI
Recommended:
- 7 category modules;
- active word/data cards;
- score;
- lives;
- `Modules repaired: x / 7`;
- HOME;
- SOUND;
- HOW TO PLAY / `?`.

---

# 11. Final Laboratory

After Future City:
- GREEN crystal is glowing;
- BLUE crystal is glowing;
- RED crystal is glowing.

The Time Machine is repaired.

Show:

**TIME MACHINE REPAIRED!**

**YOU DID IT!**

Optional effects:
- brighter machine glow;
- magical particles;
- short machine-start effect;
- existing final/level-complete sound.

Button: `PLAY AGAIN`

PLAY AGAIN fully resets progress and returns to Start Screen.

---

# 12. HOME behavior

For the simple first version:
- HOME returns to the main/start screen.

Important:
- do not erase progress just because HOME was clicked;
- `PLAY AGAIN` is the explicit full reset action.

---

# 13. HOW TO PLAY panels

### Dinosaur Age
Catch only the words from the correct group. Move the Witch left and right. Collect 10 correct crystals!

### Castle
Look at the picture. Type the English word. Open all 5 magic doors!

### Future City
Drag each word to the correct memory module. Repair all 7 modules!

Keep instructions short because the game is for children.

---

# 14. Recommended development order

1. Build Start Screen.
2. Build Story Screen.
3. Build portal laboratory and central `gameState`.
4. Test full progression using temporary `COMPLETE LEVEL` buttons.
5. Implement Dinosaur Age.
6. Replace Dinosaur placeholder.
7. Implement Castle.
8. Replace Castle placeholder.
9. Implement Future City.
10. Replace Future placeholder.
11. Polish final laboratory.
12. Test audio, progress, retry, HOME, and reset behavior.

---

# 15. Important implementation rules for Codex

1. Inspect the real assets directory first.
2. Do not invent asset filenames.
3. Do not rename existing images or audio.
4. Use vocabulary from `time_machine_vocabulary.json`.
5. Keep all three mini-games connected to one central `gameState`.
6. Keep global sound handling centralized.
7. Portals must unlock strictly in order.
8. Reward crystals are:
   - Dinosaur = GREEN
   - Castle = BLUE
   - Future City = RED
9. Castle uses exactly the approved 35-image subset.
10. Future City uses 14 words per run: 2 random words from each of 7 categories.
11. Dinosaur goal is 10 correct catches.
12. Castle goal is 5 correct doors.
13. Future City goal is all 7 memory modules repaired.
14. Prefer reliable simple transitions over complicated cinematic sequences.
15. Main layout is horizontal 16:9 desktop-first.
