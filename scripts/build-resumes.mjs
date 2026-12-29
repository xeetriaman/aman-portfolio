// Writes both resume PDFs from data/profile.ts and data/retail.ts.
// Runs before every build, so a project added to the site is on the next resume download.
import assert from "node:assert/strict";
import { createWriteStream } from "node:fs";
import { finished } from "node:stream/promises";
import PDFDocument from "pdfkit";
import { education, experience, profile, projects, skills } from "../data/profile.ts";
import { facts, retail, retailExperience, shiftSkills } from "../data/retail.ts";

const PHONE = "0452 539 795";
const SITE = "aman-portfolio-rouge-nine.vercel.app";
const MARGIN = 40;
const CREATED = new Date("2026-12-27T00:00:00Z");
const INK = "#14181f";
const MUTED = "#4a5160";

// The built-in PDF fonts only cover Latin text, so swap or drop anything outside it.
const plain = (text) =>
  text.replace(/→/g, "to").replace(/≥/g, "at least ").replace(/≤/g, "at most ").replace(/−/g, "-").replace(/[^\x20-\x7E\xA0-\xFF–—‘’“”•…€™]/g, "");

/** A one-column, real-text layout that applicant tracking systems can read. */
function startPdf(title, accent, scale = 1) {
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 34, bottom: 30, left: MARGIN, right: MARGIN },
    bufferPages: true,
    // A fixed date keeps the file identical until the content changes.
    info: { Title: title, Author: profile.name, CreationDate: CREATED },
  });
  const width = doc.page.width - MARGIN * 2;
  const font = (bold, size, color = INK) => doc.font(bold ? "Helvetica-Bold" : "Helvetica").fontSize(size * scale).fillColor(color);

  return {
    doc,
    header(headline, links = []) {
      font(true, 23).text(profile.name);
      font(true, 10.5, accent).text(plain(headline), { lineGap: 3 });
      const contact = [["Hurstville, NSW"], [PHONE, `tel:${PHONE.replace(/ /g, "")}`], [profile.email, `mailto:${profile.email}`]];
      for (const line of [contact, links]) {
        line.forEach(([label, link], i) => {
          const last = i === line.length - 1;
          font(false, 9, MUTED).text(label, { link: link ?? null, continued: !last, lineGap: 1.5 });
          if (!last) doc.text("  |  ", { link: null, continued: true });
        });
      }
    },
    heading(text) {
      doc.moveDown(0.7);
      font(true, 11, accent).text(text);
      const y = doc.y + 1;
      doc.moveTo(MARGIN, y).lineTo(MARGIN + width, y).lineWidth(0.7).strokeColor(accent).stroke();
      doc.y = y + 4.5;
    },
    text: (text) => font(false, 9.3).text(plain(text), { lineGap: 1.3 }),
    pair(label, text) {
      font(true, 9.3).text(plain(`${label}: `), { continued: true, lineGap: 1.3 });
      font(false, 9.3).text(plain(text));
    },
    // Employer and date follow the title in one run of text, so a parser cannot separate them.
    row(title, ...details) {
      font(true, 9.8).text(plain(title), MARGIN, doc.y, { continued: details.length > 0, lineGap: 1 });
      if (details.length) font(false, 9, MUTED).text(plain(` | ${details.join(" | ")}`));
    },
    note: (text) => font(false, 9, MUTED).text(plain(text), { lineGap: 1 }),
    bullet(text) {
      const y = doc.y;
      font(false, 9.3).text("•", MARGIN + 3, y, { lineBreak: false });
      font(false, 9.3).text(plain(text), MARGIN + 13, y, { width: width - 13, lineGap: 1.1 });
      doc.x = MARGIN;
    },
    gap: () => doc.moveDown(0.25),
  };
}

const results = projects.filter((p) => p.result);
const dataProjects = [...results.filter((p) => p.featured), ...results.filter((p) => !p.featured)];

function addExperience(pdf, jobs) {
  pdf.heading("Experience");
  jobs.forEach((job, i) => {
    if (i) pdf.gap();
    pdf.row(job.title, job.org, job.when);
    for (const point of job.points) pdf.bullet(point);
  });
}

function dataResume(full, brief) {
  const pdf = startPdf("Aman Chhetri, data resume", "#1f3f8f");
  pdf.header(profile.headline, [
    ["linkedin.com/in/amanchhetri7", profile.linkedin],
    ["github.com/xeetriaman", profile.github],
    [SITE, `https://${SITE}`],
  ]);
  pdf.heading("Summary");
  pdf.text(profile.resumeSummary);
  pdf.heading("Skills");
  for (const s of skills) pdf.pair(s.group, s.items.join(", "));
  pdf.heading("Projects");
  dataProjects.slice(0, full).forEach((p, i) => {
    if (i) pdf.gap();
    pdf.row(p.title);
    pdf.note(p.stack.join(", "));
    for (const b of p.resume ?? [p.summary]) pdf.bullet(b);
  });
  const others = dataProjects.slice(full, full + brief);
  if (others.length) {
    pdf.gap();
    pdf.row("More projects");
  }
  for (const p of others) pdf.bullet(`${p.title}: ${p.result.value} ${p.result.label}.`);
  addExperience(pdf, experience);
  pdf.heading("Education");
  for (const e of education) {
    pdf.row(e.degree, e.school, e.when);
    if (e.units) pdf.note(`Units include ${e.units}`);
  }
  pdf.heading("Availability");
  pdf.text(profile.availability);
  return pdf.doc;
}

function retailResume() {
  const pdf = startPdf("Aman Chhetri, retail resume", "#1c6b45", 1.25);
  pdf.header(retail.headline);
  pdf.heading("Summary");
  pdf.text(retail.resumeSummary);
  pdf.heading("Availability");
  for (const f of facts.filter((f) => f.label !== "Now")) pdf.pair(f.label, f.value);
  addExperience(pdf, retailExperience);
  pdf.heading("Skills");
  for (const s of shiftSkills) pdf.pair(s.group, s.items.join(", "));
  pdf.heading("Education");
  const [current] = education;
  pdf.row(current.degree, current.school, current.when);
  return pdf.doc;
}

const pages = (doc) => doc.bufferedPageRange().count;

async function save(doc, file) {
  assert.equal(pages(doc), 1, `${file} runs past one page`);
  const out = createWriteStream(new URL(`../public${file}`, import.meta.url));
  doc.pipe(out);
  doc.end();
  await finished(out);
  console.log(`Wrote public${file}`);
}

// Featured then newest projects in full, then as many others as fit on the page, a line each.
const layouts = [3, 2, 1].flatMap((full) => [5, 4, 3, 2].map((brief) => [full, brief])).concat([[1, 1], [1, 0]]);
const fit = layouts.find(([full, brief]) => pages(dataResume(full, brief)) === 1);
assert(fit, "The data resume does not fit on one page even with one project");
console.log(`Data resume: ${fit[0]} projects in full, up to ${fit[1]} in brief`);

await save(dataResume(...fit), profile.resume);
await save(retailResume(), retail.resume);
