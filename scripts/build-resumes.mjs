// Writes both resume PDFs from data/profile.ts and data/retail.ts.
// Runs before every build, so a project added to the site is on the next resume download.
import assert from "node:assert/strict";
import { createWriteStream } from "node:fs";
import { finished } from "node:stream/promises";
import PDFDocument from "pdfkit";
import { certifications, education, experience, profile, projects, skills } from "../data/profile.ts";
import { facts, retail, retailExperience, shiftSkills } from "../data/retail.ts";

const PHONE = "0452 539 795";
const SITE = "aman-portfolio-rouge-nine.vercel.app";
const MARGIN = 40;
const CREATED = new Date("2026-12-26T00:00:00Z");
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
    header(headline, links) {
      font(true, 21).text(profile.name, { characterSpacing: -0.3 });
      font(true, 10.5, accent).text(plain(headline), { lineGap: 2 });
      font(false, 9, MUTED).text(plain(`Hurstville, NSW  |  ${PHONE}  |  ${profile.email}`), { lineGap: 1 });
      if (links) font(false, 9, MUTED).text(plain(links));
    },
    heading(text) {
      doc.moveDown(0.65);
      font(true, 10.5, accent).text(text);
      const y = doc.y + 1.5;
      doc.moveTo(MARGIN, y).lineTo(MARGIN + width, y).lineWidth(0.6).strokeColor("#c5cad4").stroke();
      doc.y = y + 4;
    },
    text: (text) => font(false, 9.2).text(plain(text), { lineGap: 1.1 }),
    pair(label, text) {
      font(true, 9.2).text(plain(`${label}: `), { continued: true, lineGap: 1.1 });
      font(false, 9.2).text(plain(text));
    },
    row(title, sub, when = "") {
      const y = doc.y + 2;
      const whenWidth = when ? doc.font("Helvetica").fontSize(9 * scale).widthOfString(plain(when)) : 0;
      if (when) font(false, 9, MUTED).text(plain(when), MARGIN, y, { width, align: "right" });
      font(true, 9.6).text(plain(title), MARGIN, y, { width: width - whenWidth - 12, continued: Boolean(sub) });
      if (sub) font(false, 9.2, MUTED).text(plain(`  ${sub}`));
      doc.moveDown(0.1);
    },
    bullet(text) {
      const y = doc.y;
      font(false, 9.2).text("•", MARGIN + 3, y, { lineBreak: false });
      font(false, 9.2).text(plain(text), MARGIN + 13, y, { width: width - 13, lineGap: 1 });
      doc.x = MARGIN;
      doc.moveDown(0.08);
    },
  };
}

const dataProjects = projects.filter((p) => p.result);
const apps = projects.filter((p) => !p.result);

function dataResume(full, brief) {
  const pdf = startPdf("Aman Chhetri, data resume", "#1f45c4");
  pdf.header(profile.headline, `linkedin.com/in/amanchhetri7  |  github.com/xeetriaman  |  ${SITE}`);
  pdf.heading("Summary");
  pdf.text(profile.resumeSummary);
  pdf.heading("Skills");
  for (const s of skills) pdf.pair(s.group, s.items.join(", "));
  pdf.heading("Recent projects");
  for (const p of dataProjects.slice(0, full)) {
    pdf.row(p.title, "");
    for (const b of p.resume ?? [p.summary]) pdf.bullet(b);
  }
  const earlier = dataProjects.slice(full, full + brief);
  if (earlier.length) {
    pdf.row("Earlier projects", `all live at ${SITE}`);
    for (const p of earlier) pdf.bullet(`${p.title}: ${p.result.value} ${p.result.label}.`);
  }
  if (apps.length) pdf.bullet(`Full-stack apps: ${apps.map((a) => a.title).join(", ")} (${apps[0].stack.join(", ")}).`);
  pdf.heading("Experience");
  for (const job of experience) {
    pdf.row(job.title, job.org, job.when);
    for (const point of job.points) pdf.bullet(point);
  }
  pdf.heading("Education");
  for (const e of education) pdf.row(e.degree, e.school, e.when);
  pdf.heading("Certifications");
  pdf.text([...certifications, "PTE Academic, score 81"].join("  |  "));
  return pdf.doc;
}

function retailResume() {
  const pdf = startPdf("Aman Chhetri, retail resume", "#1c6b45", 1.14);
  pdf.header(retail.headline);
  pdf.heading("Summary");
  pdf.text(retail.resumeSummary);
  pdf.heading("Availability");
  for (const f of facts.filter((f) => f.label !== "Now")) pdf.pair(f.label, f.value);
  pdf.heading("Experience");
  for (const job of retailExperience) {
    pdf.row(job.title, job.org, job.when);
    for (const point of job.points) pdf.bullet(point);
  }
  pdf.heading("Skills");
  for (const s of shiftSkills) pdf.pair(s.group, s.items.join(", "));
  pdf.heading("Education");
  for (const e of education) pdf.row(e.degree, e.school, e.when);
  pdf.heading("References");
  pdf.text("Available on request.");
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

// Newest projects in full, then as many older ones as fit on the page, a line each.
const layouts = [3, 2, 1].flatMap((full) => [6, 5, 4].map((brief) => [full, brief])).concat([[2, 2], [1, 2], [1, 0]]);
const fit = layouts.find(([full, brief]) => pages(dataResume(full, brief)) === 1);
assert(fit, "The data resume does not fit on one page even with one project");
console.log(`Data resume: ${fit[0]} projects in full, up to ${fit[1]} in brief`);

await save(dataResume(...fit), profile.resume);
await save(retailResume(), retail.resume);
