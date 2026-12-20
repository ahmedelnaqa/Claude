"use client";

import { useCallback, useRef, useState } from "react";
import type { PageTarget, ResumeData } from "@/lib/resume-schema";
import { ResumeEditor } from "./ResumeEditor";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = ".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document";

type Stage = "upload" | "working" | "review";

function clampPages(n: number): PageTarget {
  if (n <= 1) return 1;
  if (n >= 3) return 3;
  return 2;
}

async function readError(res: Response): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string };
    return body.error || "Something went wrong. Please try again.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

export function ConvertApp() {
  const [stage, setStage] = useState<Stage>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [jobAd, setJobAd] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [resume, setResume] = useState<ResumeData | null>(null);
  const [pages, setPages] = useState<PageTarget>(2);
  const [downloading, setDownloading] = useState<"docx" | "pdf" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const pickFile = useCallback((f: File | undefined) => {
    setError(null);
    if (!f) return;
    const name = f.name.toLowerCase();
    if (!name.endsWith(".pdf") && !name.endsWith(".docx")) {
      setError("Please choose a PDF or Word (.docx) file.");
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("That file is larger than 5 MB.");
      return;
    }
    setFile(f);
  }, []);

  const mutate = useCallback((fn: (draft: ResumeData) => void) => {
    setResume((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
  }, []);

  async function convert() {
    if (!file) return;
    setError(null);
    setStage("working");
    const form = new FormData();
    form.append("file", file);
    if (jobAd.trim()) form.append("jobAd", jobAd.trim());
    try {
      const res = await fetch("/api/extract", { method: "POST", body: form });
      if (!res.ok) throw new Error(await readError(res));
      const body = (await res.json()) as { resume: ResumeData };
      setResume(body.resume);
      setPages(clampPages(body.resume.suggestedPages));
      setStage("review");
      window.scrollTo({ top: 0 });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setStage("upload");
    }
  }

  async function download(format: "docx" | "pdf") {
    if (!resume) return;
    setError(null);
    setDownloading(format);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, format, pages }),
      });
      if (!res.ok) throw new Error(await readError(res));
      const blob = await res.blob();
      const match = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = match?.[1] ?? `Resume.${format}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The download failed. Please try again.");
    } finally {
      setDownloading(null);
    }
  }

  if (stage === "working") {
    return (
      <div className="card mx-auto max-w-xl text-center" role="status" aria-live="polite">
        <div className="loader mx-auto mb-6" aria-hidden />
        <h2 className="font-display text-2xl text-[var(--ink)]">Rewriting your resume</h2>
        <p className="mt-2 text-[var(--muted)]">
          Reading {file?.name} and rewriting it in Australian format. This can take a minute or two.
        </p>
      </div>
    );
  }

  if (stage === "review" && resume) {
    const missing = resume.missingInfo;
    const needsWorkRights = !resume.workRights.trim();
    return (
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="order-2 lg:order-1">
          <ResumeEditor resume={resume} mutate={mutate} />
        </div>

        <aside className="order-1 lg:order-2">
          <div className="card space-y-5 lg:sticky lg:top-6">
            <div>
              <h2 className="font-display text-xl text-[var(--ink)]">Check and download</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Read it through, fix anything that isn&apos;t right, then download.
              </p>
            </div>

            {missing.length ? (
              <div className="rounded-xl bg-[var(--accent-soft)] p-4">
                <p className="text-sm font-semibold text-[var(--ink)]">Your original didn&apos;t include:</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--ink)]">
                  {missing.map((m, i) => (
                    <li key={i}>{m.question}</li>
                  ))}
                </ul>
                <p className="mt-2 text-xs text-[var(--muted)]">Fields with an orange dot need your input.</p>
              </div>
            ) : null}

            <div>
              <label htmlFor="pages" className="field-label">
                Target length
              </label>
              <select
                id="pages"
                className="field-input"
                value={pages}
                onChange={(e) => setPages(clampPages(Number(e.target.value)))}
              >
                <option value={1}>1 page (casual, hospitality, school leaver)</option>
                <option value={2}>2 pages (graduate, early career)</option>
                <option value={3}>3 pages (experienced)</option>
              </select>
            </div>

            {needsWorkRights ? (
              <p className="text-sm text-[var(--danger)]">Add your work rights before downloading.</p>
            ) : null}

            <div className="grid gap-2">
              <button
                type="button"
                className="btn-primary"
                disabled={needsWorkRights || downloading !== null}
                onClick={() => download("docx")}
              >
                {downloading === "docx" ? "Building…" : "Download Word (.docx)"}
              </button>
              <button
                type="button"
                className="btn-secondary"
                disabled={needsWorkRights || downloading !== null}
                onClick={() => download("pdf")}
              >
                {downloading === "pdf" ? "Building…" : "Download PDF"}
              </button>
              <p className="text-xs text-[var(--muted)]">
                Word is the safest file for job portals. Use the PDF when you email it.
              </p>
            </div>

            {error ? (
              <p role="alert" className="text-sm text-[var(--danger)]">
                {error}
              </p>
            ) : null}

            <button
              type="button"
              className="text-sm text-[var(--muted)] underline underline-offset-4"
              onClick={() => {
                setResume(null);
                setFile(null);
                setStage("upload");
              }}
            >
              Start again with another file
            </button>
          </div>
        </aside>
      </div>
    );
  }

  return (
    <div className="card mx-auto max-w-2xl">
      <div
        role="button"
        tabIndex={0}
        aria-label="Choose a resume file to upload"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          pickFile(e.dataTransfer.files[0]);
        }}
        className={`dropzone ${dragging ? "dropzone-active" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={(e) => pickFile(e.target.files?.[0])}
        />
        <p className="font-display text-2xl text-[var(--ink)]">{file ? file.name : "Drop your resume here"}</p>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {file ? "Click to choose a different file" : "or click to choose a file. PDF or Word, up to 5 MB."}
        </p>
      </div>

      <details className="mt-6 group">
        <summary className="cursor-pointer text-sm font-medium text-[var(--ink)]">
          Applying for a particular job? Paste the ad (optional)
        </summary>
        <textarea
          aria-label="Job ad"
          rows={6}
          className="field-input mt-3"
          placeholder="Paste the job ad or position description. Your resume will be tailored to it, using only what's true for you."
          value={jobAd}
          onChange={(e) => setJobAd(e.target.value)}
        />
      </details>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-[var(--danger)]">
          {error}
        </p>
      ) : null}

      <button type="button" className="btn-primary mt-6 w-full" disabled={!file} onClick={convert}>
        Convert to an Australian resume
      </button>
      <p className="mt-3 text-center text-xs text-[var(--muted)]">
        Your file is read once to build the new resume and isn&apos;t stored.
      </p>
    </div>
  );
}
