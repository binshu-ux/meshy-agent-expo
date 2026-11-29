# Meshy Agent × 3D Printing & Maker Expo 2027 · Booth B07

Event landing page for Meshy Agent (creative visual designer test, part 2B). Continues key visual **B v11.3 — "Prompt in. Dragon out."**: one articulated dragon that is mesh → clay → silk-PLA print along its body.

## Interaction
- **Generate**: the prompt types itself in; press *Generate* and the 15 s Cycles-rendered sequence plays — the dragon grows as a mesh, sweeps to clay, then to silk PLA. The prompt bar, status text, 00–05 pipeline track and the five Agent tags are DOM, driven by the same timeline function as the video (`setT(t)`), so they stay pixel-sharp and in sync. Skip / Replay available.
- **Tag hover**: lifts the tag, glows in its stage colour, animates the leader line and reveals the Agent's own decision ("AGENT › rotated 18° to drop supports").
- Below the fold: six-step explainer, what you can do at B07 (live stations, free mini print every 30 min, 30-second printability check), Hall 6 map with route, add-to-calendar (.ics), directions, demo slot reservation.
- EN / 中文 / 日本語 (remembered), responsive 1920 → 390, `prefers-reduced-motion` respected; the video pauses when scrolled away.

## Pipeline
Lovart (Nano Banana Pro) reference → Meshy 7.5 model → Blender 5.2 Cycles animation (1920×1080, 24 fps) → UI layer as HTML rendered frame-by-frame with Playwright → ffmpeg composite. The same HTML is the web page.

## Build
`source/src.html` + `source/build.py` → `index.html` (fonts and logo inlined). Event details are fictional.
