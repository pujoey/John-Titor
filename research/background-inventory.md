# Background & Image Inventory — John Titor (2015 repo)

> Compiled 2026-12-12 by visual inspection of every file in `John-Titor/images/`,
> cross-checked by grepping `index.html`, `js/`, `css/`, `README.md` for each filename.
> Local research only — nothing pushed. Supports GAME_DEVELOPMENT_PLAN.md 待办 8（背景图扩充）.

## Counts

| Category | Total | Referenced in code | Unused |
|---|---|---|---|
| `images/background/` | 25 | 4 | **21** |
| `images/technology/` (tech icons) | 22 | 7 | 15 |
| `images/icons/` (facility icons) | 4 | 4 | 0 |
| `images/` root images | 8 | 4 | 4 |
| **All image files** | **59** | **19** | **40** |

(Plus 1 non-image: `images/afac2.wav`, 1.3 MB audio, also unreferenced.)

Referenced backgrounds (the only 4 the game has ever used, all via `js/data.js`):
`bg03a4.jpg` (computer/home), `lab3.jpg` (lab), `cern.jpg` (CERN), `timemachine.jpg` (time machine).
All 21 unused backgrounds are 1024×576 JPEGs, ~350–530 KB each, in a consistent
hand-painted anime style. They form **three room sets**, each shot like a visual-novel
background pack: wide shots at several times of day + matching close-up crops.

---

## Set bg01 — Apartment living room (3 files)

One small Japanese-style apartment: living area with CRT TV, piggy bank and plush
toys on shelves, clutter on the wooden floor, kitchenette and steel entry door at right.

| File | Size | Description |
|---|---|---|
| bg01a.jpg | 499 KB | Same room, bright daylight through big windows; fresh, hopeful mood. |
| bg01e.jpg | 530 KB | Same room at golden-hour evening, warm lamplight; cozy, reflective mood. |
| bg01n.jpg | 510 KB | Same room at night, dark windows, dim interior; lonely, late-night mood. |

## Set bg02 — Living/work room with whiteboard (12 files)

A cluttered otaku-scientist living room: green sofa with panda plush, coffee table,
fridge, stacks of cardboard boxes and electronics, a satellite dish, and — key detail —
a **whiteboard covered in equations/diagrams** next to a "Newpon" planet calendar.
The `1`/`2` suffix = right side either open storage shutter (`1` in a/e… see notes) or
closed curtains; the difference is minor. `s` files are **close-up crops of the
whiteboard + calendar + sofa top**, i.e. a built-in "zoom on the research" shot.

| File | Size | Description |
|---|---|---|
| bg02a1.jpg | 499 KB | Wide, daytime; storage shutter open at right revealing shelves/equipment. |
| bg02a2.jpg | 498 KB | Wide, daytime; curtains closed at right. Near-duplicate of a1. |
| bg02as1.jpg | 373 KB | Close-up crop (day): whiteboard equations + Newpon calendar, fridge edge. |
| bg02as2.jpg | 361 KB | Close-up crop (day), slightly different framing. Near-duplicate of as1. |
| bg02e1.jpg | 511 KB | Wide, evening warm light; curtains closed. |
| bg02e2.jpg | 506 KB | Wide, evening; storage shutter open. Near-duplicate of e1. |
| bg02es1.jpg | 377 KB | Close-up crop (evening) of whiteboard/calendar. |
| bg02es2.jpg | 365 KB | Close-up crop (evening), alternate framing. Near-duplicate of es1. |
| bg02n1.jpg | 497 KB | Wide, night (bluish, lamp-lit); storage shutter open. |
| bg02n2.jpg | 504 KB | Wide, night; curtains closed. Near-duplicate of n1. |
| bg02ns1.jpg | 368 KB | Close-up crop (night) of whiteboard/calendar. |
| bg02ns2.jpg | 356 KB | Close-up crop (night), alternate framing. Near-duplicate of ns1. |

## Set bg03 — Workshop / proto-lab (6 unused + the used bg03a4)

A messy electronics workshop: workbench with a CRT computer, shelves of junk
electronics and appliances, a vacuum cleaner, tools, and a huge black spherical
object on the right shelf. This is the room the game already uses — `bg03a4.jpg`
is its "home" background. The unused variants are **a story sequence about the
device under the desk** (a microwave-sized unit with dials and a glass door —
the time machine in progress):

| File | Size | Description |
|---|---|---|
| bg03a1.jpg | 511 KB | Workshop wide shot, **no device yet** — plain CRT workstation, tidy-ish. "Before" state. |
| bg03a2.jpg | 497 KB | Same room, the device now sits **on the desk** next to the CRT — it just arrived / is being examined. |
| bg03a4.jpg | 492 KB | *(USED as home background)* Device installed under the desk, door open. |
| bg03a4d1.jpg | 393 KB | **Close-up** of the under-desk device, door OPEN, dark empty cavity, dials reading "1000". Tense, ominous. |
| bg03a5.jpg | 492 KB | Same wide room, device installed under desk with **glass door closed**. "Completed/ready" state. |
| bg03a5d1.jpg | 394 KB | **Close-up** of the device, door CLOSED, glass reflecting. Calm, sealed, ready. |
| bg03a3.jpg | 496 KB | The same workshop **wrecked**: desk overturned, the device and electronics smashed on the floor. Aftermath of an accident — or a confrontation. |

## Used facility backgrounds (for reference)

