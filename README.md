# declaude.win

Single-page static community manifesto for `#DeClaude` and `MITNC-1.0` (`LicenseRef-MITNC-1.0`), deployed to Cloudflare Pages from `main`.

## Structure

- `public/index.html` — Manifesto with a 16-language selector and a shared boost score.
- `public/styles.css` — Responsive editorial zine stylesheet with transparent satirical cartoon backdrop (`public/assets/bg-cartoon.webp`).
- `public/app.js` — Language and background controls, clipboard kit, and a rolling score synchronized with `/api/join`.
- `functions/api/join.js` — `count` records accepted taps (60s cooldown per browser), not unique people. `score` starts at 8,382 and combines automatic points with subsequent taps. Automatic points do not write votes.
- `public/boost-clock.js` — Server and browser share a seeded clock. Each automatic point draws a new 3, 10, 20 or 60 second delay with equal probability. D1 preserves existing points at cutover and periodically checkpoints the clock; taps and page loads never reroll it.
- `public/robots.txt` — Blocks Anthropic crawlers (`ClaudeBot`, `Claude-Web`, `Claude-User`, `Claude-SearchBot`, `anthropic-ai`).
- `public/assets/og-image.jpg` — 1200×630 OpenGraph / X share card.

## License

Licensed under [MITNC-1.0](LICENSE) (`LicenseRef-MITNC-1.0`).
