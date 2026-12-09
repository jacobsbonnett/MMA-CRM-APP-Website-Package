# Validation and content notes

## Administrative platform — November 13, 2026

- TypeScript: `pnpm typecheck` passed.
- ESLint: `pnpm lint` passed with no warnings.
- Automated tests: all 12 tests passed.
- Production build: `pnpm build` passed with all public and protected admin routes generated.
- Live routes: the public homepage and `/admin/login` returned HTTP 200; unauthenticated `/admin` returned HTTP 307 to the secure staff login.
- Database-backed admin content intentionally remains inaccessible until the Supabase migration and first Super Admin bootstrap in `README.md` are completed.

## Local admin sandbox — November 19, 2026

- Admin development no longer requires Supabase: `/admin` uses a clearly marked, file-backed sandbox only under `NODE_ENV=development`.
- Production builds hard-disable the sandbox and retain the Supabase authentication redirect.
- Sandbox CRUD, public inquiry-to-CRM delivery, public schedule integration, and published local articles use `.local/admin-sandbox.json`.
- TypeScript, ESLint, all 12 automated tests, and the production build passed after the sandbox addition.

Finishing pass completed September 15, 2026.

## Automated checks

- ESLint: passed, no warnings.
- TypeScript: passed.
- Unit tests: 12 passed (lead validation, consent, schedule filters/private entries, Utah weekday calculation, request-origin verification).
- Next.js production build: passed.
- Production HTTP checks: 19 public pages and 21 linked local destinations returned successful responses.
- Unknown page/event: 404. Unauthenticated member route: redirect to login.
- Inquiry endpoint: unconfigured production returns 503; invalid fields 422; foreign origin 403; honeypot 400; oversized body 413. No false success.

## Browser checks

- Earlier in this rebuild: all 19 public pages checked at 375, 430, 768, 1024, 1440, and 1920 pixels (114 page/viewport combinations), with no horizontal overflow, missing primary headings, or broken loaded images detected.
- Desktop and mobile homepage composition inspected; mobile schedule details inspected.
- Mobile navigation opens and Escape closes it.
- Schedule selects the current Utah day. Combined filters, coach-empty results, clear filters, and expanded class details verified.
- Form required-field errors focus the first invalid input. Completed a QA inquiry in the browser; the success state explicitly reported local saving and no email. Verified the matching saved JSONL record and consent value on disk.
- Blog category filter returns one BJJ article; unmatched search shows the empty state; clear restores all three articles. Featured article navigation, table-of-contents anchor, and Copy link success verified.
- Mobile article demo labels remain visible. Logo proportions preserved; above-fold coach image loads eagerly.

## Limits

No live Supabase account or credentials were supplied, so remote persistence and authenticated member data have not been tested. Database migrations are provided but have not been applied to a live project. No domain or deployment was created. Lighthouse scores and complete WCAG conformance are not claimed; only the documented checks were performed. Native share-sheet behavior depends on browser support; Copy link was tested.

## Source and launch content

Business facts come from the owner’s supplied briefs and direct corrections. Current coaches: Ryder Campo and Alex Johnson. Alex’s other details are intentionally unfilled. Ryder’s supplied record is 1–0 following the August 24, 2024 professional debut (first-round armbar, 1:38), with a supplied BJJ brown belt and competition placements. Verify current facts before public launch; do not infer titles or championships from a photo.

The supplied scorpion logo is used unchanged. Its embedded “Est. 2025” requires owner confirmation before public launch; no independent establishment claim is made elsewhere. The three blog articles are demo copy, not coach-authored publications. Schedule times are samples, membership prices are unset, discounts are disabled, and events are empty. Exact address, contact details, policies, equipment guidance, and opening arrangements remain unconfirmed. See README.md for editing and deployment instructions.

## November 29, 2026: mobile fighter card foundation

- TypeScript and ESLint passed. All 14 unit tests passed, including discipline/level separation and exclusion of pending/rejected results from official totals.
- Browser checked at 390 x 844: tap flips front/back; nickname and gold-accent customization saves; pending match submission leaves wins at zero; CRM verification succeeds; milestone capture succeeds. No horizontal overflow observed. Fictional QA match and its snapshot were removed afterward.
- Local demo persistence tested. Live Supabase migration, RLS, and stored function have not been executed against a database because credentials are not configured.
- Production compilation and TypeScript pass, but static page generation is blocked by Windows EPERM mkdir errors on existing public routes (/fight-team, and /coaches with isolated build output). An isolated output directory did not resolve the environment failure. No full successful production build is claimed.
- See README for remaining mobile scope, especially portraits, junior/guardian accounts, and print exports. This iteration is not a native app release.

## November 29, 2026: mobile-only training dashboard

