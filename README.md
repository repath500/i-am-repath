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

## Search and sharing

`npm run build` generates static HTML for the homepage, About, the film and the DáilDex case study before running `npm run check:seo`. The client hydrates the same React components. Vercel serves extensionless URLs and a custom 404. Keep the catch-all SPA rewrite disabled.

Edit page titles and summaries in `src/pages.ts`. Adding a page also requires rendering it in `src/Portfolio.tsx` and linking to it. The build creates canonical URLs, sharing metadata, JSON-LD, the XML sitemap, robots.txt and llms.txt. The film transcript comes from the WebVTT file. Update `src/chapters.ts` when cue positions change.

After publishing, check /sitemap.xml and inspect each canonical URL in Google Search Console and Bing Webmaster Tools. Track searches for Repath Khan, Ray Khan Leemer Group, DáilDex founder and Waterford software engineer separately from referrals. Record the date, exact prompt, engine, source URLs and whether the personal site was cited when testing AI answers.

## Hiring, investment and media

The public site also includes /hire and /investors (see src/Opportunities.tsx) and /media. Add published videos to src/videos.json with a unique, stable poster filename in scenery/posters. Bookmarks use that filename. Keep source URLs public and test playback on the original hosts.

## Inbox

Vercel forwards /api/inbox to the repath-inbox Cloudflare Worker. It uses the EU D1 database configured in inbox/cloudflare.config.ts. The static /inbox shell is excluded from indexing. Local Vite preview does not forward account requests. Run `npm run test:inbox` with Node 22.13+ for an isolated SQLite integration test.

On a Mac signed in to the correct Cloudflare account with the cf CLI, run `npm run owner` from the repository root. Choose a password within ten minutes in the browser that opens. Sign in as ray@critique.sh at /inbox to see and reply to all threads. Repeat the command to reset owner access. Never share the setup URL. Submitting a new owner password revokes previous sessions.

Visitors use email and password with a one-time recovery code. Email addresses are self-reported. Verify identities independently before sharing sensitive information. Check the site for replies. There are no email notifications. Conversations have server-side access controls and are not end-to-end encrypted. Deleting a visitor account removes its threads, messages, bookmarks and sessions.

Worker deployment is separate from the site. From inbox/ run `npm ci`, review any schema changes against schema.sql and apply them to D1, then run `npx cf deploy --dry-run` and `npx cf deploy`. Keep the trusted origins and Vercel rewrite in sync.
