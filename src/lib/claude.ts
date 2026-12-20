import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { ResumeDataSchema, type ResumeData } from "./resume-schema";
import { SYSTEM_PROMPT, buildUserInstruction } from "./prompts";
import type { UploadKind } from "./file-validate";

const MODEL = "claude-opus-5-5";

// The client reads ANTHROPIC_API_KEY, or the `ant auth login` profile in local dev.
const client = new Anthropic();

export class ConversionError extends Error {
  constructor(
    message: string,
    public status = 502,
  ) {
    super(message);
  }
}

export async function convertResume(input: {
  kind: UploadKind;
  bytes: Buffer;
  docxText?: string;
  jobAd?: string;
}): Promise<ResumeData> {
  const content: Anthropic.ContentBlockParam[] = [];

  if (input.kind === "pdf") {
    content.push({
      type: "document",
      source: {
        type: "base64",
        media_type: "application/pdf",
        data: input.bytes.toString("base64"),
      },
    });
  } else {
    content.push({ type: "text", text: `<resume>\n${input.docxText ?? ""}\n</resume>` });
  }

  const jobAd = input.jobAd?.trim();
  if (jobAd) content.push({ type: "text", text: `<job_ad>\n${jobAd}\n</job_ad>` });

  content.push({ type: "text", text: buildUserInstruction(Boolean(jobAd)) });

  let response;
  try {
    response = await client.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      thinking: { type: "adaptive" },
      system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content }],
      output_config: {
        effort: "medium",
        format: zodOutputFormat(ResumeDataSchema),
      },
    });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      throw new ConversionError("The service is busy. Please try again in a minute.", 503);
    }
    if (
      err instanceof Anthropic.AuthenticationError ||
      (err instanceof Error && err.name === "CredentialsError")
    ) {
      console.error("Anthropic authentication failed: check ANTHROPIC_API_KEY.");
      throw new ConversionError("The converter isn't set up correctly.", 500);
    }
    if (err instanceof Anthropic.BadRequestError) {
      // Usually an unreadable or password-protected PDF.
      throw new ConversionError("We couldn't read that file. Try saving it again and re-uploading.", 422);
    }
    if (err instanceof Anthropic.APIError) {
      console.error("Anthropic API error", err.status);
      throw new ConversionError("Something went wrong converting your resume. Please try again.");
    }
    throw err;
  }

  if (response.stop_reason === "refusal") {
    throw new ConversionError("This file couldn't be converted. Please check it is a resume.", 422);
  }
  if (response.stop_reason === "max_tokens" || !response.parsed_output) {
    throw new ConversionError("The resume was too long to convert in one go. Try a shorter version.", 422);
  }
  return response.parsed_output;
}
