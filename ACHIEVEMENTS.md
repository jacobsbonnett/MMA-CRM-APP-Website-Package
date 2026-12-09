# Achievement system implementation status

The uploaded Xbox-inspired specification is the target, not a statement that every item is finished. Do not launch this implementation as a completed achievement system.

## Implemented locally

- Exactly 100 core definitions / 10,000 AP with the specified rarity distribution, plus 8 separate limited definitions.
- An original 108-tile cinematic artwork atlas; each definition references its own tile. Source asset: public/images/achievements/collection.png. These are small collection illustrations, not yet individual high-resolution exports.
- Central rule evaluation with numeric comparisons and nested AND/OR groups, capped depth and group sizes; no executable rule code.
- Member collection grid/list, search, category/rarity/status filtering, sorting, details, progress, AP, title thresholds, and separate universal/Fight/Health collection counts.
- Member DTOs omit rules. Locked secrets redact names, descriptions, artwork, points, rarity, and progress. Catalog definitions are only loaded by server modules.
- Member pins (up to five) and unlocked showcase selection (up to five); dashboard displays pinned and nearly complete progress after navigation/server refresh.
- Manager-only CRM catalog and expansion achievement builder with server-side validation and eligibility preview.
- Four unapplied database migrations: definitions, immutable award snapshots, transactional AP ledger, state, verified accomplishment evidence, audit/history, automatic source triggers, reconciliation, rule publication, member preferences, and audited correction RPC.
- Automatic source adapters for attendance, longest consecutive training weeks, return after a 30-day gap, verified skill totals/categories/Muay Thai mastery, approved quest totals, and verified competition results. Tournament event and medal counts are deduplicated.
- Underlying accomplishments not represented in existing tables can be recorded in achievement_verified_milestones by an authorized server integration. There is no member write permission for this table.
- Sandbox shows locked catalog and zero AP with an explicit connection notice. It never manufactures awards from synthetic demo training.

## Activation requirements

No .env.local or live Supabase credentials were available during implementation. No database migration, live award, or scheduler has been executed.

1. Review and test all four 20261207 migrations in a disposable Supabase database, after the existing migrations. They have not been SQL-executed or concurrency-tested here.
2. Apply them in filename order. The catalog migration calls reconcile_achievements to evaluate historical source records.
3. Supply the existing Supabase environment variables using the academy's normal secret configuration.
4. Configure an hourly job as a database administrator with pg_cron enabled:

   select cron.schedule('campo-achievement-reconciliation', '17 * * * *', 'select public.reconcile_achievements()');

5. Review curriculum category keys against academy taxonomy. Current automatic category matching uses normalized exact category strings; curriculum-completion and special mastery criteria still need dedicated source adapters.
6. Test direct database changes with the app closed, simultaneous updates, duplicate awards, RLS, secrets, inactive members, and corrections before enabling member use.

## Remaining specification work

- A staff UI and source-specific storage/adapters for approved fitness targets, baseline/assessment records, maintained goals, verified benchmarks, membership history/founding ordering, primary discipline, accommodations, curriculum completion, community participation, referrals, mentorship, challenges, and secret milestones. These rules cannot unlock from absent facts. Do not invent them from weight changes or free-text names.
- Youth/guardian eligibility and sharing permissions; actual eligible-population denominators. Current displayed track breakdown is by collection classification, not a personalized eligibility decision.
- Pending offline notification queue, original unlock sound, notification preference controls, interruption-aware animations, live refresh subscriptions, and reduced-motion QA.
- Actual profile/fighter-card showcase rendering, title equipping, achievement roadmaps, branded sharing exports, privacy-safe live rarity percentages, and opt-in leaderboards.
- Full collection/expansion lifecycle and scheduling, seasonal year variations, art uploads/replacement in the CRM, rich multi-condition detail breakdown, age/discipline eligibility controls, date-range conditions, definition editing, and manager correction UI.
- Enforcing exact Founding 50 CRM eligibility, seasonal event provenance, and five-year membership history.
- Individual high-resolution achievement artwork exports and full visual/interaction QA.

## Validation

Five focused tests cover catalog totals/distribution, threshold fan-out, missing-data handling, nested rule logic, secret redaction, historic points, and hunter title thresholds. TypeScript checks passed. Production compilation and its TypeScript stage passed, but full build failed with Windows EPERM creating .next/server/app/training.segments/training; a successful production build is still required. Browser and live database tests have not passed.

Regenerate the launch SQL seed only before applying it, using node scripts/generate-achievements.cjs. Once applied, preserve the launch collection; use versioned expansion definitions instead of rewriting historical migrations.
