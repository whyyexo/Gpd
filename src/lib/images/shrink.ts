/** Browser-side resize so uploads stay under Vercel's ~4.5 MB request limit. */
const MAX_EDGE = 2560;
const TARGET_BYTES = 3.5 * 1024 * 1024;

export async function shrinkImage(file: File): Promise<File> {
  if (file.size <= 1.5 * 1024 * 1024 || typeof createImageBitmap !== "function") {
    return file;
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return file;
  }
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return file;
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const base = file.name.replace(/\.[^.]+$/, "") || "photo";
  for (const quality of [0.86, 0.78, 0.68, 0.58]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (blob && blob.size <= TARGET_BYTES) {
      return new File([blob], `${base}.jpg`, { type: "image/jpeg" });
    }
  }
  return file;
}
