"use client";

import type { ResumeData, Role } from "@/lib/resume-schema";
import { LinesField, Section, SmallButton, TextArea, TextField } from "./fields";

type Mutate = (fn: (draft: ResumeData) => void) => void;

const EMPLOYMENT_TYPES: Role["employmentType"][] = [
  "full-time",
  "part-time",
  "casual",
  "contract",
  "internship",
  "volunteer",
];

const emptyRole = (type: Role["employmentType"] = "full-time"): Role => ({
  title: "",
  employmentType: type,
  organisation: "",
  location: "",
  startDate: "",
  endDate: "",
  bullets: [],
});

function RolesEditor({
  title,
  roles,
  mutate,
  pick,
  defaultType,
}: {
  title: string;
  roles: Role[];
  mutate: Mutate;
  pick: (d: ResumeData) => Role[];
  defaultType?: Role["employmentType"];
}) {
  return (
    <Section
      title={title}
      action={<SmallButton onClick={() => mutate((d) => void pick(d).push(emptyRole(defaultType)))}>Add role</SmallButton>}
    >
      {roles.length === 0 ? <p className="text-sm text-[var(--muted)]">Nothing here yet.</p> : null}
      {roles.map((role, i) => (
        <div key={i} className="rounded-xl border border-[var(--line)] p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label="Job title" value={role.title} onChange={(v) => mutate((d) => void (pick(d)[i].title = v))} />
            <div>
              <label className="field-label" htmlFor={`${title}-type-${i}`}>
                Type
              </label>
              <select
                id={`${title}-type-${i}`}
                className="field-input"
                value={role.employmentType}
                onChange={(e) =>
                  mutate((d) => void (pick(d)[i].employmentType = e.target.value as Role["employmentType"]))
                }
              >
                {EMPLOYMENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <TextField
              label="Organisation"
              value={role.organisation}
              onChange={(v) => mutate((d) => void (pick(d)[i].organisation = v))}
            />
            <TextField label="Location" value={role.location} onChange={(v) => mutate((d) => void (pick(d)[i].location = v))} />
            <TextField
              label="Start"
              placeholder="Mar 2021"
              value={role.startDate}
              highlight={!role.startDate.trim()}
              onChange={(v) => mutate((d) => void (pick(d)[i].startDate = v))}
            />
            <TextField
              label="End"
              placeholder="Present"
              value={role.endDate}
              highlight={!role.endDate.trim()}
              onChange={(v) => mutate((d) => void (pick(d)[i].endDate = v))}
            />
          </div>
          <div className="mt-3">
            <LinesField
              label="Achievements and duties"
              rows={5}
              value={role.bullets}
              onChange={(v) => mutate((d) => void (pick(d)[i].bullets = v))}
            />
          </div>
          <div className="mt-3 flex justify-end">
            <SmallButton tone="danger" onClick={() => mutate((d) => void pick(d).splice(i, 1))}>
              Remove role
            </SmallButton>
          </div>
        </div>
      ))}
    </Section>
  );
}

export function ResumeEditor({ resume, mutate }: { resume: ResumeData; mutate: Mutate }) {
  const h = resume.header;
  return (
    <div className="space-y-6">
      <Section title="Contact details">
        <div className="grid gap-3 sm:grid-cols-2">
          <TextField label="Full name" value={h.name} highlight={!h.name.trim()} onChange={(v) => mutate((d) => void (d.header.name = v))} />
          <TextField
            label="Headline (target job title)"
            value={h.headline}
            onChange={(v) => mutate((d) => void (d.header.headline = v))}
          />
          <TextField label="Phone" value={h.phone} highlight={!h.phone.trim()} onChange={(v) => mutate((d) => void (d.header.phone = v))} />
          <TextField label="Email" value={h.email} highlight={!h.email.trim()} onChange={(v) => mutate((d) => void (d.header.email = v))} />
          <TextField
            label="Location"
            placeholder="Parramatta NSW"
            value={h.location}
            highlight={!h.location.trim()}
            onChange={(v) => mutate((d) => void (d.header.location = v))}
            className="sm:col-span-2"
          />
        </div>
        <div className="space-y-2">
          <p className="field-label">Links (LinkedIn, portfolio, GitHub)</p>
          {h.links.map((link, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]">
              <input
                aria-label="Link text"
                className="field-input"
                placeholder="linkedin.com/in/your-name"
                value={link.label}
                onChange={(e) => mutate((d) => void (d.header.links[i].label = e.target.value))}
              />
              <input
                aria-label="Link address"
                className="field-input"
                placeholder="https://www.linkedin.com/in/your-name"
                value={link.url}
                onChange={(e) => mutate((d) => void (d.header.links[i].url = e.target.value))}
              />
              <SmallButton tone="danger" onClick={() => mutate((d) => void d.header.links.splice(i, 1))}>
                Remove
              </SmallButton>
            </div>
          ))}
          <SmallButton onClick={() => mutate((d) => void d.header.links.push({ label: "", url: "" }))}>Add link</SmallButton>
        </div>
      </Section>

      <Section title="Work rights">
        <TextField
          label="Work rights line"
          placeholder="Australian citizen"
          value={resume.workRights}
          highlight={!resume.workRights.trim()}
          onChange={(v) => mutate((d) => void (d.workRights = v))}
        />
        <div className="flex flex-wrap gap-2">
          {[
            "Australian citizen",
            "Permanent resident",
            "Full work rights",
            "Australian citizen, holding a valid driver licence",
          ].map((opt) => (
            <SmallButton key={opt} onClick={() => mutate((d) => void (d.workRights = opt))}>
              {opt}
            </SmallButton>
          ))}
        </div>
      </Section>

      <Section title="Professional summary">
        <TextArea label="Summary" rows={5} value={resume.summary} onChange={(v) => mutate((d) => void (d.summary = v))} />
      </Section>

      <Section title="Core skills">
        <LinesField label="Skills" rows={6} value={resume.coreSkills} onChange={(v) => mutate((d) => void (d.coreSkills = v))} />
      </Section>

      <RolesEditor title="Professional experience" roles={resume.experience} mutate={mutate} pick={(d) => d.experience} />

      <Section
        title="Education"
        action={
          <SmallButton
            onClick={() =>
              mutate((d) =>
                void d.education.push({ qualification: "", institution: "", location: "", startDate: "", endDate: "", details: [] }),
              )
            }
          >
            Add
          </SmallButton>
        }
      >
        {resume.education.map((e, i) => (
          <div key={i} className="rounded-xl border border-[var(--line)] p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label="Qualification" value={e.qualification} onChange={(v) => mutate((d) => void (d.education[i].qualification = v))} />
              <TextField label="Institution" value={e.institution} onChange={(v) => mutate((d) => void (d.education[i].institution = v))} />
              <TextField label="Start" value={e.startDate} onChange={(v) => mutate((d) => void (d.education[i].startDate = v))} />
              <TextField label="End" value={e.endDate} onChange={(v) => mutate((d) => void (d.education[i].endDate = v))} />
            </div>
            <div className="mt-3">
              <LinesField label="Details" rows={2} value={e.details} onChange={(v) => mutate((d) => void (d.education[i].details = v))} />
            </div>
            <div className="mt-3 flex justify-end">
              <SmallButton tone="danger" onClick={() => mutate((d) => void d.education.splice(i, 1))}>
                Remove
              </SmallButton>
            </div>
          </div>
        ))}
      </Section>

      <Section
        title="Certifications and training"
        action={<SmallButton onClick={() => mutate((d) => void d.certifications.push({ name: "", issuer: "", date: "" }))}>Add</SmallButton>}
      >
        {resume.certifications.map((c, i) => (
          <div key={i} className="grid items-end gap-2 sm:grid-cols-[1.4fr_1fr_0.7fr_auto]">
            <TextField label="Name" value={c.name} onChange={(v) => mutate((d) => void (d.certifications[i].name = v))} />
            <TextField label="Issuer" value={c.issuer} onChange={(v) => mutate((d) => void (d.certifications[i].issuer = v))} />
            <TextField label="Date" value={c.date} onChange={(v) => mutate((d) => void (d.certifications[i].date = v))} />
            <SmallButton tone="danger" onClick={() => mutate((d) => void d.certifications.splice(i, 1))}>
              Remove
            </SmallButton>
          </div>
        ))}
      </Section>

      <Section
        title="Technical skills"
        action={<SmallButton onClick={() => mutate((d) => void d.technicalSkills.push({ category: "", items: [] }))}>Add group</SmallButton>}
      >
        {resume.technicalSkills.map((g, i) => (
          <div key={i} className="grid items-end gap-2 sm:grid-cols-[0.8fr_2fr_auto]">
            <TextField label="Category" value={g.category} onChange={(v) => mutate((d) => void (d.technicalSkills[i].category = v))} />
            <TextField
              label="Items (comma separated)"
              value={g.items.join(", ")}
              onChange={(v) => mutate((d) => void (d.technicalSkills[i].items = v.split(",").map((x) => x.trimStart())))}
            />
            <SmallButton tone="danger" onClick={() => mutate((d) => void d.technicalSkills.splice(i, 1))}>
              Remove
            </SmallButton>
          </div>
        ))}
      </Section>

      <RolesEditor
        title="Additional experience"
        roles={resume.additionalExperience}
        mutate={mutate}
        pick={(d) => d.additionalExperience}
      />

      <Section
        title="Projects"
        action={<SmallButton onClick={() => mutate((d) => void d.projects.push({ name: "", description: "", bullets: [] }))}>Add</SmallButton>}
      >
        {resume.projects.map((p, i) => (
          <div key={i} className="space-y-3 rounded-xl border border-[var(--line)] p-4">
            <TextField label="Project name" value={p.name} onChange={(v) => mutate((d) => void (d.projects[i].name = v))} />
            <TextArea label="Description" rows={2} value={p.description} onChange={(v) => mutate((d) => void (d.projects[i].description = v))} />
            <LinesField label="Highlights" rows={3} value={p.bullets} onChange={(v) => mutate((d) => void (d.projects[i].bullets = v))} />
            <div className="flex justify-end">
              <SmallButton tone="danger" onClick={() => mutate((d) => void d.projects.splice(i, 1))}>
                Remove
              </SmallButton>
            </div>
          </div>
        ))}
      </Section>

      <RolesEditor
        title="Volunteering"
        roles={resume.volunteering}
        mutate={mutate}
        pick={(d) => d.volunteering}
        defaultType="volunteer"
      />

      <Section title="Referees">
        <TextField label="Referees" value={resume.referees} onChange={(v) => mutate((d) => void (d.referees = v))} />
      </Section>
    </div>
  );
}
