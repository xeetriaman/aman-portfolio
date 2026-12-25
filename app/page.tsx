import { ProjectRow } from "@/components/project-row";
import { Contact, EducationList, ExperienceList, Hero, Row, SiteFooter, SkillTable } from "@/components/profile-sections";
import { SiteHeader } from "@/components/site-header";
import { certifications, experience, profile, projects, skills, strengths } from "@/data/profile";

const dataProjects = projects.filter((p) => p.result);
const apps = projects.filter((p) => !p.result);

const facts = [
  { label: "Studying", value: "Master of Data Science, Macquarie University" },
  { label: "Works with", value: "Python, SQL, R and React" },
  { label: "Looking for", value: "Internships and entry-level data roles" },
  { label: "Based in", value: profile.location },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <Hero title="I analyse data and build the apps that show it." intro={profile.lede} resume={profile.resume} resumeLabel="Download data resume" facts={facts} />

        <section className="border-t pt-16">
          <div className="container">
            <h2 id="projects" className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              What the data said
            </h2>
            <p className="mt-3 max-w-[60ch] text-muted-foreground">
              {dataProjects.length} projects on public data, newest first. Each opens a live dashboard with the code behind it.
            </p>
            <ul className="mt-8 divide-y border-t">
              {dataProjects.map((p) => (
                <ProjectRow key={p.title} project={p} />
              ))}
            </ul>
          </div>
        </section>

        <Row id="apps" title="Web apps">
          <ul className="grid gap-10 sm:grid-cols-2">
            {apps.map((p) => (
              <li key={p.title}>
                <h3 className="text-lg font-bold">{p.title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted-foreground">{p.summary}</p>
                <p className="mt-2 flex flex-wrap gap-x-5 text-sm font-semibold text-primary">
                  {p.links?.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="py-2 underline-offset-4 hover:underline">
                      {l.label}
                    </a>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </Row>

        <Row id="what-i-do" title="What I can do for your team">
          <ul className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {strengths.map((s) => (
              <li key={s.title}>
                <h3 className="text-lg font-bold">{s.title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted-foreground">{s.text}</p>
                <a href={s.proof.href} className="mt-1 inline-block py-2 text-[15px] font-semibold text-primary underline-offset-4 hover:underline">
                  {s.proof.label}
                </a>
              </li>
            ))}
          </ul>
        </Row>

        <Row id="experience" title="Experience">
          <ExperienceList jobs={experience} />
        </Row>

        <Row id="skills" title="Skills">
          <SkillTable skills={skills} />
        </Row>

        <Row id="education" title="Education">
          <EducationList />
          <h3 className="mt-10 text-lg font-bold">Certifications</h3>
          <ul className="mt-2 space-y-1.5 text-muted-foreground">
            {certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Row>

        <Contact title="Hiring for a data or developer role?" text="Email is the quickest way to reach me. I'm based in Hurstville, Sydney." showLinks />
      </main>
      <SiteFooter />
    </>
  );
}
