# Yigon Kim — Engineering Portfolio

Personal engineering portfolio and photography gallery hosted at [yigonk.github.io](https://yigonk.github.io/).

## Local Development

```bash
npm start                     # Run dev server at http://localhost:3000/
npm test -- --watchAll=false  # Run unit tests
npm run build                 # Create production build (sourcemaps disabled)
```

### Previewing Seasonal Themes Locally
The site switches automatically by calendar month (`src/config/seasonTheme.js`):
- **May – September:** Summer (Soft Sand `#F6F2EA` + Aqua Splash `#85CED1`)
- **October – April:** Winter (Crisp Icy Blue `#F7FBFF` + `#688FE5`)

In local dev, append `?theme=summer` or `?theme=winter` to `http://localhost:3000/` to preview either theme without changing your system clock. To pin a theme year-round, change `SEASON_MODE` in `src/config/seasonTheme.js`.

---

## Where to Edit Content

| Section | File | Notes |
| --- | --- | --- |
| **Hero & Bio** | `src/components/Hero.js`, `src/views/About.js` | Hero title/CTA and 2-paragraph About Me copy |
| **Technical Toolkit & Filters** | `src/data/skills.js` | 3-row blueprint toolkit and project domain filter tabs |
| **Projects (11 entries)** | `src/data/projects.js` | Structured 3-part case studies (`Context & Initiative`, `Technical Approach`, `Outcome & Takeaway`) + images in `src/assets/images/projects/` |
| **Experience (4 entries)** | `src/data/experience.js` | Chapter Vignettes (`theme` + 2-paragraph `story`) |
| **Contact** | `src/views/Contact.js` | Runtime-assembled email copy button (`mailto:` fallback) + LinkedIn link |
| **Gallery (`/photo`)** | `src/data/gallery.json`, `public/gallery/` | Synced via `npm run sync:gallery` (strips EXIF & Unix timestamps) |
| **Theme Tokens & Styles** | `src/styles/theme.css`, `sections.css`, `nav.css`, `photo.css` | Winter/Summer CSS variables and section layouts |

---

## Syncing Gallery Photos (macOS)

```bash
npm run sync:gallery -- /path/to/export-or-folder
```

Runs `scripts/sync_instagram.py` (uses macOS `sips` to resize to `<= 1600px`, strips EXIF/GPS metadata, keeps first caption line, and omits Unix timestamps from `src/data/gallery.json`).

---

## Branching & Deployment

- **`Codex-Optimization`**: Working/staging branch for edits and reviews.
- **`main`**: Production source branch.
- **`gh-pages`**: Live built site published via:

```bash
npm run deploy
```

`npm run deploy` automatically runs `npm run build` (`predeploy`, including `public/404.html` SPA redirect for `/photo` and `public/robots.txt`) and pushes `build/` to `origin/gh-pages`.
