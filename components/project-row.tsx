import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/profile";

const linkProps = (href: string) => (href.startsWith("/") ? {} : { target: "_blank", rel: "noreferrer" });

/** One project as a line in the findings list: the number it found, what it was, and where to look. */
export function ProjectRow({ project }: { project: Project }) {
  const [primary, ...secondary] = project.links ?? [];
  return (
    <li className="group relative grid gap-x-10 gap-y-3 py-8 md:grid-cols-[13rem_1fr]">
      {project.result && (
        <p>
          <span className="block text-4xl font-extrabold tabular-nums tracking-tight text-primary">{project.result.value}</span>
          <span className="mt-1.5 block max-w-[34ch] text-sm leading-snug text-muted-foreground">{project.result.label}</span>
        </p>
      )}
      <div className={project.result ? undefined : "md:col-start-2"}>
        <h3 className="text-xl font-bold leading-snug">
          {primary ? (
            <a
              href={primary.href}
              {...linkProps(primary.href)}
              className="decoration-primary decoration-2 underline-offset-4 outline-none after:absolute after:inset-0 after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:underline"
            >
              {project.title}
              <ArrowUpRight aria-hidden className="ml-1 inline size-4 text-primary" />
            </a>
          ) : (
            project.title
          )}
        </h3>
        <p className="mt-2 max-w-[68ch] leading-relaxed text-muted-foreground line-clamp-4 md:line-clamp-3">{project.summary}</p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 text-sm">
          <span className="text-muted-foreground">{project.stack.join(", ")}</span>
          {secondary.map((l) => (
            <a key={l.href} href={l.href} {...linkProps(l.href)} className="relative z-10 py-2 font-semibold text-primary underline-offset-4 hover:underline">
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </li>
  );
}
