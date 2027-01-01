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

- **[Next.js](https://nextjs.org/)** 16 (`output: "export"` static export) — React 19 App Router
- **[Fumadocs](https://fumadocs.dev/)** — MDX documentation & static full-text search
- **[Tailwind CSS](https://tailwindcss.com/)** 4 + **[shadcn/ui](https://ui.shadcn.com/)** — styling & UI primitives

## Development

```bash
pnpm install
pnpm dev          # Start Next.js dev server
pnpm build        # Static export build → dist/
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
content/docs/         # Documentation pages (MDX, EN + ZH, Fumadocs)
src/
├── app/              # Next.js App Router pages, docs layouts, static routes
├── components/       # React UI (ui/, site/, landing/, plugins/, changelog/, legal/, docs/)
├── i18n/             # Landing & marketplace strings (11 languages)
├── lib/              # GitHub releases, Registry V2 plugins, Fumadocs source
└── styles/           # Editorial landing stylesheet
```

## i18n

The landing page supports 11 languages. Translations live in `src/i18n/*.json`:

en · zh-hans · zh-hant · ja · ko · fr · de · es · it · pt-br · vi

## License

Content is licensed under [CC BY-NC 4.0](LICENSE).
OxideTerm itself is licensed under [GPL-3.0](https://github.com/AnalyseDeCircuit/oxideterm/blob/main/LICENSE).
