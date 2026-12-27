# Repath Khan

Personal site for repath.life built with React, TypeScript and Vite.

Run `npm ci` and `npm run dev` for local development. Run `npm run build` and `npm run preview` to check the production build.

- The entry point is `src/entry.tsx`. Edit work and contact details in `src/Portfolio.tsx`, the /about biography in `src/About.tsx`, skills in `src/Skills.tsx`, GitHub feeds and feature links in `src/Activity.tsx` and the responsive scene in `src/portfolio.css`.
- Vite serves `scenery/` as its public directory. The old app and public media are retained outside the active frontend. The legacy serverless endpoints remain in `api/`.
- Regenerate the pixel art from the repository root with `python3 scripts/quay.py` using Python with Pillow installed. This is optional. The PNG files are included.
- Run `npm run film` from the root with FFmpeg on PATH to render `scenery/quay/story.mp4` and the About stills. The film uses Canvas, the generated pixel layers, original procedural sound effects and `scenery/quay/film.vtt`. Keep the playback duration in `src/Watch.tsx` and captions in sync when changing the timeline. Run `npm run check:film` with FFprobe installed to verify timing and tracks.
- Contributions come from github-contributions-api.jogruber.de. Public pushes come from the GitHub events API. The browser requests both on load and every five minutes while visible. No credentials are needed.
- The social image is a 1200 × 630 capture of the homepage.

The production build includes the film, but the browser requests playback only when the visitor opens it.
