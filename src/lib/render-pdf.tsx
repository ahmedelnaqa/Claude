import { Document, Font, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { ReactNode } from "react";
import type { ResumeData, Role } from "./resume-schema";
import {
  COLOURS,
  cleanList,
  contactItems,
  dateRange,
  hasRoles,
  joinNonEmpty,
  roleTitle,
} from "./format";

// 1 cm = 28.35 pt. Helvetica is built into PDF viewers and reads like Arial,
// which keeps the text real and ATS-readable without bundling a font file.
const CM = 28.35;

// Never split words with hyphens: a hyphenated word is harder for ATS to read.
Font.registerHyphenationCallback((word) => [word]);

const c = (hex: string) => `#${hex}`;

const s = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10.5,
    lineHeight: 1.3,
    color: c(COLOURS.text),
    paddingTop: 1.2 * CM,
    paddingBottom: 1.6 * CM,
    paddingHorizontal: 1.7 * CM,
  },
  name: { fontFamily: "Helvetica-Bold", fontSize: 20, lineHeight: 1.2, color: c(COLOURS.heading), marginBottom: 3 },
  headline: { fontSize: 12, color: c(COLOURS.muted), marginBottom: 4 },
  contact: { marginBottom: 2 },
  sep: { color: c(COLOURS.muted) },
  link: { color: c(COLOURS.link), textDecoration: "none" },
  workRights: { marginBottom: 4 },
  heading: {
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
    color: c(COLOURS.heading),
    borderBottomWidth: 0.75,
    borderBottomColor: c(COLOURS.heading),
    paddingBottom: 1,
    marginTop: 10,
    marginBottom: 4,
  },
  justified: { textAlign: "justify" },
  titleRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 6 },
  title: { fontFamily: "Helvetica-Bold", flex: 1, paddingRight: 8 },
  date: { textAlign: "right" },
  sub: { fontFamily: "Helvetica-Oblique", color: c(COLOURS.muted), marginBottom: 2 },
  bulletRow: { flexDirection: "row", marginBottom: 2, paddingLeft: 4 },
  bulletDot: { width: 10 },
  bulletText: { flex: 1 },
  bold: { fontFamily: "Helvetica-Bold" },
  footer: {
    position: "absolute",
    bottom: 0.7 * CM,
    left: 1.7 * CM,
    right: 1.7 * CM,
    fontSize: 8,
    color: c(COLOURS.muted),
    textAlign: "right",
  },
});

function Heading({ children }: { children: string }) {
  return (
    <Text style={s.heading} minPresenceAhead={30}>
      {children}
    </Text>
  );
}

function Bullet({ children }: { children: ReactNode }) {
  return (
    <View style={s.bulletRow} wrap={false}>
      <Text style={s.bulletDot}>•</Text>
      <Text style={s.bulletText}>{children}</Text>
    </View>
  );
}

function TitleRow({ title, date }: { title: string; date: string }) {
  return (
    <View style={s.titleRow} minPresenceAhead={24}>
      <Text style={s.title}>{title}</Text>
      {date ? <Text style={s.date}>{date}</Text> : null}
    </View>
  );
}

function RoleBlock({ role }: { role: Role }) {
  const sub = joinNonEmpty([role.organisation, role.location]);
  return (
    <View>
      <TitleRow title={roleTitle(role)} date={dateRange(role.startDate, role.endDate)} />
      {sub ? <Text style={s.sub}>{sub}</Text> : null}
      {cleanList(role.bullets).map((b, i) => (
        <Bullet key={i}>{b}</Bullet>
      ))}
    </View>
  );
}

function RolesSection({ title, roles }: { title: string; roles: Role[] }) {
  if (!hasRoles(roles)) return null;
  return (
    <View>
      <Heading>{title}</Heading>
      {roles.map((r, i) => (
        <RoleBlock key={i} role={r} />
      ))}
    </View>
  );
}

