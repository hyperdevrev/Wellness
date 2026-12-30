# MSIL Wellness (pilot app)

Android and iPhone app for the Employee Wellness health report pilot. It reads lab results from the pilot hospital's Patient Lab Information API and shows each value against its reference range.

## What it does

- Sign in with staff ID and a one-time code (any 6 digits in this pilot build).
- Home: latest checkup, results out of range, what changed since last year, consultation status, next checkup due, health drives.
- Reports: this year's laboratory reports, each value against its range. Download as PDF.
- History: every checkup on record and a trend for each result. In sample mode the 2024 and 2025 checkups are made-up demo data.
- Consult: book, reschedule or cancel a consultation with an MSIL medical centre doctor (in person or video), with consent to share the report. Doctors and slots are samples.
- API: runs Token → PatientlabInfo → PatientLabInfoDetails, shows each request and response, and checks the data. Radiology (for example MRI) is left out: the pilot covers laboratory reports.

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
| Doctors, slots, history grouping | `src/data/care.ts` |
| Demo earlier checkups | `src/api/history.ts` |
| Screens | `src/app/` |
| Colours and fonts | `src/ui/theme.ts` |

## Checks

`npm run typecheck` and `npm run lint`
