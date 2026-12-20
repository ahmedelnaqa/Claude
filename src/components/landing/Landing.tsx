"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SAMPLE_PAIRS } from "./sample";
import "./landing.css";

const N = SAMPLE_PAIRS.length;

/**
 * Writes a 0..1 progress value to --p on every [data-act] element.
 * data-act="pin": progress across a tall section whose stage is sticky.
 * data-act="in":  progress as the section enters the viewport.
 * With reduced motion every act is set to its finished state.
 */
function useActProgress(onPeak: (p: number) => void) {
  const onPeakRef = useRef(onPeak);
  useEffect(() => {
    onPeakRef.current = onPeak;
  }, [onPeak]);

  useEffect(() => {
    const acts = Array.from(document.querySelectorAll<HTMLElement>("[data-act]"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      for (const el of acts) {
        let p = 1;
        if (!motion.matches) {
          const r = el.getBoundingClientRect();
          if (el.dataset.act === "pin") {
            const travel = Math.max(1, r.height - vh);
            p = Math.min(1, Math.max(0, -r.top / travel));
          } else {
            p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
          }
        }
        el.style.setProperty("--p", p.toFixed(4));
        if (el.dataset.peak !== undefined) onPeakRef.current(p);
      }
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    motion.addEventListener("change", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      motion.removeEventListener("change", request);
    };
  }, []);
}

const CTA_LABEL = "Convert my resume";

function Cta({ className = "" }: { className?: string }) {
  return (
    <Link href="/convert" className={`btn-primary ${className}`}>
      {CTA_LABEL}
    </Link>
  );
}

/* Decorative miniature resume sheets for the hero. The real content is the
   headline and the rewrite act below; these are aria-hidden imagery. */
function BeforeSheets() {
  return (
    <div className="sheets sheets--before" aria-hidden>
      <div className="sheet sheet--back" />
      <div className="sheet sheet--mid" />
      <div className="sheet sheet--front sheet-old">
        <div className="old-photo" />
        <p className="old-title">CURRICULUM VITAE</p>
        <p>Priya Raman</p>
        <p>D.O.B. 14/02/1992 · Married</p>
        <p className="old-gap">OBJECTIVE</p>
        <p>Seeking a challenging position where I can grow my skills and leverage my experience</p>
        <p className="old-gap">EDUCATION</p>
        <p>Bachelor of Commerce, 2014</p>
        <p className="old-gap">EXPERIENCE</p>
        <p>Worked 2019-current at Harbour Logistics. Responsible for managing accounts payable for the organization</p>
      </div>
    </div>
  );
}

function AfterSheets() {
  return (
    <div className="sheets sheets--after" aria-hidden>
      <div className="sheet sheet--back" />
      <div className="sheet sheet--mid" />
      <div className="sheet sheet--front sheet-new">
        <p className="new-name">Priya Raman</p>
        <p className="new-headline">Accountant</p>
        <p className="new-contact">Parramatta NSW | 0400 000 000 | priya.r@example.com</p>
        <p>Permanent resident with full work rights</p>
        <p className="new-h">Professional Summary</p>
        <p>Accountant working in accounts payable and month-end close since 2019.</p>
        <p className="new-h">Professional Experience</p>
        <p className="new-row">
          <b>Accounts Payable Officer</b>
          <span>Mar 2019 – Present</span>
        </p>
        <p className="new-sub">Harbour Logistics, Sydney NSW</p>
        <p>• Managed accounts payable for the organisation</p>
      </div>
    </div>
  );
}

export function Landing() {
  const [applied, setApplied] = useState(0);
  useActProgress((p) => {
    const next = Math.min(N, Math.floor(p * N + 0.15));
    setApplied((prev) => (prev === next ? prev : next));
  });

  return (
    <main className="landing">
      {/* Act 1: the split, established at 50/50. */}
      <section className="act act-hero" data-act="pin">
        <div className="stage split">
          <div className="side side--before">
            <p className="wordmark">AU Resume Creator</p>
            <p className="hero-line hero-line--before">Your resume, as it is.</p>
            <BeforeSheets />
          </div>
          <div className="divider" aria-hidden>
            <span className="divider-label">Before</span>
            <span className="divider-rule" />
            <span className="divider-label">After</span>
          </div>
          <div className="side side--after">
            <h1 className="hero-line hero-line--after">Your resume, the way Australian employers expect it.</h1>
            <p className="hero-sub">Upload a PDF or Word file. Get it back in Australian format, as Word and PDF.</p>
            <Cta className="hero-cta" />
            <AfterSheets />
          </div>
        </div>
      </section>

      {/* Act 2 (peak): line by line, the divider stamps each rule. */}
      <section className="act act-rewrite" data-act="pin" data-peak aria-labelledby="rewrite-title">
        <div className="stage rewrite">
          <header className="rewrite-head">
            <p className="rewrite-cap rewrite-cap--before">Sample resume, as sent</p>
            <div className="tally" aria-hidden>
              <span className="tally-num">{applied}</span> of {N} rules applied
            </div>
            <h2 id="rewrite-title" className="rewrite-cap rewrite-cap--after">
              The same resume, in Australian format
            </h2>
          </header>
          <ol className="rewrite-grid">
            {SAMPLE_PAIRS.map((pair, i) => {
              const state = i < applied ? "done" : i === applied ? "active" : "todo";
              return (
                <li
                  key={i}
                  className="pair"
                  data-state={state}
                  data-current={i === Math.min(applied, N - 1) ? "" : undefined}
                >
                  <p className="pair-before">
                    <span className="sr-only">Before: </span>
                    <span className="strike">{pair.before}</span>
                  </p>
                  <p className="pair-stamp">
                    <span className="sr-only">Rule: </span>
                    {pair.rule}
                  </p>
                  <p className="pair-after">
                    <span className="sr-only">After: </span>
                    {pair.after}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Act 3: what you do against what it does. */}
      <section className="act act-how split-flow" data-act="in" aria-label="How it works">
        <div className="side side--before">
          <h2 className="flow-title">What you do</h2>
          <ol className="flow-list">
            <li style={{ "--k": 0 } as CSSProperties}>
              <b>Upload</b> your resume as a PDF or Word file.
            </li>
            <li style={{ "--k": 1 } as CSSProperties}>
              <b>Check</b> the details it flags, such as your work rights.
            </li>
            <li style={{ "--k": 2 } as CSSProperties}>
              <b>Download</b> it as Word for job portals, or PDF for email.
            </li>
          </ol>
        </div>
        <div className="divider divider--flow" aria-hidden>
          <span className="divider-rule" />
        </div>
        <div className="side side--after">
          <h2 className="flow-title">What it does</h2>
          <ol className="flow-list">
            <li style={{ "--k": 0 } as CSSProperties}>
              Puts every section in Australian order, newest role first.
            </li>
            <li style={{ "--k": 1 } as CSSProperties}>
              Starts each point with what you did, in Australian spelling.
            </li>
            <li style={{ "--k": 2 } as CSSProperties}>
              Sets it in one clean column that recruiting software can read.
            </li>
          </ol>
        </div>
      </section>

      {/* Act 4: trust. */}
      <section className="act act-trust split-flow" data-act="in" aria-label="What to expect">
        <div className="side side--before">
          <h2 className="flow-title">What it never does</h2>
          <ul className="flow-list">
            <li style={{ "--k": 0 } as CSSProperties}>Keep your file after it builds the new resume.</li>
            <li style={{ "--k": 1 } as CSSProperties}>Invent a job, a date, a number or a skill.</li>
            <li style={{ "--k": 2 } as CSSProperties}>Add a photo, your birth date or marital status.</li>
          </ul>
        </div>
        <div className="divider divider--flow" aria-hidden>
          <span className="divider-rule" />
        </div>
        <div className="side side--after">
          <h2 className="flow-title">What you get back</h2>
          <ul className="flow-list">
            <li style={{ "--k": 0 } as CSSProperties}>
              A Word file for job portals and a text-based PDF for email, both laid out on A4.
            </li>
            <li style={{ "--k": 1 } as CSSProperties}>Email, phone and LinkedIn links you can click.</li>
          </ul>
        </div>
      </section>

      {/* Close: the divider sweeps away and the Australian side takes the page. */}
      <section className="act act-close" data-act="pin" aria-labelledby="close-title">
        <div className="stage close">
          <div className="close-after">
            <div className="close-copy">
              <h2 id="close-title" className="close-title">Try it with your own resume.</h2>
              <p className="close-text">
                Upload the one you have now and get it back in Australian format, as Word and PDF.
              </p>
              <Cta />
              <p className="close-note">Your file is read once and never stored.</p>
            </div>
          </div>
          <div className="close-before" aria-hidden>
            <p className="close-before-text">Your resume, as it is.</p>
          </div>
          <div className="close-divider" aria-hidden />
        </div>
      </section>
    </main>
  );
}
