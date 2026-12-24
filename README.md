# declaude.win

Static community site for `#DeClaude` and `MITNC-1.0` (`LicenseRef-MITNC-1.0`), deployed to Cloudflare Pages from `main`.

## Structure

- `public/index.html` — Manifesto with a 16-language selector and a shared boost score.
- `public/styles.css` — Responsive editorial zine stylesheet with transparent satirical cartoon backdrop (`public/assets/bg-cartoon.webp`).
- `public/app.js` — Language and background controls, clipboard kit, and a rolling score synchronized with `/api/join`.
- `functions/api/join.js` — `count` records accepted taps (60s cooldown per browser), not unique people. `score` starts at 8,382 and combines automatic points with subsequent taps. Automatic points do not write votes.
- `public/boost-clock.js` — Server and browser share a seeded clock. Each automatic point draws a new 3, 10, 20 or 60 second delay with equal probability. D1 preserves existing points at cutover and periodically checkpoints the clock; taps and page loads never reroll it.
- `public/robots.txt` — Blocks Anthropic crawlers (`ClaudeBot`, `Claude-Web`, `Claude-User`, `Claude-SearchBot`, `anthropic-ai`).
- `public/assets/og-image.jpg` — 1200×630 OpenGraph / X share card.
- `public/kit/` — Local chat and project conversion, repository drafts and the share card.
- `public/claude-md-to-agents-md/` — Local editor for shared instructions, using the same converter as the kit.
- `public/guides/` — Guides with static answers, sources and small interactive examples. The original diagrams in `assets/guides/` render to 1200×630 PNGs in `public/assets/guides/`.
- `public/assets/declauded/` — [Delip Rao’s badge](https://github.com/delip/declauded/tree/184bbfe90693b0725a58181abe561eae32d91b44) with its original MITNC-1.0 notice.

## Editing and testing

Cloudflare Pages serves `public/` directly. Use Node 22 or later for local checks. There are no package dependencies. Update the visible date and the primary JSON-LD entry for substantive changes. Edit questions in the visible `<details data-faq>` elements. The metadata script reads those elements, the canonical page data and visible dates to refresh the checked-in FAQ markup, breadcrumbs, sitemap and static page list in `llms.txt`.

```sh
node scripts/metadata.mjs
node scripts/metadata.mjs --check
node --test tests/*.test.mjs
```

For local static previews, run `python3 -m http.server --directory public --bind 127.0.0.1 8080`. The shared score requires the Pages function and its database. Use synthetic exports for conversion tests. No real chat archives belong in this repository.

## License

Licensed under [MITNC-1.0](LICENSE) (`LicenseRef-MITNC-1.0`).
