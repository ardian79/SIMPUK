import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export type UploadFolder = "redemptions" | "reports";

export class UploadValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UploadValidationError";
  }
}

/**
 * Validasi MIME type & ukuran (maks 5 MB), lalu simpan ke public/uploads/{folder}/
 * Mengembalikan path URL relatif (misal: /uploads/redemptions/uuid.jpg)
 */
export async function saveUploadedPhoto(
  file: File | null | undefined,
  folder: UploadFolder
): Promise<string> {
  if (!file || typeof file.arrayBuffer !== "function" || file.size === 0) {
    throw new UploadValidationError("Foto bukti wajib diunggah.");
  }

  const mimeType = file.type.toLowerCase();
  const ext = ALLOWED_MIME_TYPES[mimeType];
  if (!ext) {
    throw new UploadValidationError(
      "Format file tidak didukung. Gunakan gambar JPG, JPEG, PNG, atau WEBP."
    );
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new UploadValidationError(
      "Ukuran file melebihi batas maksimal 5 MB."
    );
  }

  const targetDir = path.join(process.cwd(), "public", "uploads", folder);
  await fs.mkdir(targetDir, { recursive: true });

  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const filePath = path.join(targetDir, fileName);

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  await fs.writeFile(filePath, buffer);

  return `/uploads/${folder}/${fileName}`;
}
