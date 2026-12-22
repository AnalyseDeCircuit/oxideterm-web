<p align="center">
  <img src="src/assets/icon.png" alt="OxideTerm" width="96" height="96">
</p>

<h1 align="center">OxideTerm Website</h1>

<p align="center">
  <strong>Documentation & landing page for <a href="https://github.com/AnalyseDeCircuit/oxideterm">OxideTerm</a></strong>
  <br>
  <a href="https://oxideterm.app">https://oxideterm.app</a>
</p>

---

## Tech Stack

- **[Astro](https://astro.build/)** 6.1 — static site generator
- **[Starlight](https://starlight.astro.build/)** 0.38 — documentation theme
- **[Tailwind CSS](https://tailwindcss.com/)** 4 — utility-first styling

## Development

```bash
pnpm install
pnpm dev          # Start dev server
pnpm build        # Production build → dist/
pnpm preview      # Preview production build
```

## Website updates

The production build reads the public Registry V2 index and checks each history
file against its advertised size and SHA-256 before selecting the indexed version.
Release metadata comes from GitHub; stable notes come from the English and Chinese
changelogs at the latest published stable tag. Preview notes use their own tag.
A missing manifest, invalid download or incomplete release fails the build.
Deploy `dist/` only after a successful `pnpm build` so the previous site stays live.

Create a Cloudflare Pages deploy hook for the production branch. Configure
`CLOUDFLARE_DEPLOY_HOOK_URL` as a secret in these three locations:

- `oxideterm-web` repository: manual rebuilds and the daily check at 03:17 UTC.
- `oxideterm` repository: after the native release assets pass validation.
- `oxideterm-plugins` → Environments → `website`: after publishing a changed
  index, including via reusable workflows. No cross-repository token is needed.

Deploy the website first so `/site-data.json` exists. The daily check compares
its release and registry revisions with the current upstream data and requests
a rebuild only on changes. A failed site refresh does not invalidate a release.
A read-only `GITHUB_TOKEN` in the Pages build environment is optional for API
rate limits; public raw files never need it.

## Structure

```
src/
├── assets/           # Images & icons
├── components/       # Landing page sections (Hero, Features, Security, …)
├── content/docs/     # Documentation pages (Markdown, EN + ZH)
├── i18n/             # Landing page strings (11 languages)
├── overrides/        # Starlight component overrides
├── pages/            # index.astro (landing page)
└── styles/           # Global CSS + design tokens
```

## i18n

The landing page supports 11 languages. Translations live in `src/i18n/*.json`:

en · zh-hans · zh-hant · ja · ko · fr · de · es · it · pt-br · vi

## License

Content is licensed under [CC BY-NC 4.0](LICENSE).
OxideTerm itself is licensed under [GPL-3.0](https://github.com/AnalyseDeCircuit/oxideterm/blob/main/LICENSE).
