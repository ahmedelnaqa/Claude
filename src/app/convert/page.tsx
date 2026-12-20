import type { Metadata } from "next";
import Link from "next/link";
import { ConvertApp } from "@/components/ConvertApp";

export const metadata: Metadata = {
  title: "Convert your resume | AU Resume Creator",
  description: "Upload a PDF or Word resume and get it back in Australian format.",
};

export default function ConvertPage() {
  return (
    <main className="min-h-screen bg-[var(--paper)] px-4 pb-24 pt-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex items-center justify-between">
          <Link href="/" className="font-display text-lg text-[var(--ink)]">
            AU Resume Creator
          </Link>
        </header>
        <ConvertApp />
      </div>
    </main>
  );
}