function ResumePdf({ data }: { data: ResumeData }) {
  const h = data.header;
  const name = h.name.trim() || "Resume";
  const contact = contactItems(data);
  const core = cleanList(data.coreSkills);
  const education = data.education.filter((e) => e.qualification.trim() || e.institution.trim());
  const certs = data.certifications.filter((x) => x.name.trim());
  const tech = data.technicalSkills.filter((g) => cleanList(g.items).length);
  const projects = data.projects.filter((p) => p.name.trim());

  return (
    <Document title={`${name} Resume`} author={name}>
      <Page size="A4" style={s.page}>
        <Text style={s.name}>{name}</Text>
        {h.headline.trim() ? <Text style={s.headline}>{h.headline}</Text> : null}

        {contact.length ? (
          <Text style={s.contact}>
            {contact.map((item, i) => (
              <Text key={i}>
                {i > 0 ? <Text style={s.sep}>{"  |  "}</Text> : null}
                {item.href ? (
                  <Link src={item.href} style={s.link}>
                    {item.text}
                  </Link>
                ) : (
                  item.text
                )}
              </Text>
            ))}
          </Text>
        ) : null}
        {data.workRights.trim() ? <Text style={s.workRights}>{data.workRights}</Text> : null}

        {data.summary.trim() ? (
          <View>
            <Heading>Professional Summary</Heading>
            <Text style={s.justified}>{data.summary}</Text>
          </View>
        ) : null}

        {core.length ? (
          <View>
            <Heading>Core Skills</Heading>
            {core.map((k, i) => (
              <Bullet key={i}>{k}</Bullet>
            ))}
          </View>
        ) : null}

        <RolesSection title="Professional Experience" roles={data.experience} />

        {education.length ? (
          <View>
            <Heading>Education</Heading>
            {education.map((e, i) => {
              const sub = joinNonEmpty([e.institution, e.location]);
              return (
                <View key={i}>
                  <TitleRow title={e.qualification} date={dateRange(e.startDate, e.endDate)} />
                  {sub ? <Text style={s.sub}>{sub}</Text> : null}
                  {cleanList(e.details).map((d, j) => (
                    <Bullet key={j}>{d}</Bullet>
                  ))}
                </View>
              );
            })}
          </View>
        ) : null}

        {certs.length ? (
          <View>
            <Heading>Certifications and Training</Heading>
            {certs.map((x, i) => (
              <TitleRow key={i} title={joinNonEmpty([x.name, x.issuer])} date={x.date.trim()} />
            ))}
          </View>
        ) : null}

        {tech.length ? (
          <View>
            <Heading>Technical Skills</Heading>
            {tech.map((g, i) => (
              <Bullet key={i}>
                {g.category.trim() ? <Text style={s.bold}>{`${g.category}: `}</Text> : null}
                {cleanList(g.items).join(", ")}
              </Bullet>
            ))}
          </View>
        ) : null}

        <RolesSection title="Additional Experience" roles={data.additionalExperience} />

        {projects.length ? (
          <View>
            <Heading>Projects</Heading>
            {projects.map((p, i) => (
              <View key={i}>
                <TitleRow title={p.name} date="" />
                {p.description.trim() ? <Text>{p.description}</Text> : null}
                {cleanList(p.bullets).map((b, j) => (
                  <Bullet key={j}>{b}</Bullet>
                ))}
              </View>
            ))}
          </View>
        ) : null}

        <RolesSection title="Volunteering" roles={data.volunteering} />

        {data.referees.trim() ? (
          <View>
            <Heading>Referees</Heading>
            <Text>{data.referees}</Text>
          </View>
        ) : null}

        {/* Name and page numbers only once the resume runs past one page. */}
        <Text
          style={s.footer}
          fixed
          render={({ pageNumber, totalPages }) =>
            totalPages > 1 ? `${name}  |  Page ${pageNumber} of ${totalPages}` : ""
          }
        />
      </Page>
    </Document>
  );
}

export async function renderPdf(data: ResumeData): Promise<Buffer> {
  return renderToBuffer(<ResumePdf data={data} />);
}
