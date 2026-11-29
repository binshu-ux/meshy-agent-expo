# Meshy Agent × PRINT/LAB Expo 2027

Event landing page for Meshy Agent at a (fictional) 3D-printing / maker expo — part 2B of the Meshy creative visual designer test.

**Concept — "Hold your idea."** The same object is shown in three states at once: a sentence, a mesh still being generated, and a physical print. The hero uses the v8 key visual (Meshy 7.5 model → Blender → Nano Banana Pro); the live demo below turns that idea into an interaction.

## What's on the page

- **Hero** — full-bleed key visual, the Meshy Agent prompt bar and event details. Official Meshy.ai logo.
- **Prompt → print demo (three.js).** Pick a prompt, Meshy Agent replies, three printability checks tick off (wall thickness, supports, export format), then the model prints layer by layer: printed part in blue PLA with layer lines, the rest as a wireframe ghost, with a moving nozzle and cut ring. Drag the slider to scrub any layer; drag the model to rotate.
- **How it works** — Describe → Refine in conversation → Make it printable.
- **At the booth** — live Agent stations, free mini prints, printability check, hall map.
- **Visit** — event details and a demo slot-reservation form (front-end only; nothing is sent).

Three languages (EN / 中文 / 日本語) with CJK-specific typography; the choice is remembered. Responsive from 1920 down to 390 px (tablet gets its own stacked hero); respects `prefers-reduced-motion`.

## Notes

- Demo objects are procedurally generated (revolved surfaces) so the page stays light; the hero image is the Meshy-generated dragon.
- Layer lines are drawn at a stylised density (with derivative-based fading to avoid moiré); the UI shows the real layer count (82 mm @ 0.2 mm = 410 layers).
- All event details are fictional.

## Run locally

```bash
npm install
npm run build
python3 -m http.server 8765   # open http://localhost:8765
```

## AI tools used

Built with Claude (Cowork) as a coding partner: page structure, three.js scene and CSS were written with AI assistance and reviewed/adjusted through multi-width screenshot checks. Concept, visual direction and design decisions follow the key visual created in Figma.
