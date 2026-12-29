# Aman Chhetri – Portfolio

Personal portfolio site for Aman Chhetri, Master of Data Science student at Macquarie University: data analysis (Python, SQL, R) and full-stack web development.

## Tech stack

- Next.js 16 (App Router) and TypeScript
- Tailwind CSS with shadcn/ui-style components (Radix Slot, class-variance-authority)
- next-themes for light and dark mode, lucide-react icons
- Deployed on Vercel

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Editing content

The site has two tracks that never mix:

- `/` is the data portfolio. Its text lives in `data/profile.ts`. Add a new project to the top of the `projects` array.
- `/retail` is the retail profile. Its text lives in `data/retail.ts`.

## Resumes

`npm run build` writes both PDFs in `public/` from those two files, so a new project is on the next resume download without extra work. Projects marked `featured` come first with their `resume` bullets (or their `summary` if there are none), then the newest, and the rest get a line each, always on one page. To write them without a build: `node scripts/build-resumes.mjs`.

## Project structure

```
app/            pages, layout and global styles; app/admin is the private job ledger
components/     page sections, charts and admin tables
data/           site content and project results
lib/            Supabase clients and admin helpers (tests: npm test)
public/         resume PDFs and icons
scripts/        resume builder and project data scripts
```
