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

## Deskboi downloads

Keep the app outside the Git history. The Pages build selects the most recently published stable GitHub release tagged `deskboi-mac-BUILD` with a positive integer build number. It checks that the signed `appcast.xml` references the matching `Deskboi-BUILD.zip` asset and copies the feed unchanged to `/deskboi/appcast.xml`. The ZIP stays on GitHub Releases. Without a release, the setup page explains private testing.

After publishing or withdrawing a release, run **Deploy to GitHub Pages** from **main**. A mismatched release stops deployment. Check the download and feed before announcing an update. To test release selection locally, run `python3 -B scripts/test_deskboi.py`.
