# Meshy Agent × 3D Printing & Maker Expo 2027 · Booth B07

**Live:** https://binshu-ux.github.io/meshy-agent-expo/

Event landing page for Meshy Agent (creative visual designer test, part 2B). It continues key visual **B v11.3 — "Prompt in. Dragon out."**: one articulated dragon that turns from mesh → clay → silk-PLA print along its body, i.e. Meshy Agent running the whole line from one sentence.

## Interaction
- **Generate to play.** The prompt types itself in; press *Generate* and a 15 s Cycles-rendered sequence plays — the dragon grows as a mesh, a glowing band sweeps it to clay, then to silk PLA. The prompt bar, status line, 00–05 pipeline track and the five Agent tags are DOM driven by the same timeline function as the video (`setT(t)`), so they stay sharp and in sync. Skip / Replay.
- **Agent tags.** Hover lifts a tag, glows it in its stage colour, animates the leader line and reveals the Agent's own decision (e.g. "AGENT › rotated 18° to drop supports").
- **Six-step cards.** Each card shows the step's result as its cover; on hover it plays the cause-and-effect: card 00 types the prompt and builds the Agent's task plan, cards 01–05 play short Blender animations (mesh growing, clay check sweep, filament mapping, layer-by-layer slicing, print finish) with a live HUD (time, tris, checks, layer count, progress). On touch devices they play once when scrolled into view.
- **At booth B07.** Three on-site experiences, Hall 6 floor plan with route, add-to-calendar (.ics), directions, demo print-slot reservation.
- EN / 中文 / 日本語 with CJK typography (tracking, leading, full-width punctuation); responsive from 390 px phones to 2K / 4K / ultrawide desktops (proportional scaling); `prefers-reduced-motion` respected; videos pause when scrolled away.

## Pipeline
Lovart (Nano Banana Pro) reference → Meshy 7.5 model → Blender 5.2 Cycles animation (1920×1080, 24 fps) + per-card clips (960×600) → UI layer as HTML rendered frame-by-frame with Playwright → ffmpeg composite. The same HTML is the web page.

## Files
- `index.html` — the page (fonts and logo inlined)
- `bg.mp4 / bg.webm / poster.jpg` — hero sequence
- `step_00–05.jpg`, `step_01–05.mp4` — card covers and hover clips
- `source/src.html` + `source/build.py` → `index.html`

Event details are fictional — design test.
