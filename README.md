# EXONE1 app

A React Native (Expo) app for Android and iPhone. It covers the new joiner journey (Arjun) and the manager journey (Vikram) in one app.

## See it on your phone

1. Install Node.js 22 (22.13 or later) on your computer, and **Expo Go** on your phone.
2. In this folder, run `npm install`, then `npx expo start`.
3. Scan the QR code with Expo Go (Android) or the Camera app (iPhone). The phone and computer must be on the same Wi-Fi. If the office network blocks this, run `npx expo start --tunnel`.

Sign in with any staff ID of 4 or more numbers and any sample password or code. Do not enter a real password.

## Get an Android APK to share

**Option A: GitHub.** Put the contents of this folder at the top level of a GitHub repository. Open Actions > Android APK > Run workflow, then download `exone1-apk`.

**Option B: Expo build service.** With a free Expo account, run `npx eas-cli build -p android --profile preview`. It gives you an install link.

The GitHub APK is signed with a test key. It is for testing, not for the Play Store.

## The journey

| New joiner | Manager |
| --- | --- |
| Sign in, offer and signature, roadmap, stay, hotel bus, induction, Press Shop, progress, Friday hours, leave | Team today, leave request, view and change dates, approve or reject, compliance and certifications |

The round button in the bottom bar switches between Employee and Manager. "Restart the demo" is in Profile.

## Where things are

| To change | Open |
| --- | --- |
| Texts, pictures, schedules (Liferay CMS and DAM content) | `src/data/content.ts` |
| Step order, 49-hour week, 9-hour Friday limit (personalization rules) | `src/data/rules.ts` |
| Services shown in the app | `src/data/modules.ts` |
| Connections to Liferay, HR, attendance and sign-in | `src/services/api.ts` |
| Notifications | `src/services/notify.ts` |
| Colours, fonts, shadows | `src/ui/theme.ts` |
| Screens | `src/app/` and `src/screens/` |

To add a service: add one line in `src/data/modules.ts` and one screen file in `src/app/(app)/`. It then appears in All services and in search.

## Sample today, real later

- All people, dates, hours, numbers and results are sample data. Nothing is sent to Liferay or to any HR system.
- Sign-in accepts any ID. Connect the company sign-in before real use.
- The signature is kept on the phone only. It is not a legal e-signature.
- Both roles run on one phone. A real manager on another phone needs the Liferay workflow and a push service.
- The app date is fixed to the sample journey (December 2026 and January 2027).
- The bus reminder switch saves the choice, but does not schedule a reminder yet.
- "Remind" in My team, "Call" for a person, and "Directions" show a message only. Quick dials open the phone's dialler with sample numbers.
- The safety video is an animation drawn in the app. Replace it with the real file from the media library.
- `com.example.exone1` in `app.json` is a placeholder. Set your own ID before a store release.

## Checks

`npm run typecheck` and `npm run lint`
