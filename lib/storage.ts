import { mkdir, writeFile } from "fs/promises";
import convert from "heic-convert";
import path from "path";
import sharp from "sharp";

const imagesDir = path.join(process.cwd(), "tmp", "images");

export async function saveUploadedImages(files: File[], analysisId: string) {
  await mkdir(imagesDir, { recursive: true });

  const imageUrls: string[] = [];
  const imageInputs: Array<{ mimeType: string; dataUrl: string }> = [];

  for (let index = 0; index < files.length; index += 1) {
    const file = files[index];
    const originalBuffer = Buffer.from(await file.arrayBuffer());
    const originalExtension = getExtension(file.name, file.type);
    const converted = await convertImageForAnalysis(originalBuffer, originalExtension, file.type);
    const analysisImage = await resizeImageForAnalysis(converted.buffer);
    const buffer = analysisImage.buffer;
    const extension = analysisImage.extension;
    const fileName = `${analysisId}-${index + 1}.${extension}`;
    await writeFile(path.join(imagesDir, fileName), buffer);

    const mimeType = analysisImage.mimeType;
    imageUrls.push(`/api/rooms/${analysisId}/image/${fileName}`);
    imageInputs.push({
      mimeType,
      dataUrl: `data:${mimeType};base64,${buffer.toString("base64")}`
    });
  }

  return { imageUrls, imageInputs };
}

async function resizeImageForAnalysis(buffer: Buffer) {
  const output = await sharp(buffer, { failOn: "none" })
    .rotate()
    .resize({
      width: 640,
      height: 640,
      fit: "inside",
      withoutEnlargement: true
    })
    .jpeg({ quality: 72, mozjpeg: true })
    .toBuffer();

  return {
    buffer: output,
    extension: "jpg",
    mimeType: "image/jpeg"
  };
}

function getExtension(name: string, mimeType: string) {
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext && /^[a-z0-9]+$/.test(ext)) return ext === "jpeg" ? "jpg" : ext;
  if (mimeType.includes("png")) return "png";
  if (mimeType.includes("heic")) return "heic";
  return "jpg";
}

function mimeFromExtension(extension: string) {
  if (extension === "png") return "image/png";
  if (extension === "heic" || extension === "heif") return "image/heic";
  return "image/jpeg";
}

async function convertImageForAnalysis(buffer: Buffer, extension: string, mimeType: string) {
  if (extension === "heic" || extension === "heif" || mimeType.includes("heic") || mimeType.includes("heif")) {
    const output = await convert({
      buffer,
      format: "JPEG",
      quality: 0.85
    });

    const convertedBuffer = output instanceof ArrayBuffer ? Buffer.from(new Uint8Array(output)) : Buffer.from(output);

    return {
      buffer: convertedBuffer,
      extension: "jpg",
      mimeType: "image/jpeg"
    };
  }

  return {
    buffer,
    extension,
    mimeType: mimeType || mimeFromExtension(extension)
  };
}
