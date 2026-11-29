# aman-portfolio

Aman Chhetri's portfolio: Next.js 14 (TypeScript, App Router), Tailwind, Supabase (private `/admin`), deployed on Vercel from `main`.

## Skills

Project skills live in `.claude/skills/`:

- `ponytail`: on every code change. Smallest complete change, reuse what exists, no dead code.
- `impeccable`: on every UI change. Typography, spacing, layout, and its audit before finishing.

## Commands

- `npm ci` then `npm run build` before every push. Do not push a failing build.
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