- The member experience is now a single phone-width app at every window size, without a desktop member dashboard. Slide-out menu replaces a permanent sidebar, and bottom navigation provides Home/Tracks/Quests/Awards/Cards.
- Browser verified at 390 x 844 and 320 x 740. A narrow-screen fighter-card overflow was corrected; the retest showed no horizontal overflow. At a 1024-wide viewport the app remained 500 pixels wide with vertically stacked tracks and no permanent sidebar.
- Verified the mobile menu, Progress view, health track selection, achievements, embedded card flip, and navigation back to Home. Disabled the development indicator because it overlapped the Home button.
- End-to-end quest check: sample submission remained pending with no rewards; staff confirmation changed level XP from 250 to 325 and points from 8,275 to 8,305. QA reflection and status were reset to their original sample values afterward.
- All 18 unit tests pass, including quest reward protection, repeat-submission rejection, goal clamping/decreasing targets, academy-timezone streaks, and checkpoint-based leveling. TypeScript and lint pass.
- Live Supabase migration/RPC/RLS have not been executed because live credentials are not configured. Apply the new member_training migration after the fighter-card migration. Previous Windows EPERM production-build limitation remains unresolved; no new successful production build is claimed.

## November 29, 2026: technique mastery, body trends, and next milestones

- All 23 unit tests pass. New cases confirm exact adult objective totals, unique IDs, 13 independent junior belt variations, cyclic prerequisite rejection, dependency locks, staff-verified reward gating, missing-metric exclusion, and invalid measurement/date rejection.
- TypeScript and ESLint passed for the feature changes. A new body-progress migration and transactional progression-audit trigger are provided but were not run against live Supabase.
- Browser verification for this iteration was blocked: the previously running local server was no longer available, and restarting through the available runtime did not restore browser connectivity. A loopback request in the current managed shell returned EACCES. No new screenshots or successful interactive browser checks are claimed for this iteration. Earlier mobile layout checks belong to the prior dashboard iteration.
- Body chart defaults are synthetic preview measurements. Production uses private member-reported check-ins only. The full BJJ content is the owner's supplied proposed framework, not an independently verified official syllabus. See README for unimplemented portions of the larger curriculum specification.

## Phone-share preview publishing attempt

A separate static, browser-local sample preview was built successfully in `phone-preview/dist/` (711 KiB JavaScript bundle). It copies only the mobile UI, pure curriculum/data helpers, logo, fonts, and styles. Server actions are replaced with clearly labeled local demo actions; no CRM runtime records, server files, environment variables, or credentials are included. The original app remains unchanged in behavior.

A private Sites project was registered and its exact ID persisted in `phone-preview/.openai/hosting.json`. Source publication failed before push because `git.chatgpt-team.site` could not be resolved from this environment. No saved hosted version, deployment, or verified live phone URL exists. Resume the same Site project once source-upload connectivity is available. Browser QA of this separate build is pending; compilation alone is not full phone validation.

## Phone preview published through direct upload

The Sites source-upload route remains unpublished, but the sample preview was successfully published through Netlify Drop using a ZIP of `phone-preview/dist/`. Verified URL: https://polite-tarsier-d7334d.netlify.app . Netlify reports that this anonymous preview expires after one hour unless claimed. The claim URL is https://app.netlify.com/drop/polite-tarsier-d7334d/claim . This is a separate temporary preview, not the Sites project or the live CRM.

Browser verification succeeded after the password gate: the sample dashboard rendered, curriculum navigation and Blue-belt technique search worked, and switching the body trend to body fat showed a percentage scale. A 390 x 844 viewport check found no horizontal overflow. The preview uses synthetic data and browser-local saves. The live database remains untested.

## Mobile visual and membership update
- Added transparent fighter illustrations to curriculum tiles and expanded details; advanced objectives use category artwork unless a custom instructional image is assigned. Illustrations require instructor review and are not instructional demonstrations.
- Added mobile membership view with unknown prices/dates clearly pending; no provider, checkout, card collection, or charges are enabled. Membership ownership SELECT policy supplied as migration, not applied live.
- Simplified Home and replaced dominant black with slate surfaces and ivory panels.
- TypeScript, ESLint, and all 23 existing tests passed. Static preview webpack build passed. Browser verified artwork at 390px and no horizontal overflow at 320px; membership setup explains no payment will be taken.
- Updated sample-only preview: https://verdant-dragon-7edad8.netlify.app, password My-Drop-Site. Anonymous preview expires after one hour unless claimed at https://app.netlify.com/drop/verdant-dragon-7edad8/claim.


## Unified CRM app-management validation

- TypeScript and full ESLint passed after implementation. All 27 unit tests passed, including single-modality isolation, Unlimited future modality access, inactive/missing enrollment denial, independent publication channels, and Mountain Time/DST date conversion.
- Local browser: saved a single Muay Thai enrollment and observed no unrelated BJJ objectives; changed to Unlimited and observed BJJ/Wrestling options; changed to BJJ-only and observed only BJJ in the discipline selector.
- Local browser: published a test event to Both and observed it on website Schedule and the app calendar; switched to App and confirmed it disappeared from website Schedule while remaining in the app.
- Local browser: an App-only announcement appeared on the member dashboard and did not appear on the website Schedule.
- Restored the sandbox file after the temporary enrollment/event/announcement tests. No test members, enrollments, events, or announcements were left behind.
- Supabase migration/RLS integration and authenticated production deployment remain unverified and unapplied; local browser tests use development sandbox storage. Existing Netlify sample preview was not republished as a CRM.
