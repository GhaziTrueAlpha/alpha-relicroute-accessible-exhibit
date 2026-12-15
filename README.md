# RelicRoute Accessible 3D Exhibit

Museum visitors who are blind, low-vision, or unable to use a pointer are often locked out of web-based 3D exhibits that rely on hover and tiny targets. RelicRoute is an A-Frame exhibit of early sky-measuring instruments that combines real navigation buttons, keyboard shortcuts, spoken narration, voice commands, captions, and adjustable contrast and motion preferences.

**Stack:** AR/VR - A-Frame  
**Edition:** Public  
**Maintainer:** Alpha Insiders

## Features
- Three artifact stops with raycastable glowing hotspot rings plus equivalent real HTML navigation buttons and arrow-key movement
- Web Speech narration with adjustable speed, synced transcript and extra-details panel, and a screen-reader live region
- Voice command recognition for next, previous, go to stop N, repeat, details, and stop, with graceful fallback when unsupported
- Persisted high-contrast and reduced-motion modes, reduced-motion camera jumps, and a 2D fallback when A-Frame or speech is unavailable

## Quick start
```bash
Serve the folder over HTTP (for example npx serve . or python -m http.server 8080) and open index.html in a desktop browser or headset. Use Left/Right arrows or the stop buttons, Space to narrate, D for details, V for voice commands, H for high contrast, and R for reduced motion. Run node tests/check_exhibit.js to validate exhibit data, command parsing, preference sanitizing, and markup contracts offline.
```

## Project layout
- `CHANGELOG.md`
- `LICENSE`
- `README.md`
- `VERSION`
- `data/stops.js`
- `docs/DEVLOG.md`
- `index.html`
- `js/exhibit-core.js`
- `js/exhibit.js`
- `tests/check_exhibit.js`

## Versioning
This repository follows a versioned commit timeline: each commit in the history records a concrete milestone, starting from 0.1.0 up to v1.0.0. See `CHANGELOG.md` for the full release timeline.

## License
MIT © 2026 Alpha Insiders
