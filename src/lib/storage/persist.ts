import { readFile } from "node:fs/promises";
import path from "node:path";
import { proprietaryOmittedError } from "@/lib/proprietary";

/**
 * Portfolio cut: reads local empty JSON seeds only.
 * Cloud persistence (Firestore / Blob) and writes are proprietary / omitted.
 */
export type StoredJson = {
  /** File under `data/`, e.g. "formations.json". */
  file: string;
  /** Firestore doc id under `app_data`, e.g. "formations". */
  doc: string;
};

function filePath(store: StoredJson) {
  return path.join(process.cwd(), "data", store.file);
}

async function readLocal(store: StoredJson): Promise<unknown | undefined> {
  try {
    return JSON.parse(await readFile(filePath(store), "utf8")) as unknown;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

export async function readStoredJson(store: StoredJson): Promise<unknown | undefined> {
  return readLocal(store);
}

export async function writeStoredJson(_store: StoredJson, _value: unknown) {
  throw proprietaryOmittedError("storage_write");
}

export async function saveUploadedImage(
  _folder: string,
  _file: File,
  _opts: { maxBytes: number; prefix?: string },
): Promise<string> {
  throw proprietaryOmittedError("blob_upload");
}

export async function removeLocalUpload(_src: string) {
  throw proprietaryOmittedError("blob_delete");
}
