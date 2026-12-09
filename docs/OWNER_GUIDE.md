# Campo MMA — owner’s guide

The rebuilt website uses Next.js, React, TypeScript, and Tailwind. It includes the public website, an interactive sample schedule, editable membership options, three clearly labeled demo articles, and an inquiry form. Ryder Campo and Alex Johnson are the current coaches.

## Run and check the website

Use Node.js 22 or newer and pnpm. Run `pnpm install`, then `pnpm dev`. Open the local address shown in the terminal. For a release, run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`.

The editing locations below are small configuration files. Change the quoted values, preserve commas and brackets, then check the preview. All paths are relative to this project folder.

## 1. Business information

Edit `src/config/business.ts`. Set the phone, email, address, city, state, postal code, hours, map URL, and official social links. Blank contact values show a neutral coming-soon message; blank social URLs do not create buttons. Utah is supplied; no city or physical address is assumed. Local business schema activates only when an address and city are present. The separate `established` field remains unset.

## 2. Classes and schedules

Edit `src/data/schedule.ts`. Each class has a unique ID, title, discipline, coach ID, weekday (Monday is 0, Sunday is 6), 24-hour start/end times, level, description, location, optional booking URL/capacity, and `isPublic` flag. Set coach to `ryder-campo` or `alex-johnson` only after confirming the assignment. Both the homepage and full schedule use this file.

The current entries are illustrative. Replace them with confirmed classes before changing `scheduleSettings.isSample` to `false`. Private entries (`isPublic: false`) are excluded. Times use America/Denver. The mobile schedule chooses the current academy day, and filters combine discipline, coach, and experience.

## 3. Coaches and competitive information

Edit `src/data/coaches.ts`. Ryder and Alex each have one object. Add a coach by copying that structure and assigning a unique ID. Add approved photo, role, disciplines, biography, credentials, competition background, and optional Instagram URL. Alex currently has only his confirmed name and coach role; do not infer credentials from another person with the same name.

Update Ryder’s record in `fighterRecord`. Review the related biography when a result changes. Supplied competitive facts are historical, not a live results feed.

## 4. Pricing and memberships

Edit `src/data/memberships.ts`. `membershipSettings.showPrices` is currently false, and prices are null. Confirm an actual price and interval before enabling prices. Each membership’s `enabled` flag controls visibility. Youth, competitor, and drop-in categories are available in the structure but disabled. Discount flags remain false until the academy confirms those offers. There is no payment or automatic discount implementation.

## 5. Events

Add an object to the `events` array in `src/data/schedule.ts`. Supply a unique ID/slug, title, type, start/end ISO timestamps with timezone offsets, description, and confirmed location. A registration URL is optional. Only public, upcoming events appear. Real events support calendar downloads; sample events never expose registration or calendar actions. No invented events are currently displayed.

## 6. Blog articles

Edit `src/data/articles.ts`. The three starter entries have `status: 'demo'`, no publication dates, and explicit demo labeling. They are visible for review but excluded from the sitemap and marked noindex. Drafts are hidden.

To publish an approved article: set the author, publication date (`YYYY-MM-DD`), category, tags, excerpt, reading time, body sections, and SEO title/description; then change its status to `published`. Use unique section IDs for table-of-contents links. Add optional hero and social-preview image paths. The index, search, related articles, and detail routes populate from this data. Do not attribute demo copy to Ryder or Alex without approval.

## 7. Photographs

Place files in `public/images/` and set the appropriate data path beginning with `/images/`. The supplied fight photographs are in `public/images/ryder/`. Next.js serves responsive optimized versions. Use real photos and descriptive alternative text. A high-resolution Ryder portrait and an approved Alex photo would improve the coach presentation. Missing photos receive a deliberate placeholder; failed loads receive a visible fallback.

## 8. Logo

The supplied scorpion badge is `public/brand/campo-badge.png`; its path is in `src/config/business.ts`. Replace the file or change that path to update the logo. The artwork is preserved as supplied. It contains “Est. 2025”; confirm that embedded date before public launch. It is not independently asserted in business copy or structured data. The header also uses a plain text name for legibility at small sizes.

## 9. Inquiry delivery

The short form validates name, email, training interest, experience, and consent. Phone is required when Phone or Text is selected. It includes a honeypot, bounded input, server validation, loading/error/success states, and origin checks.

During `pnpm dev`, with no Supabase credentials, submissions are actually saved to `.local/training-inquiries.jsonl` on this computer. The success message explicitly says no email was sent. This folder is ignored by version control and is never served publicly. A QA-only submission may remain in that file.

Production never writes leads to a local file. To connect Supabase:

1. Apply both SQL migrations in `supabase/migrations/`, in filename order.
2. Copy `.env.example` to `.env.local` for local configuration, or set variables in your hosting dashboard.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and the server-only `SUPABASE_SERVICE_ROLE_KEY`.
4. Set `NEXT_PUBLIC_SITE_URL` to the exact public HTTPS origin. This is also used to verify requests behind a hosting proxy.
5. Verify one real test inquiry in your Supabase project before launch.

Without production delivery credentials, the form is visibly unavailable and the API returns an error. The Supabase function has shared hourly and duplicate-email limits; browser users cannot read the lead table. Delivery lives in `src/lib/lead-delivery.ts`, behind `/api/leads`, making an email provider or CRM adapter a contained future change. Supabase storage does not itself send email notifications.

## 10. Deployment

Import this repository into Vercel using the standard Next.js preset. Use the committed lockfile and set the environment variables above. Deploy a preview, test routes and an inquiry, then connect the approved production domain. No domain, Vercel project, or Supabase account has been created or deployed by this work.

A blank `NEXT_PUBLIC_SITE_URL` intentionally disables search indexing and leaves out fabricated canonical URLs. Set it before the final production build. Demo articles remain noindex. Privacy and terms are pre-launch notices requiring approved business contact and retention details before collecting real inquiries.

## 11. Administrative operations

The protected operations console is available at `/admin`. It includes a live dashboard, CRM pipeline and durable lead notes, trial booking, recurring class scheduling, coach attendance, member and coach management, journal publishing, partners, affiliations, analytics, and Super Admin staff access controls. The public inquiry form creates or updates a CRM lead, records an activity, creates a follow-up task, and notifies active managers. Confirmed public classes and published database articles automatically replace the labeled sample content on the public schedule and journal.

To activate it:

1. Apply `supabase/migrations/202611120001_admin_platform.sql` after the two earlier migrations.
2. Configure all three Supabase variables in `.env.local` or the hosting dashboard. The service-role key is server-only and must never be prefixed with `NEXT_PUBLIC_`.
3. Create the owner in Supabase Authentication with a strong unique password.
4. Bootstrap that exact user once in the Supabase SQL editor:

   ```sql
   insert into public.admin_profiles (id, display_name, role)
   values ('AUTH-USER-UUID', 'Owner name', 'super_admin');
   ```

5. Visit `/admin`, sign in, and enroll an authenticator app. Staff profiles require MFA by default. The Super Admin can then link Auth user IDs to Admin or Coach profiles from **Staff access**.

Role checks run on the server for every protected page and mutation, with row-level security as a second boundary. Coaches see assigned leads and their own classes/profile; Admins cannot grant or alter Super Admin access. Administrative writes use the server-only service connection only after the signed-in staff member’s role is verified, and sensitive changes are recorded in `audit_log`.

Recurring series generate dated calendar occurrences for up to one year. The database separates one occurrence from its recurring series for future single-occurrence editing. Do not publish unconfirmed times, assignments, affiliations, or credentials.

### Local admin sandbox

During `pnpm dev`, if Supabase is not configured, `/admin` automatically opens a clearly labeled local sandbox. It uses a development-only Super Admin identity and stores working records in `.local/admin-sandbox.json`. Leads, notes, members, class series, occurrences, attendance, trials, articles, partners, affiliations, and coach edits persist across preview restarts. Local Start Training submissions also enter this sandbox CRM, and published sandbox classes/articles appear on the local public preview.

This path is hard-disabled whenever `NODE_ENV` is production, so it cannot bypass production authentication. Set `ADMIN_SANDBOX_MODE=false` in `.env.local` to test the locked Supabase-required behavior during development. Delete only `.local/admin-sandbox.json` when you intentionally want to reset all sandbox records; `.local/` is ignored by version control.

## Scope and remaining launch inputs

Needed from the academy: Alex’s photo/bio/credentials, current record verification, real schedule and coach assignments, exact location/contact details, membership prices/terms, equipment and first-visit instructions, approved articles, and production delivery credentials.

The previous `/programs`, `/start-training`, and legal paths redirect to their replacements. The protected member shell remains isolated, has no public navigation link, and requires Supabase authentication. Billing and payment processing are not included; use a dedicated PCI-compliant provider for payment details.

Fonts are locally hosted with Next.js Font; licenses are in `src/app/fonts/`. The design supports reduced motion, visible keyboard focus, labeled inputs, and responsive layouts. Browser checks and build results are summarized in `VALIDATION.md`; those checks are not a certification of complete WCAG conformance or a claimed Lighthouse score.

## Mobile member app: fighter cards

Open `/member` for the mobile-first card experience. In local development without Supabase, this opens a clearly labeled preview with a sample identity and persistent data in `.local/fighter-sandbox.json`. Production still requires authentication and an active `gym_members` row linked through `auth_user_id`; there is no open member registration.

Implemented: tap/keyboard card flip, independent discipline and amateur/professional records, individual tournament-match submissions with divisions and evidence, staff review at `/admin/fighter-cards`, saved cosmetic loadouts, selectable verified accomplishments, edition unlocks, and immutable milestone snapshots. New disciplines and editions are managed by Admin/Super Admin. Edition requirements are manually evaluated by staff before granting unlocks. Milestone labels are personal keepsake descriptions, not certification of rank or titles.

Apply `supabase/migrations/202611290001_fighter_cards.sql` after existing migrations to activate live persistence. RLS permits members to submit pending results and manage their own designs; it does not grant members official-result updates or snapshot modifications. Snapshots are generated from verified database records by an authenticated database function. Edition locks and featured verified accomplishments are checked in the database as well as server actions.

This is the mobile web app foundation, not an App Store/Google Play release. Still to implement: portrait uploads, combined career card layouts, configurable featured stat layouts, separate achievement/title catalogs, guardian and junior account management, member-approved sharing, QR/serial generation, professional 300-DPI front/back PDF exports with bleed and safe zones, and bulk printing. No sharing or printing controls are exposed yet. Multi-location tenant isolation and native packaging are also future work. The current CRM remains the single-academy source of truth.

## Mobile-only training dashboard

The member app now opens on training rather than fighter cards. It uses one phone-width layout (maximum 500 CSS pixels) at every window size, with stacked Fight and Health tracks, a compact XP/level/streak/goals/points banner, a slide-out navigation menu, and persistent bottom navigation. There is no desktop member layout. The original fighter-card tools remain under Cards, with their own studio/records/collection tabs.

Training includes checkpoints, coach-assessed curriculum skills, side quest reflection submissions, achievement awards, personal goals, and bottom goal progress bars. Preview mode uses explicitly labeled sample progress stored in `.local/training-sandbox.json`. It does not claim real member attendance, accomplishments, or health measurements.

The CRM **Training** section at `/admin/training` lets Admin/Super Admin staff assign a starter plan, confirm checkpoints, assess skills, review quests, award or revoke achievements, record attended training days, edit personal goals, and send coach guidance. Current Coach-role permissions are not expanded; assigned-coach access remains future work. The starter skills and checkpoints are examples for academy approval, not a belt promotion syllabus. Quest completion and achievement awards are separate staff actions.

Apply `202611290002_member_training.sql` after the fighter-card migration for live training persistence. Members have read access to their own plan and a narrow RPC that changes an available quest to pending review; members cannot edit XP, official mastery, attendance days, or awards. The RPC locks the plan during submissions; staff updates use revision checks to detect concurrent changes. A confirmed checkpoint contributes 50 XP and 25 points, and a confirmed quest contributes its assigned rewards. Every 1,000 XP advances a cosmetic player level. Streaks count distinct consecutive training days using America/Denver and tolerate an unfinished current day. Cosmetic levels do not establish martial arts rank or competition readiness.

## Technique mastery, milestones, and body progress

The mobile dashboard now includes interactive technique cards and a full curriculum map grouped by belt and stripe (or black belt legacy branch), plus a next-milestone description and optional staff-managed current/target counter. Techniques use Locked, Available, Introduced, Practicing, Proficient, and Mastered states. Dependencies can lock an objective; cyclic prerequisites are rejected. Mastery records require configured assessment, mastery criteria, staff feedback, and prerequisite completion. The staff identity/date are attached by the server, and configurable mastery rewards are counted only for verified mastery.

The owner-provided BJJ proposal is seeded in `src/data/bjj-curriculum.ts`: all 400 adult objectives (50/75/100/100/75), and 114 junior objectives covering all 13 supplied junior belt variations. It is a proposed framework pending instructor approval. In preview mode the adult proposal replaces the small placeholder BJJ list with explicitly sample progress. Live plans must be deliberately loaded by staff. **Load proposed curriculum** in CRM Training imports the selected age path, preserves edits/assessments for matching stable objective IDs, and archives the previous path instead of removing history. Current per-member editors support technique names, curriculum belts/stages/categories, descriptions, six states, prerequisites, assessment methods, mastery requirements, eligibility notes, HTTPS instructional links, rewards, feedback, and archival. Curriculum applications default to Shared and require instructor review for Gi, No-Gi, or MMA use; no application eligibility is inferred from a technique name. The label/version text is editable for Ryder's replacement curriculum.

Body progress has private member-reported weight (lb), body fat (%), and waist (in) check-ins. The chart switches between metrics, each with its own numeric scale. Date spacing reflects actual check-in dates; missing values are excluded rather than plotted as zeros. Each metric shows its most recent measurement/date and change from its first measurement. Body fat changes are shown in percentage points. A check-in can update an existing date; blank fields preserve existing values. Staff can view private measurements for the selected member in Training. No BMI, readiness, or rank is inferred from body measurements.

Apply `202611290003_body_progress.sql` after earlier migrations to enable live body persistence and the transactional staff-progression audit trigger. Members can select their own check-ins and invoke a narrow authenticated logging RPC; they cannot query other members or mutate official training records. Staff plan writes and full before/after audit records commit together when this migration is active.

Remaining larger curriculum scope: a global published/versioned curriculum catalog and bulk rollout, full promotion-readiness scoring/configuration and formal promotion records, assigned Coach-role editing, junior account/guardian enforcement, content uploads, per-application verification records, age/ruleset enforcement, per-category summaries, ordering controls, and unlock celebration animations. The current per-member editor and archived objectives are not a complete global curriculum publishing system. No belt, stripe, degree, or competition clearance is awarded automatically.

## Unified app management and enrollment

`/admin/app-management` is the manager-only hub for enrollment, active academy modalities, classes/events, announcements, and links to existing Training and Fighter Cards management. Assign **Unlimited / ALL modalities** or a **Single modality** package per member. This enrollment is independent of billing, rank, readiness, and class bookings; existing members are not silently enrolled. Unlimited covers newly added active modalities. Objectives must use the exact active CRM modality name, including custom modalities. Generic legacy labels such as `Striking` need an explicit instructor-assigned modality.

Apply `supabase/migrations/202612010001_app_management.sql` after earlier migrations, then deploy the Next application. It adds academy modalities and enrollments, separate website/app class publication, class/event distinction, announcements, audited management changes, and an authenticated `get_my_training()` RPC. Members cannot select raw training JSON: the RPC returns only skill objectives allowed by the member's active enrollment and active modality catalog. A missing/inactive enrollment yields no curriculum. Changing access does not overwrite the stored training plan or its history. Database/RLS deployment still needs real Supabase connection details and integration verification; the SQL has not been applied live in this workspace.

Calendar entries have Draft, Website, App, or Both channels. Website events come from dated occurrences; the app has a Classes & events screen. Editing title, description, location, active state, or channel updates the shared series. Rescheduling existing occurrences is not part of this editor. Calendar visibility is separate from booking eligibility; this change does not implement member booking, guardian authorization, or payment-provider integration. Sandbox occurrence times now use America/Denver independently of the host timezone.

Announcements have the same channel controls, appear on website Home/Schedule and the app dashboard, and support editing and deactivation. Publishing content does not send push notifications. The static Netlify phone demo is sample-only and cannot host the authenticated CRM or live database connection.
