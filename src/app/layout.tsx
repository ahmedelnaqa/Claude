import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });

export const metadata: Metadata = {
  title: "AU Resume Creator | Turn any resume into an Australian one",
  description:
    "Upload a PDF or Word resume. Get it back in Australian format, ready for job portals, as Word and PDF.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-AU" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
