import type { Metadata } from "next";
import { Github } from "lucide-react";
import { Button } from "@/components/ui/button";

// Shared pieces of every /projects/<slug> page, so a new project only writes its own content.

export function projectMetadata(title: string, description: string): Metadata {
  return {
    title: `${title} | Aman Chhetri`,
    description,
    openGraph: { title, description, type: "article" },
  };
}

export function codeUrl(folder: string) {
  return `https://github.com/xeetriaman/data-projects/tree/main/${folder}`;
}

type HeroProps = {
  question: string;
  lead: React.ReactNode;
  explore: { href: string; label: string };
  code: string;
  /** Title measure in ch; tune per question so it breaks into balanced lines. */
  titleWidth?: 20 | 22;
};

export function ProjectHero({ question, lead, explore, code, titleWidth = 22 }: HeroProps) {
  return (
    <>
      <a href="/#projects" className="text-sm font-semibold text-primary hover:underline">
        Back to projects
      </a>
      <h1
        className={`mt-4 ${titleWidth === 20 ? "max-w-[20ch]" : "max-w-[22ch]"} text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl`}
      >
        {question}
      </h1>
      <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-muted-foreground">{lead}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Button asChild>
          <a href={explore.href}>{explore.label}</a>
        </Button>
        <Button asChild variant="outline">
          <a href={code} target="_blank" rel="noreferrer">
            <Github /> View code and SQL
          </a>
        </Button>
      </div>
    </>
  );
}

export function Block({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <section className="border-t py-12">
      <h2 className="text-2xl font-extrabold tracking-tight">{title}</h2>
      <p className="mt-2 max-w-[62ch] leading-relaxed text-muted-foreground">{intro}</p>
      <div className="mt-8">{children}</div>
    </section>
  );
}
