<div align="center">

![Campo MMA — Total Dominion](docs/media/campo-mma-banner.svg)

**Transformation. Belonging. Purpose.**

A connected martial arts platform for the people doing the work, the coaches guiding them, and the community discovering the academy.

[Explore the platform](#the-platform) · [Run locally](#run-locally) · [Owner's guide](docs/OWNER_GUIDE.md) · [Achievement status](ACHIEVEMENTS.md)

</div>

## The platform

![Member app, academy CRM, and website overview](docs/media/platform-overview.svg)

| Experience | What it brings together | Route |
| :--- | :--- | :--- |
| **Member app** | Mobile-first training, Fight and Health tracks, technique mastery, goals, side quests, fighter cards, and achievement collections | `/member` |
| **Academy CRM** | Leads, member profiles, follow-ups, scheduling, attendance, staff access, content, and progression management | `/admin` |
| **Public website** | Programs, coaches, fight team, class schedule, memberships, journal, and training inquiries | `/` |

One Next.js application contains all three experiences. This repository includes the application source, original brand assets, database migrations, and tests.

## Built around progress

- **Train with direction.** Fight and Health tracks connect goals, milestones, and coach-reviewed technique development.
- **Carry your record.** Customizable, reversible fighter cards keep discipline-specific amateur and professional records separate.
- **Collect your achievements.** A launch catalog of **100 core achievements / 10,000 AP**, plus eight limited-edition definitions, has its own collectible artwork.
- **Keep the academy connected.** Website inquiries, staff workflows, member records, and published schedules share one platform.

### Achievement artwork

<details>
<summary>View the original 108-tile Campo MMA achievement collection</summary>

![Original Campo MMA achievement artwork atlas](public/images/achievements/collection.png)

Each catalog entry references a distinct tile. Core Achievement Points remain separate from XP and redeemable Dominion points.

</details>

## Project status

**Active development — source upload, not a production launch.**

The website, staff console, and member experience are implemented in this codebase. Connected features require Supabase configuration and the applicable migrations. Local development offers a clearly labeled sandbox with synthetic data.

The achievement system has a catalog, collection interface, rule engine, administrative builder, and database migrations. Live database validation, notifications, guardian permissions, additional source integrations, and advanced collection features remain in progress. See [the implementation checklist](ACHIEVEMENTS.md) for the full status.

The last recorded checks passed **32 tests** and TypeScript. Production compilation passed, but a Windows filesystem permission error prevented completion of the production build. A verified deployment is still required.

## Run locally

Use **Node.js 22 or newer** and the pnpm version pinned in `package.json`.

```sh
pnpm install
pnpm dev
```

Open [the website](http://localhost:3000), [member app](http://localhost:3000/member), or [staff CRM](http://localhost:3000/admin).

Without Supabase credentials, development defaults to the local sandbox. Its progress and records are examples, and its saved changes stay on that computer. The production authentication path requires Supabase.

### Connect Supabase

1. Copy `.env.example` to `.env.local` and configure the values for your own project.
2. Apply the migrations in `supabase/migrations/` in filename order after review and testing.
3. Follow the [owner's guide](docs/OWNER_GUIDE.md) for staff authentication, MFA, roles, content, and deployment setup.
4. Follow [achievement activation requirements](ACHIEVEMENTS.md#activation-requirements) before enabling automatic awards.

Keep the Supabase service-role key server-side. Credentials and local member records are excluded from this repository.

### Checks

```sh
pnpm typecheck
pnpm test
pnpm lint
pnpm build
```

## Repository map

```text
src/app/             Website, member portal, staff console, and API routes
src/components/      Shared UI and member/staff experiences
src/lib/             Authentication, records, progression, and achievement logic
src/data/            Programs, coaches, curriculum, and academy configuration
public/              Brand assets, photography, and achievement artwork
docs/                Owner's guide and repository graphics
supabase/migrations/ Database schema and access-control migrations
tests/               Application logic and regression tests
```

The temporary hosted phone-preview copy, installed dependencies, build output, environment credentials, and local sandbox records are intentionally excluded.

---

<div align="center">

**CAMPO MMA · TOTAL DOMINION**  
Built for transformation, belonging, and purpose.

</div>
