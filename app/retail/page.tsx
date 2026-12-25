import type { Metadata } from "next";
import { Contact, EducationList, ExperienceList, Hero, Row, SiteFooter, SkillTable } from "@/components/profile-sections";
import { SiteHeader } from "@/components/site-header";
import { facts, retail, retailExperience, shiftSkills } from "@/data/retail";

const title = "Aman Chhetri | Retail and fresh food, Sydney";
const description = "Meat assistant at Harris Farm Markets, available across Sydney for casual and part-time retail work.";

export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website" } };

export default function RetailPage() {
  return (
    <div data-track="retail">
      <SiteHeader track="retail" />
      <main id="top">
        <Hero title="I look after customers and the stock behind the counter." intro={retail.intro} resume={retail.resume} resumeLabel="Download retail resume" facts={facts} />

        <Row id="experience" title="Experience">
          <ExperienceList jobs={retailExperience} />
        </Row>

        <Row id="skills" title="What I do on shift">
          <SkillTable skills={shiftSkills} />
        </Row>

        <Row id="education" title="Education">
          <EducationList />
        </Row>

        <Contact title="Need someone on the floor?" text="Email is the quickest way to reach me. References are available on request." />
      </main>
      <SiteFooter />
    </div>
  );
}
