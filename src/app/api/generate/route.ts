import { NextResponse } from "next/server";
import { GenerateRequestSchema } from "@/lib/resume-schema";
import { renderDocx } from "@/lib/render-docx";
import { renderPdf } from "@/lib/render-pdf";
import { safeFileName } from "@/lib/format";

export const runtime = "nodejs";

const MAX_BODY_BYTES = 512 * 1024;

const MIME = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
} as const;

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "That resume is too large." }, { status: 413 });
  }

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = GenerateRequestSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Some resume fields are invalid." }, { status: 400 });
  }

  const { resume, format, pages } = parsed.data;
  try {
    const buffer = format === "docx" ? await renderDocx(resume, pages) : await renderPdf(resume);
    const fileName = `${safeFileName(resume.header.name)}.${format}`;
    return new Response(new Uint8Array(buffer), {
      headers: {
        "Content-Type": MIME[format],
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Failed to render resume", err instanceof Error ? err.name : "unknown");
    return NextResponse.json({ error: "We couldn't build the file. Please try again." }, { status: 500 });
  }
}
