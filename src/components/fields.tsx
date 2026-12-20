"use client";

import { useId, type ReactNode } from "react";

// Small form building blocks for the review screen.

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  highlight,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  highlight?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {highlight ? <span className="missing-dot" aria-label="needs your input" /> : null}
      </label>
      <input
        id={id}
        className={`field-input ${highlight ? "field-missing" : ""}`}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  hint,
  highlight,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  hint?: string;
  highlight?: boolean;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {highlight ? <span className="missing-dot" aria-label="needs your input" /> : null}
      </label>
      <textarea
        id={id}
        rows={rows}
        className={`field-input resize-y ${highlight ? "field-missing" : ""}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {hint ? <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p> : null}
    </div>
  );
}

/** Edits a string[] as one item per line. */
export function LinesField({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  rows?: number;
}) {
  return (
    <TextArea
      label={label}
      rows={rows}
      value={value.join("\n")}
      onChange={(v) => onChange(v.split("\n"))}
      hint="One per line"
    />
  );
}

export function Section({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="card">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="font-display text-xl text-[var(--ink)]">{title}</h2>
        {action}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function SmallButton({
  children,
  onClick,
  tone = "default",
}: {
  children: ReactNode;
  onClick: () => void;
  tone?: "default" | "danger";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${
        tone === "danger"
          ? "border-transparent text-[var(--danger)] hover:bg-[var(--danger-soft)]"
          : "border-[var(--line)] text-[var(--ink)] hover:bg-[var(--paper-deep)]"
      }`}
    >
      {children}
    </button>
  );
}
