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

Use `/deskboi/` for the marketing URL. It prefers a manual language choice saved in this browser, then the browser’s primary language. Simplified Chinese opens `/deskboi/zh-hans/` and other languages use English. Share `/deskboi/?lang=en` to request English explicitly.

Setup, support and privacy pages always honor their URL. The apps link to the matching language, even when the browser prefers another one. Publish both language versions before shipping app links. Keep the two sets of instructions in sync. They share one Mac release and TestFlight invitation.

After `npm run build`, run `python3 -B scripts/test_deskboi_pages.py` with the same release variables to check navigation, anchors and downloads. Run `node --test scripts/test_deskboi_language.mjs` to check language selection and switching.

### Optional website analytics

[Consent and events](src/analytics.js) use the existing Google Analytics property. One choice applies to the portfolio and both Deskboi languages. Until a visitor opts in, the site never loads the Google tag. Use **Analytics settings** to change the choice. Global Privacy Control and Do Not Track take priority. If browser storage is blocked, a new page starts with analytics off.

For campaign links, use `/deskboi/?src=reddit` or the same label in `utm_source`. Supported labels are `reddit`, `x`, `linkedin`, `hn` and `portfolio`. A landing page records one source category when available. Internal Deskboi navigation does not count as a referral. Use only the named Deskboi click events for button counts. Adding GA4's automatic outbound clicks and file downloads would double-count some clicks.

Run `node --test scripts/test_analytics.mjs` to test consent, withdrawal and event payloads offline. Check the live data stream's enhanced measurement settings before release, especially URL collection, search queries and outbound links.
