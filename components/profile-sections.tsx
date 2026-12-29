import Link from "next/link";
import { Github, Linkedin, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { education, profile } from "@/data/profile";

// The pieces the data page and the retail page share. Each page passes in its own content.

export function Hero({ title, intro, resume, resumeLabel, facts }: { title: string; intro: string; resume: string; resumeLabel: string; facts: { label: string; value: string }[] }) {
  return (
    <section className="container grid gap-12 pb-20 pt-14 sm:pt-20 lg:grid-cols-[1fr_21rem] lg:items-end lg:gap-16">
      <div>
        <h1 className="max-w-[16ch] text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-6xl">{title}</h1>
        <p className="mt-6 max-w-[54ch] text-lg leading-relaxed text-muted-foreground">{intro}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href={resume}>{resumeLabel}</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <a href={`mailto:${profile.email}`}>Email me</a>
          </Button>
        </div>
      </div>
      <dl className="divide-y border-y text-[15px]">
        {facts.map((f) => (
          <div key={f.label} className="grid grid-cols-[6.5rem_1fr] gap-4 py-3">
            <dt className="text-muted-foreground">{f.label}</dt>
            <dd className="font-medium">{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** A section with its heading in the left column and its content on the right. */
export function Row({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t py-16">
      <div className="container grid gap-8 md:grid-cols-[13rem_1fr] md:gap-12">
        <h2 id={id} className="text-2xl font-extrabold tracking-tight">
          {title}
        </h2>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}

export function ExperienceList({ jobs }: { jobs: { when: string; title: string; org: string; points: string[] }[] }) {
  return (
    <ol className="space-y-10">
      {jobs.map((job) => (
        <li key={job.title}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h3 className="text-lg font-bold">{job.title}</h3>
            <p className="text-[15px] tabular-nums text-muted-foreground">{job.when}</p>
          </div>
          <p className="text-muted-foreground">{job.org}</p>
          <ul className="mt-3 max-w-[66ch] list-disc space-y-1.5 pl-5 leading-relaxed marker:text-primary">
            {job.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

export function SkillTable({ skills }: { skills: { group: string; items: string[] }[] }) {
  return (
    <dl className="divide-y border-y">
      {skills.map((s) => (
        <div key={s.group} className="grid gap-1 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
          <dt className="font-bold">{s.group}</dt>
          <dd className="leading-relaxed text-muted-foreground">{s.items.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EducationList() {
  return (
    <ul className="space-y-6">
      {education.map((e) => (
        <li key={e.degree}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h3 className="text-lg font-bold">{e.degree}</h3>
            <p className="text-[15px] tabular-nums text-muted-foreground">{e.when}</p>
          </div>
          <p className="text-muted-foreground">{e.school}</p>
        </li>
      ))}
    </ul>
  );
}

export function Contact({ title, text, showLinks = false }: { title: string; text: string; showLinks?: boolean }) {
  return (
    <section className="bg-primary py-16 text-primary-foreground">
      <div className="container">
        <h2 id="contact" className="text-3xl font-extrabold tracking-tight">
          {title}
        </h2>
        <p className="mt-3 max-w-[55ch] text-lg">{text}</p>
        <a
          href={`mailto:${profile.email}`}
          className="mt-6 inline-block break-all text-xl font-bold underline decoration-2 underline-offset-[6px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground sm:text-3xl"
        >
          {profile.email}
        </a>
        {showLinks && (
          <div className="mt-6 flex flex-wrap gap-6 text-[15px] font-semibold">
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-2 hover:underline">
              <Linkedin className="size-4" /> LinkedIn
            </a>
            <a href={profile.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 py-2 hover:underline">
              <Github className="size-4" /> GitHub
            </a>
          </div>
        )}
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="container flex items-center justify-between py-6 text-sm text-muted-foreground">
      <span>
        © {new Date().getFullYear()} {profile.name}
      </span>
      <Button asChild variant="ghost" size="icon">
        <Link href="/admin" prefetch={false} aria-label="Admin">
          <Lock />
        </Link>
      </Button>
    </footer>
  );
}
