# declaude.win

Single-page static community manifesto for `#DeClaude` and `MITNC-1.0` (`LicenseRef-MITNC-1.0`), deployed to Cloudflare Pages from `main`.

## Structure

- `public/index.html` — Manifesto with a 16-language selector and a shared boost score.
- `public/styles.css` — Responsive editorial zine stylesheet with transparent satirical cartoon backdrop (`public/assets/bg-cartoon.webp`).
- `public/app.js` — Language and background controls, clipboard kit, and a rolling score synchronized with `/api/join`.
- `functions/api/join.js` — `count` records accepted taps (60s cooldown per browser), not unique people. `score` starts at 8,382 and adds one per 3.5 seconds plus subsequent taps. D1 stores the launch time and starting tap count once; automatic points do not write votes.
- `public/robots.txt` — Blocks Anthropic crawlers (`ClaudeBot`, `Claude-Web`, `Claude-User`, `Claude-SearchBot`, `anthropic-ai`).
- `public/assets/og-image.jpg` — 1200×630 OpenGraph / X share card.

## License

Licensed under [MITNC-1.0](LICENSE) (`LicenseRef-MITNC-1.0`).
