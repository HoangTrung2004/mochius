import { randomUUID } from "crypto";
import { mkdir, unlink } from "fs/promises";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "products");
const PUBLIC_PATH = "/uploads/products";
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export interface SavedProductFile {
  url: string;
  fileName: string;
}

export async function saveProductImage(file: File): Promise<SavedProductFile> {
  const extension = path.extname(file.name).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    throw new Error("Chỉ cho phép upload jpg, jpeg, png hoặc webp");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Dung lượng mỗi ảnh tối đa là 5MB");
  }

  await mkdir(UPLOAD_DIR, { recursive: true });
  const fileName = `${Date.now()}-${randomUUID()}${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await BunSafeWrite(path.join(UPLOAD_DIR, fileName), buffer);

  return {
    url: `${PUBLIC_PATH}/${fileName}`,
    fileName
  };
}

export async function deleteProductImageFile(fileName: string) {
  try {
    await unlink(path.join(UPLOAD_DIR, fileName));
  } catch {
    // Missing files should not block database cleanup.
  }
}

async function BunSafeWrite(filePath: string, buffer: Buffer) {
  const { writeFile } = await import("fs/promises");
  await writeFile(filePath, buffer);
}
