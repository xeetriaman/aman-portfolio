# aman-portfolio

Aman Chhetri's portfolio: Next.js 16 (TypeScript, App Router, React 19), Tailwind, Supabase (private `/admin`), deployed on Vercel from `main`.

## Skills

Project skills live in `.claude/skills/`:

- `ponytail`: on every code change. Smallest complete change, reuse what exists, no dead code.
- `impeccable`: on every UI change. Typography, spacing, layout, and its audit before finishing.

## Commands

- `npm ci`, `npm run typecheck`, `npm test`, then `npm run build` before every push. Do not push a failing build.
- Screenshot changed pages with Playwright at 375px and 1440px and check them.

## Animated components (React Bits)

`components.json` registers the React Bits registry. Add with `npx shadcn@latest add @react-bits/<Name>-TS-TW`.
Use sparingly (hero text reveal, card hover, count-up numbers). Check a component's dependencies first. Respect reduced motion.

## Rules

- Code like a careful senior engineer: small components, clear names, server components by default, no new dependency without a reason.
- Change only what the task needs. Keep the public site's look unless asked.
- Every number on a project page comes from that project's outputs in `xeetriaman/data-projects`.
- Never commit secrets. Supabase keys live in Vercel environment variables; the service key never reaches the browser.
- Never mention AI assistance in READMEs, commits or on the site. Commit as "Aman Chhetri <amanchhetri.aus@gmail.com>".

## Two tracks

Data and retail never mix. `/` and `data/profile.ts` are data; `/retail` and `data/retail.ts` are retail. In Supabase, `jobs.track` is `data` (the default) or `retail`; every admin list and total is for one track, and `skill_demand` counts data jobs only.

The admin has one set of rules for lists: `lib/admin/jobs.ts` holds the filters, sorting, search and the meaning of "applied" and "heard back", used by the jobs page, the figures and the CSV export. Keep new views on it.

`npm run build` rewrites both resume PDFs in `public/` from those files. Commit them with the change. Give a new project two `resume` bullets; without them the resume uses its `summary`. Mark a project `featured: true` to keep it at the top of the resume in full; new ones otherwise get a line under "More projects".

## Project pages

Every `/projects/<slug>` page uses `components/project-page.tsx` (`projectMetadata`, `codeUrl`, `ProjectHero`, `Block`) plus a JSON built by a script in `scripts/` from the project's outputs. A new project page reuses these; it does not copy another page's markup.
