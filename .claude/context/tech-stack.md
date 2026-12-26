# Tech stack

Checked on 2026-12-24 and updated on 2026-12-26. Prices and limits change, so confirm them before relying on them.

## Choices

| Area | Choice | Why |
|---|---|---|
| App | React Native with Expo, TypeScript, Expo Router | One codebase for Android and iPhone, and already used in earlier projects |
| UI library | Gluestack UI v5 | Ready-made accessible components, already used in earlier projects in older versions |
| Styling | NativeWind v5, through Gluestack | Gluestack v5 is built on it |
| Backend | Supabase: Postgres and Auth. No file storage or Edge Functions in version 1 | Login, database and access rules in one service |
| Server data in the app | `supabase-js` with TanStack Query | Handles loading, caching and refreshing |
| Sign-in | Google, Apple, email and password through Supabase Auth. Google, and Apple on Android, open in the browser | Covers all members with no fee per message |
| Login session | AsyncStorage | Keeps people signed in |
| Title font | New York on iPhone, bundled Source Serif 4 on Android | See [design.md](design.md) |
| Push | Expo push notifications, sent from Postgres with `pg_net`. A test on a real phone must confirm this first. The fallback is an Edge Function | One service for both platforms, nothing extra to deploy |
| Covers | Open Library first, Google Books as fallback | Both offer free access |
| WhatsApp | `wa.me` link with a prefilled message | Needs no WhatsApp API or fee |
| Scheduled work | Postgres cron, every hour | Runs reminders and expiry inside Supabase |
| Builds | Expo's build service (EAS), to TestFlight and Google Play testing | Builds both platforms from one setup |
| Checks | GitHub Actions on every PR, with automatic merging | Catches leaked secrets, unsafe packages and broken code before they reach `main` |
| Small fixes | Expo over-the-air updates | Testers get fixes without a new build. Native changes still need one |

There is no separate server, state management library or admin website in version 1.

## Packages to add

`@supabase/supabase-js`, `@tanstack/react-query`, `@react-native-async-storage/async-storage`, `@react-native-community/datetimepicker`, `expo-image` (keeps covers on the phone), `expo-notifications`, `expo-apple-authentication`, `expo-web-browser`, `expo-haptics`, `expo-clipboard`, `expo-updates`. All but the first two are in Expo SDK 57's version list, so `npx expo install` picks the right version. Source Serif 4 is bundled as font files.

## Settings

`EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, in `.env` locally and in EAS for builds, with an `.env.example`. Both are safe to ship in the app. No service key is used anywhere in version 1.

## Environments

- **Development:** Supabase running locally, which needs Docker or a compatible tool. Database changes are kept as migration files in the repository.
- **Live:** one online Supabase project for members. It is changed only through those migrations.

## Costs

| Item | Cost |
|---|---|
| Apple Developer account | About $99 a year |
| Google Play account | $25 once |
| Expo | Free to start |
| Supabase | Free to start. Pro is from [$25 a month](https://supabase.com/pricing) |

## Limits that affect the design

**Supabase free plan** ([pricing](https://supabase.com/pricing))
- Projects pause after one week without activity.
- The app downloads the club's whole book list, so watch monthly downloads.
- Move to Pro at 70% of any free quota, or if a pause ever affects members.

**iPhone**
- Offering Google sign-in means also offering an [equivalent option that protects privacy](https://developer.apple.com/forums/thread/760132). Sign in with Apple is known to satisfy this.
- TestFlight builds expire after 90 days, so testers need a new build before then.

**Android**
- A personal Google Play account created after 13 November 2023 needs [12 testers for 14 continuous days](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en) before a public release. Private testing does not depend on this, but running a closed test with 12 or more members would meet it early.

**Expo free plan** ([pricing](https://expo.dev/pricing))
- 15 Android and 15 iOS builds a month, and over-the-air updates for up to 1,000 monthly users.

**Covers**
- Open Library limits lookups by ISBN and similar identifiers to [100 per 5 minutes per IP address](https://openlibrary.org/dev/docs/api/covers), and says its covers are for display, not bulk download.
- Look up a cover only when a member adds a book or changes its title, and save the image's address. Saving a copy waits for a check of their terms ([risks.md](risks.md#verify-before-building)).

## Security basics

- The repository is public. Never commit keys, `.env` files, member data or real phone numbers, including in test data.
- The app contains only Supabase's public key. Version 1 uses no service key.
- Row Level Security is on for every table. See [backend.md](backend.md).
- Access rules and loan functions need automated tests, because a mistake there exposes phone numbers or corrupts loan records. The `api-security` CI job is ready and starts with the first migration.