| File | Dims | Used as |
|---|---|---|
| bg03a4.jpg | 1024×576 | computer / home |
| lab3.jpg | 4000×2400, 2.6 MB | lab |
| cern.jpg | 1600×823 | CERN |
| timemachine.jpg | 1920×1080 | time machine (+ ending) |

Note the resolution mismatch: the bg01/02/03 sets are 1024×576 while lab3 is
4000×2400 — fine on canvas, but file weights differ 5×.

## Other unused images (not backgrounds)

| File | Dims | What it is | Verdict |
|---|---|---|---|
| minitimemachine.gif | 389×272 | B&W technical cutaway diagram: "MAJOR SYSTEMS DESCRIPTION — ARMY MODEL GE / C204" — the real John Titor C204 time-machine diagram from the original posts. | **Usable & valuable**: lore/prop image for the Time Travel line (John shares the schematics) or Hoax line (evidence exhibit). |
| tech tree.jpg | 3120×2496 | Sid Meier's **Alpha Centauri** tech-tree poster (Firaxis/EA) — the game's design reference (its tech names/quotes come from AC). | **Do not ship** — third-party copyrighted poster; keep as design reference only. |
| icons.png | 1639×1131 | Sprite sheet the individual icons were cut from. | Source material only; not needed at runtime. |
| titlelogo copy.png | 150×166 | Near-duplicate of the used titlelogo.png (slightly different bytes). | Duplicate — delete candidate. |
| technology/fac002.png + tech000, 001, 005–011, 013–017 | 215×215 ×15 | Unused Alpha-Centauri-style tech icons (only tech002/003/004/012 + proj004/009/024 are referenced). | **Usable**: ready-made icons for the Phase 1 apex techs and any new techs — no new art needed for ~15 more techs. |
| afac2.wav (audio) | 1.3 MB | Unreferenced audio file sitting in images/. | Out of scope here; flagged for the BGM/sound pass （待办 9). |

Nothing is broken or corrupt — every file opens. The only true duplicates are
`titlelogo copy.png` and the `1`/`2` (and `s1`/`s2`) near-duplicate pairs in bg02,
where one of each pair would suffice.

---

## Proposed scene mapping

### Top picks (highest value first)

1. **bg03 sequence = the home-base story arc (free storytelling, zero new art).**
   The starting facility currently jumps straight to bg03a4. Instead:
   `bg03a1` (bare workstation, game start / laptop-tier home rig) →
   `bg03a2` (device arrives on the desk — when John's parts list lands after tech1) →
   `bg03a4` (installed, door open — mid construction) →
   `bg03a5` (door closed — machine complete, just before buying the time machine).
   The `d1` close-ups punctuate beats: **bg03a4d1** (open, empty cavity) for the
   "singularity chamber is empty — we need the parts" moment; **bg03a5d1** (sealed)
   for the moment the machine is armed. This also fits Joey's home-upgrade line
   (laptop → workstation → self-hosted rig): bg03a1 reads as the humble first tier.
2. **bg03a3 (wrecked workshop) = the Hoax-line confrontation / accident beat.**
   The one dramatic "something went wrong" image in the set. Perfect backdrop for
   the face-to-face unmasking scene (a scuffle, the device destroyed) — or for a
   failed-experiment beat on the Time Travel line. It is the natural visual
   counterpart to the calm bg03a5d1.
3. **bg02 set = Amelia's room / the research den, with a built-in day cycle.**
   The whiteboard-and-boxes room reads as the sibling research space, distinct
   from the bg03 workshop. Use wide shots as the second home location
   (Amelia scenes, afterHoaxTech explainer), and the `s` close-ups whenever a
   character "looks at the board" — theory discussions, the open-vs-closed-model
   debate, Hoax evidence review. a/e/n variants give a free time-of-day signal
   tied to game progress or real session time.
4. **bg01 set = quiet-life bookends.**
   The tidy apartment (no lab gear at all) is the "normal life" location:
   bg01a for the pre-John opening or the Hoax ending's return-to-ordinary-life
   (per the decided Hoax beats: life returns to a calm, stable everyday —
   bg01e's warm evening is the single best frame for Amelia's closing
   "lesson" line), bg01n for late-night forum-browsing scenes (reading Titor's
   posts at 2 a.m. — pairs with the real-post screenshot assets planned for the
   Hoax line), bg01e for reflective evening conversations.
5. **minitimemachine.gif (C204 diagram) = John's "proof" prop.**
   Show it when John shares his schematics on the Time Travel line; reuse it on
   the Hoax line as the exhibit Amelia picks apart. One asset, both routes.
6. **Unused tech icons (15) = Phase 1 tech-tree art.**
   Enough AC-style icons on hand for both apex techs plus spares — the tech
   tree does not need new icon art.

### Secondary / optional

- **Data-center / AI-factory tiers**: no unused image actually depicts a data
  center — lab3/cern/timemachine (already used) remain the top-tier visuals.
  The bg02 storage-shutter variants (a1/e2/n1) hint at a "garage full of gear"
  mid-tier (home server closet) if a cheap intermediate step is wanted.
- **bg02 1-vs-2 variants**: pick one per time of day (6 files), keep the others
  as spares; using both adds download weight for an almost invisible difference.
- **Time-of-day system**: bg01 and bg02 together provide matched a/e/n sets —
  enough to run a simple day/evening/night rotation for both home locations
  without any new art.

### Not usable / cleanup candidates

- `tech tree.jpg` — reference only, never ship (EA/Firaxis poster).
- `titlelogo copy.png` — duplicate, delete candidate.
- `icons.png` — source sprite sheet; archive, don't load.
- No corrupt or broken files found.
