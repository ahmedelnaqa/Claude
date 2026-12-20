# AU Resume Creator

## What this project is

A website that takes an uploaded resume in **PDF or DOCX** format and converts it into a new resume that follows **Australian resume format and style**.

Core flow:
1. User uploads a PDF or DOCX resume.
2. The app extracts the text and structure (contact details, summary, experience, education, skills, referees, etc.).
3. The content is rewritten and restructured to Australian conventions.
4. The user previews the result and downloads it (PDF and/or DOCX).

## Skills to use

Use these skills whenever the work touches resume content or the wording the app produces:

- **`/au-resume-standard:au-resume-standard`**: the source of truth for Australian resume rules (section order, what to include and leave out, ATS-safe layout, clickable links, print-safe formatting). Use it when designing the output template, writing the conversion/rewrite prompts, and reviewing sample outputs.
- **`/humanizer:humanizer`**: use it on any generated resume text, UI copy and prompts that produce prose, so the output reads like a person wrote it and not like AI.
- **`/scroll-craft:scroll-craft`**: use it for the website itself, meaning the landing page, hero, scroll-driven sections and overall visual design, so the site feels premium and not like a template. Check desktop, mobile and reduced-motion states.

- **Vercel** (the Vercel plugin/connector): hosting and deploys. Use it to create deployments, read build logs (`list_deployment_events`) and runtime errors (`get_runtime_errors`, `get_runtime_logs`), and manage environment variables. Project: `au-resume-creator` in the `asalnaqa-1001` team. `ANTHROPIC_API_KEY` must be set in the Vercel project settings (Production and Preview); never put it in code or in a deploy payload. Production (`au-resume-creator-asalnaqa-1001.vercel.app`) is public; preview deployments stay behind Vercel login. Pushing to `main` on `ahmedelnaqa/Claude` deploys to production.

AU resume rules decide the structure and content of the resume, and the humanizer decides its wording. Scroll-craft covers the website's look and motion, not the generated resume. The resume output stays plain and ATS-safe.

## Workflow: plan first

- Start every non-trivial task in **plan mode** (`/plan`). Explore, propose an approach, and get approval before writing code.
- Keep this file up to date when architecture, commands or conventions change.

## Stack

- **Next.js (App Router) + TypeScript + Tailwind v4**, one app for pages and API routes. Needs Node 20+.
- **Claude API** (`@anthropic-ai/sdk`, model `claude-opus-5-5`, adaptive thinking, effort `medium`) with structured output from a Zod schema (`messages.parse` + `zodOutputFormat`).
- PDFs go to Claude directly as a `document` block. DOCX is turned into text with `mammoth`.
- Output: DOCX with `docx`, PDF with `@react-pdf/renderer`. Both are built from the same `ResumeData` JSON.
- No login, no database. Uploads live in memory for one request only.

## Layout

- `src/lib/resume-schema.ts`: the `ResumeData` Zod schema shared by Claude, the editor and both renderers. Change it here first.
- `src/lib/prompts.ts`: the frozen system prompt (AU rules + humanizer rules). Keep anything per-request out of it so it stays cached.
- `src/lib/claude.ts`: the Claude call and its error mapping.
- `src/lib/render-docx.ts`, `src/lib/render-pdf.tsx`, `src/lib/format.ts`: the AU layout (A4, single column, dark-blue headings with a rule, right-aligned dates, clickable links, name + page footer on 2+ pages).
- `src/app/api/extract/route.ts`: upload → validate → Claude → `ResumeData`. `src/app/api/generate/route.ts`: `ResumeData` → `.docx` or `.pdf`.
- `src/components/ConvertApp.tsx`, `ResumeEditor.tsx`: the upload → review → download flow at `/convert`.
- `src/components/landing/`: the scroll-craft landing page (split-stage grammar). Brief in `scrollcraft/builds/landing/BRIEF.md`.

## Conventions

- Treat uploaded files as untrusted: validate file type and size, and never execute their contents.
- Don't keep users' resumes longer than needed to produce the output, and don't log personal details from them.
- The generated resume must be ATS-friendly: real text (no text in images), simple single-column layout, standard section headings.

## Commands

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY, or run `ant auth login` for local dev
npm run dev                  # http://localhost:3000
npm run build
npm run lint
npm run typecheck
```

The rate limiter in `src/lib/rate-limit.ts` is in-memory. Replace it with a shared store before running more than one server instance.
