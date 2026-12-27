# chencaijie.com

Personal portfolio built with [Astro](https://astro.build/) and [Tailwind CSS](https://tailwindcss.com/).

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview   # preview the build locally
```

## Deployment

Pushes to `main` trigger the GitHub Actions workflow in `.github/workflows/deploy.yml`, which builds and deploys to GitHub Pages automatically.

## Deskboi

Mac downloads and the Sparkle update feed are generated from GitHub Releases.

Set `DESKBOI_TESTFLIGHT_URL` to show **Join on TestFlight** or clear it to show **Beta enrollment closed**. Redeploy Pages after changing it.

The English and Simplified Chinese pages live at `/deskboi/` and `/deskboi/zh-hans/`. Keep their setup, privacy and support instructions in sync. Retain the English button names in Chinese instructions while the apps use English. Both languages share one Mac release and TestFlight invitation. Run `python3 -B scripts/test_deskboi_pages.py` after `npm run build` with the same release variables to check navigation, anchors and download links.
