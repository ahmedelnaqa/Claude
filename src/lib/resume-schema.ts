import { z } from "zod";

// One schema is shared by the Claude call (structured output), the review form
// and the DOCX/PDF renderers. Fields Claude cannot fill are empty strings or
// empty arrays, never invented values. Structured outputs work best without
// optional fields, so every field is required.

export const LinkSchema = z.object({
  label: z.string().describe("Short display text, e.g. linkedin.com/in/jane-doe"),
  url: z.string().describe("Full URL taken from the source resume. Empty if none."),
});

export const HeaderSchema = z.object({
  name: z.string(),
  headline: z.string().describe("Target job title, e.g. Senior Accountant"),
  phone: z.string(),
  email: z.string(),
  location: z.string().describe("Suburb and state, e.g. Parramatta NSW"),
  links: z.array(LinkSchema),
});

export const EmploymentType = z.enum([
  "full-time",
  "part-time",
  "casual",
  "contract",
  "internship",
  "volunteer",
]);

export const RoleSchema = z.object({
  title: z.string(),
  employmentType: EmploymentType,
  organisation: z.string(),
  location: z.string(),
  startDate: z.string().describe("Month and year, e.g. Mar 2021. Empty if unknown."),
  endDate: z.string().describe("Month and year, or Present. Empty if unknown."),
  bullets: z.array(z.string()),
});

export const EducationSchema = z.object({
  qualification: z.string(),
  institution: z.string(),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  details: z.array(z.string()),
});

export const CertificationSchema = z.object({
  name: z.string(),
  issuer: z.string(),
  date: z.string(),
});

export const SkillGroupSchema = z.object({
  category: z.string(),
  items: z.array(z.string()),
});

export const ProjectSchema = z.object({
  name: z.string(),
  description: z.string(),
  bullets: z.array(z.string()),
});

export const MissingInfoSchema = z.object({
  field: z.string().describe("Which part of the resume this is about, e.g. workRights"),
  question: z.string().describe("A short, plain question to ask the person"),
});

export const ResumeDataSchema = z.object({
  header: HeaderSchema,
  workRights: z
    .string()
    .describe(
      "One line, e.g. Australian citizen, or Permanent resident with full work rights. Empty if the source does not say.",
    ),
  summary: z.string(),
  coreSkills: z.array(z.string()),
  experience: z.array(RoleSchema),
  education: z.array(EducationSchema),
  certifications: z.array(CertificationSchema),
  technicalSkills: z.array(SkillGroupSchema),
  additionalExperience: z.array(RoleSchema),
  projects: z.array(ProjectSchema),
  volunteering: z.array(RoleSchema),
  referees: z.string().describe('Usually "Available on request"'),
  suggestedPages: z
    .number()
    .describe("1 for casual or school leaver, 1 to 2 for graduate, 2 to 3 for experienced"),
  missingInfo: z.array(MissingInfoSchema),
});

export type ResumeData = z.infer<typeof ResumeDataSchema>;
export type Role = z.infer<typeof RoleSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Certification = z.infer<typeof CertificationSchema>;
export type SkillGroup = z.infer<typeof SkillGroupSchema>;
export type Project = z.infer<typeof ProjectSchema>;

export const PageTarget = z.union([z.literal(1), z.literal(2), z.literal(3)]);
export type PageTarget = z.infer<typeof PageTarget>;

export const GenerateRequestSchema = z.object({
  resume: ResumeDataSchema,
  format: z.enum(["docx", "pdf"]),
  pages: PageTarget,
});
