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

### Deskboi launch email

The optional launch offer opens by default on the landing and Mac setup pages, even during the beta. The form posts the email directly to Kit. The form opens a new tab so visitors keep their setup instructions. No Kit script or API key is needed. Downloads, TestFlight and analytics consent are independent of signup.

1. In Kit, create an [inline form](https://help.kit.com/en/articles/2502640-the-kit-form-builder) with only the email field. Keep the [confirmation email](https://help.kit.com/en/articles/2971364-the-all-important-double-opt-in) enabled and automatic confirmation off. Set the success message to ask visitors to check their inbox. Leave subscriber details out of redirect URLs and disable unrelated recommendations.
2. In the HTML embed, find the form action `https://app.kit.com/forms/<number>/subscriptions`. Set the GitHub Actions repository variable `DESKBOI_KIT_FORM_ID` to just that public number. Both languages use it by default. To send localized emails, create a second form with Chinese confirmation and success text and set `DESKBOI_KIT_FORM_ID_ZH_HANS` to its number.
3. Run the Pages workflow. A page without an applicable ID hides the signup. Clear both variables and redeploy to hide it everywhere. The signup stays available when beta enrollment closes.
4. Verify each configured form with an address you control. Check the pending subscriber in Kit, confirm from the inbox and verify membership in the intended form. At launch, send the App Store link and the exclusive discount only to confirmed subscribers of these forms, once per address.

Run `node --test scripts/test_signup.mjs` for local build checks with synthetic IDs. The checks never submit an address.

### Optional website analytics

[Consent and events](src/analytics.js) use the existing Google Analytics property. One choice applies to the portfolio and both Deskboi languages. Until a visitor opts in, the site never loads the Google tag. Use **Analytics settings** to change the choice. Global Privacy Control and Do Not Track take priority. If browser storage is blocked, a new page starts with analytics off.

For campaign links, use `/deskboi/?src=reddit` or the same label in `utm_source`. Supported labels are `reddit`, `x`, `linkedin`, `hn` and `portfolio`. A landing page records one source category when available. Internal Deskboi navigation does not count as a referral. Use only the named Deskboi click events for button counts. Adding GA4's automatic outbound clicks and file downloads would double-count some clicks.

Run `node --test scripts/test_analytics.mjs` to test consent, withdrawal and event payloads offline. Check the live data stream's enhanced measurement settings before release, especially URL collection, search queries and outbound links.
