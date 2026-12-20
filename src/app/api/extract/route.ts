import { NextResponse } from "next/server";
import mammoth from "mammoth";
import { detectUploadKind, UploadError } from "@/lib/file-validate";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { convertResume, ConversionError } from "@/lib/claude";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_JOB_AD_CHARS = 20_000;

export async function POST(request: Request) {
  const limit = checkRateLimit(clientKey(request.headers));
  if (!limit.ok) {
    return NextResponse.json(
      { error: "You've converted a lot of resumes in the last hour. Please try again later." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new UploadError("No file was uploaded.");

    const jobAdRaw = form.get("jobAd");
    const jobAd = typeof jobAdRaw === "string" ? jobAdRaw.slice(0, MAX_JOB_AD_CHARS) : "";

    const bytes = Buffer.from(await file.arrayBuffer());
    const kind = detectUploadKind(file, bytes);

    let docxText: string | undefined;
    if (kind === "docx") {
      try {
        docxText = (await mammoth.extractRawText({ buffer: bytes })).value.trim();
      } catch {
        throw new UploadError("That Word file couldn't be opened. Is it a valid .docx?", 422);
      }
      if (!docxText) throw new UploadError("That Word file has no text in it.", 422);
    }

    const resume = await convertResume({ kind, bytes, docxText, jobAd });
    return NextResponse.json({ resume });
  } catch (err) {
    if (err instanceof UploadError || err instanceof ConversionError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("Unexpected error in /api/extract", err instanceof Error ? err.name : "unknown");
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
