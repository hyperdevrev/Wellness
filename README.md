# MSIL Wellness (pilot app)

Android and iPhone app for the Employee Wellness health report pilot. It reads lab results from the pilot hospital's Patient Lab Information API and shows each value against its reference range.

## What it does

- Sign in with staff ID and a one-time code (any 6 digits in this pilot build).
- Home: latest report, how many results are out of range, a "needs attention" list, reports still awaiting results.
- Report: out-of-range and all results, each with a range bar; sections from the hospital's heading rows.
- Result: value, range, critical limits, the hospital's own flags, and the row exactly as received.
- Download: opens the hospital PDF when the API gives one (PDFURL), otherwise makes a PDF from the values.
- Hospital API: runs Token → PatientlabInfo → PatientLabInfoDetails, shows each request and response, and checks the data.

## Sample and live data

- **Sample data** replays the responses printed in the hospital's API document, through the same code used for live data.
- **Live API**: enter the API address, test username and password, registration number and dates. The password is not saved.

For production, the app must call an MSIL server, which holds the hospital credentials. Do not put real credentials in the app.

## Build the Android app

1. Upload everything in this folder to a GitHub repository (the `.github` folder may need to be created by hand: `.github/workflows/android-apk.yml`).
2. Actions → Android APK → Run workflow.
3. Download `wellness-apk` from the finished run.

Or run on a phone with Expo Go: `npm install`, then `npx expo start`.

## Where things are

| To change | Open |
| --- | --- |
| API calls and the run log | `src/api/client.ts` |
| Mapping hospital fields to the app | `src/api/normalize.ts` |
| Sample responses from the API document | `src/api/sample.ts` |
| PDF layout | `src/api/pdf.ts` |
| Screens | `src/app/` |
| Colours and fonts | `src/ui/theme.ts` |

## Checks

`npm run typecheck` and `npm run lint`
