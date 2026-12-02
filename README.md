# Meshy Agent × 3D Printing & Maker Expo 2027 · Booth B07

**Live:** https://binshu-ux.github.io/meshy-agent-expo/

Event landing page for Meshy Agent (creative visual designer test, part 2B). It continues key visual **B v11.3 — "Prompt in. Dragon out."**: one articulated dragon that turns from mesh → clay → silk-PLA print along its body, i.e. Meshy Agent running the whole line from one sentence.

## Interaction
- **Event first.** Before anything plays, the hero says what this is: "Meshy Agent is coming to 3D Printing & Maker Expo 2027", dates, city and the reason to come. Date / venue / booth and a *Reserve a free print* button sit in the first screen. On phones the invitation and the reserve button come before the stage.
- **Generate to play.** The prompt types itself in; click *Generate* (or the whole prompt bar, or press Enter) and a 15 s Cycles-rendered sequence plays — the dragon grows as a mesh, a glowing band sweeps it to clay, then to silk PLA. The prompt bar, status line, 00–05 pipeline track and the five Agent tags are DOM driven by the same timeline function as the video (`setT(t)`). When it settles, the track and status fade so the dragon has room. Skip / Replay.
- **Agent tags.** Collapsed to number + name; hover expands a tag, glows it in its stage colour, animates the leader line and reveals the Agent's own decision (e.g. "AGENT › rotated 18° to drop supports").
- **Page order.** Hero → at the booth → reserve → the six steps → closing CTA.
- **Six-step cards.** Each card has its own icon (one "selection-box" icon system, drawn for this page) and a small read-out of the Agent's decision: intent tokens, 22-joint spine, wall-thickness gauge, filament spools, orientation dial, print-farm grid. The cover plays the cause-and-effect on hover: card 00 types the prompt and builds the task plan, cards 01–05 play short Blender animations with a live HUD. On phones the six cards are a horizontal swipe with a progress bar.
- **Background.** A fixed layer reacts to scroll: faint print-layer lines drift, the light moves from blue to orange down the page (mesh → print), and a thin "layer" line passes in the margins.
- **At booth B07.** Three on-site experiences, Hall 6 floor plan with route, add-to-calendar (.ics), directions, demo print-slot reservation.
- EN / 中文 / 日本語 with CJK typography; responsive from 390 px phones to 2K / 4K / ultrawide desktops; `prefers-reduced-motion` respected; videos pause when scrolled away; phones load a lighter hero video.

## Pipeline
Lovart (Nano Banana Pro) reference → Meshy 7.5 model → Blender 5.2 Cycles animation (1920×1080, 24 fps) + per-card clips (960×600) → UI layer as HTML rendered frame-by-frame with Playwright → ffmpeg composite. The same HTML is the web page.

## Files
- `index.html` — the page (fonts and logo inlined)
- `bg.mp4 / bg.webm / poster.jpg` — hero sequence; `bg_m.mp4` — 960×540 version loaded on screens narrower than 760 px
- `step_00–05.jpg`, `step_01–05.mp4` — card covers and hover clips
- `source/src.html` + `source/build.py` → the v11 `index.html`; `source/patch_v12.py` applies the v12 changes on top of that file (paths inside the script need adjusting to run it elsewhere)

Event details are fictional — design test.
