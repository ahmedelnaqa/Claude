import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Footer,
  LevelFormat,
  Packer,
  PageNumber,
  Paragraph,
  Tab,
  TabStopType,
  TextRun,
  type ParagraphChild,
} from "docx";
import type { PageTarget, ResumeData, Role } from "./resume-schema";
import {
  COLOURS,
  cleanList,
  contactItems,
  dateRange,
  hasRoles,
  joinNonEmpty,
  roleTitle,
} from "./format";

// Units: docx sizes are half-points, page measurements are twips (1 cm = 567).
const CM = 567;
const PAGE_WIDTH = 11906; // A4
const PAGE_HEIGHT = 16838;
const MARGIN_SIDE = Math.round(1.7 * CM);
const MARGIN_TOP = Math.round(1.2 * CM);
const MARGIN_BOTTOM = Math.round(1.4 * CM);
const FOOTER_DISTANCE = Math.round(0.8 * CM); // keeps the footer inside printable area
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_SIDE * 2;

const BODY_SIZE = 21; // 10.5 pt
const FONT = "Calibri";

function heading(text: string): Paragraph {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    keepNext: true,
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 6, color: COLOURS.heading, space: 1 },
    },
    children: [new TextRun({ text, bold: true, size: 24, color: COLOURS.heading })],
  });
}

function bullet(text: string): Paragraph {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 40 },
    children: [new TextRun({ text })],
  });
}

/** Bold left text with the date pushed to the right margin by a tab stop. */
function titleWithDate(left: string, date: string): Paragraph {
  const children: ParagraphChild[] = [new TextRun({ text: left, bold: true })];
  if (date) children.push(new TextRun({ children: [new Tab(), date] }));
  return new Paragraph({
    keepNext: true,
    spacing: { before: 120, after: 20 },
    tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
    children,
  });
}

function subLine(text: string): Paragraph | null {
  if (!text.trim()) return null;
  return new Paragraph({
    keepNext: true,
    spacing: { after: 40 },
    children: [new TextRun({ text, italics: true, color: COLOURS.muted })],
  });
}

function roleBlock(role: Role): Paragraph[] {
  const out: Paragraph[] = [titleWithDate(roleTitle(role), dateRange(role.startDate, role.endDate))];
  const sub = subLine(joinNonEmpty([role.organisation, role.location]));
  if (sub) out.push(sub);
  for (const b of cleanList(role.bullets)) out.push(bullet(b));
  return out;
}

function rolesSection(title: string, roles: Role[]): Paragraph[] {
  if (!hasRoles(roles)) return [];
  return [heading(title), ...roles.flatMap(roleBlock)];
}

function headerBlock(data: ResumeData): Paragraph[] {
  const h = data.header;
  const out: Paragraph[] = [
    new Paragraph({
      spacing: { after: 40 },
      children: [new TextRun({ text: h.name || "Your Name", bold: true, size: 40, color: COLOURS.heading })],
    }),
  ];
  if (h.headline.trim()) {
    out.push(
      new Paragraph({
        spacing: { after: 60 },
        children: [new TextRun({ text: h.headline, size: 24, color: COLOURS.muted })],
      }),
    );
  }

  const contact: ParagraphChild[] = [];
  contactItems(data).forEach((item, i) => {
    if (i > 0) contact.push(new TextRun({ text: "  |  ", color: COLOURS.muted }));
    contact.push(
      item.href
        ? new ExternalHyperlink({
            link: item.href,
            children: [new TextRun({ text: item.text, color: COLOURS.link })],
          })
        : new TextRun({ text: item.text }),
    );
  });
  if (contact.length) out.push(new Paragraph({ spacing: { after: 40 }, children: contact }));

  if (data.workRights.trim()) {
    out.push(new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: data.workRights })] }));
  }
  return out;
}

function buildBody(data: ResumeData): Paragraph[] {
  const body: Paragraph[] = [...headerBlock(data)];

  if (data.summary.trim()) {
    body.push(
      heading("Professional Summary"),
      new Paragraph({ alignment: AlignmentType.JUSTIFIED, children: [new TextRun({ text: data.summary })] }),
    );
  }

  const core = cleanList(data.coreSkills);
  if (core.length) {
    body.push(heading("Core Skills"), ...core.map(bullet));
  }

  body.push(...rolesSection("Professional Experience", data.experience));

  const education = data.education.filter((e) => e.qualification.trim() || e.institution.trim());
  if (education.length) {
    body.push(heading("Education"));
    for (const e of education) {
      body.push(titleWithDate(e.qualification, dateRange(e.startDate, e.endDate)));
      const sub = subLine(joinNonEmpty([e.institution, e.location]));
      if (sub) body.push(sub);
      for (const d of cleanList(e.details)) body.push(bullet(d));
    }
  }

  const certs = data.certifications.filter((c) => c.name.trim());
  if (certs.length) {
    body.push(heading("Certifications and Training"));
    for (const c of certs) {
      body.push(titleWithDate(joinNonEmpty([c.name, c.issuer], ", "), c.date.trim()));
    }
  }

  const tech = data.technicalSkills.filter((g) => cleanList(g.items).length);
  if (tech.length) {
    body.push(heading("Technical Skills"));
    for (const g of tech) {
      const children: ParagraphChild[] = [];
      if (g.category.trim()) children.push(new TextRun({ text: `${g.category}: `, bold: true }));
      children.push(new TextRun({ text: cleanList(g.items).join(", ") }));
      body.push(new Paragraph({ numbering: { reference: "bullets", level: 0 }, spacing: { after: 40 }, children }));
    }
  }

  body.push(...rolesSection("Additional Experience", data.additionalExperience));

  const projects = data.projects.filter((p) => p.name.trim());
  if (projects.length) {
    body.push(heading("Projects"));
    for (const p of projects) {
      body.push(titleWithDate(p.name, ""));
      if (p.description.trim()) body.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun(p.description)] }));
      for (const b of cleanList(p.bullets)) body.push(bullet(b));
    }
  }

  body.push(...rolesSection("Volunteering", data.volunteering));

  if (data.referees.trim()) {
    body.push(heading("Referees"), new Paragraph({ children: [new TextRun({ text: data.referees })] }));
  }
  return body;
}

export async function renderDocx(data: ResumeData, pages: PageTarget): Promise<Buffer> {
  const name = data.header.name.trim() || "Resume";

  // The page count isn't known until Word lays the file out, so the footer
  // follows the page target: resumes aimed at 2+ pages get name and page numbers.
  const footers =
    pages >= 2
      ? {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [
                  new TextRun({
                    size: 16,
                    color: COLOURS.muted,
                    children: [`${name}  |  Page `, PageNumber.CURRENT, " of ", PageNumber.TOTAL_PAGES],
                  }),
                ],
              }),
            ],
          }),
        }
      : undefined;

  const doc = new Document({
    creator: name,
    title: `${name} Resume`,
    styles: {
      default: {
        document: { run: { font: FONT, size: BODY_SIZE, color: COLOURS.text } },
      },
    },
    numbering: {
      config: [
        {
          reference: "bullets",
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: "•",
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 360, hanging: 260 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: { width: PAGE_WIDTH, height: PAGE_HEIGHT },
            margin: {
              top: MARGIN_TOP,
              bottom: MARGIN_BOTTOM,
              left: MARGIN_SIDE,
              right: MARGIN_SIDE,
              footer: FOOTER_DISTANCE,
            },
          },
        },
        footers,
        children: buildBody(data),
      },
    ],
  });

  return Packer.toBuffer(doc);
}
