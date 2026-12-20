export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export type UploadKind = "pdf" | "docx";

const PDF_MIME = "application/pdf";
const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export class UploadError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

/**
 * Works out whether an upload is a PDF or DOCX from its leading bytes.
 * The file name and the browser's MIME type are only hints; the bytes decide.
 */
export function detectUploadKind(file: File, bytes: Buffer): UploadKind {
  if (bytes.length === 0) throw new UploadError("The file is empty.");
  if (bytes.length > MAX_UPLOAD_BYTES) {
    throw new UploadError("The file is larger than 5 MB.", 413);
  }

  const name = file.name.toLowerCase();
  const isPdfBytes = bytes.subarray(0, 5).toString("latin1") === "%PDF-";
  // DOCX is a ZIP archive: it starts with "PK\x03\x04".
  const isZipBytes =
    bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;

  if (isPdfBytes && (name.endsWith(".pdf") || file.type === PDF_MIME)) return "pdf";
  if (isZipBytes && (name.endsWith(".docx") || file.type === DOCX_MIME)) return "docx";

  throw new UploadError("Please upload a PDF or Word (.docx) file.", 415);
}
