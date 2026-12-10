# Explainer Factory Rules

## What this project is
Short vertical gaming-story videos (untold gaming stories). A 2D stick-man host (layered PNG parts) stands inside a depth-styled background. Word-by-word animated captions and small overlay cards sit on top.

## Output
- 1080x1920, 30fps, 30-60 seconds. Hook in the first 2 seconds.
- Keep the right edge and bottom clear of platform buttons (safe zone).

## Hard rules
- ALL animation must be driven by useCurrentFrame() with interpolate() or spring(). Never use useFrame, setTimeout, CSS animations or real-time clocks.
- Use <ThreeCanvas> from @remotion/three for any 3D.
- Do not install packages without asking me first.
- Do not create files outside the agreed folder structure.
- Never overwrite files in assets/. Ask first.
- Free tools and CC0 assets only. Log every asset in assets/SOURCES.md.

## Folder purposes
- assets/character/: transparent PNG parts of the host (head, eyes, mouth, torso, arms, legs, golden bat)
- assets/backgrounds/: background images per story
- src/character/: the host rig and expressions
- src/scenes/: backgrounds and worlds
- src/camera/: push-in, parallax, whip-pan presets
- src/captions/: word-by-word captions
- src/overlays/: stat badges, info cards, title chips
- projects/YYYY-MM-DD_slug/: one folder per video (brief.md, script.json, audio/, output/)
- scripts/: voice and transcription scripts

## Character
- Original stick-man host: big head, goggles on hair, teal hoodie, thin stick limbs, golden bat prop.
- Expressions are swappable sprites: neutral, smug, shocked, laughing.

## Captions
- Word-by-word, bold white with dark outline, key word in yellow, centered lower third.

## Working style
- Make a short plan before big changes.
- Render a 5-second preview before any full render.
- Run the type check after every change and fix errors before saying you are done.
- Make small changes. One feature per task.
