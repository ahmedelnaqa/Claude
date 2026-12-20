// A fictional sample resume, shown on the landing page and labelled as a sample.
// Each pair is one line of the original, the same line in Australian format, and
// the rule that changed it. No numbers are added in the "after" text, on purpose:
// the converter never invents a metric.

export type RewritePair = {
  before: string;
  after: string;
  rule: string;
};

export const SAMPLE_PAIRS: RewritePair[] = [
  {
    before: "Date of birth: 14/02/1992 · Married · Photo attached",
    after: "Parramatta NSW  |  0400 000 000  |  priya.r@example.com",
    rule: "Personal details removed",
  },
  {
    before: "(work rights not mentioned)",
    after: "Permanent resident with full work rights",
    rule: "Work rights stated",
  },
  {
    before: "Objective: Seeking a challenging position where I can grow",
    after: "Accountant working in accounts payable and month-end close since 2019",
    rule: "Objective becomes a summary",
  },
  {
    before: "Responsible for managing accounts payable for the organization",
    after: "Managed accounts payable for the organisation",
    rule: "Verb first, Australian spelling",
  },
  {
    before: "Worked 2019-current at Harbour Logistics",
    after: "Harbour Logistics, Sydney NSW  ·  Mar 2019 – Present",
    rule: "Dates as month and year",
  },
  {
    before: "Barista, Café Rio (weekends)",
    after: "Barista (Casual), Café Rio",
    rule: "Casual role marked",
  },
  {
    before: "References: Tom Baker, ph 0400 111 222",
    after: "Referees available on request",
    rule: "Referees on request",
  },
];
