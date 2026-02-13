import { supabaseAdmin } from "../config/supabase";
import { AppError } from "../utils/helpers";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_VIDEO_TYPES = ["video/mp4"];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50MB
const VALID_BUCKETS = ["avatars", "products", "forum", "farmers"];

export class UploadService {
  async uploadFile(file: Express.Multer.File, bucket: string) {
    if (!VALID_BUCKETS.includes(bucket)) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        `Bucket tidak valid. Gunakan: ${VALID_BUCKETS.join(", ")}`,
      );
    }

    const isImage = ALLOWED_IMAGE_TYPES.includes(file.mimetype);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.mimetype);

    if (!isImage && !isVideo) {
      throw new AppError(
        415,
        "UNSUPPORTED_TYPE",
        "Tipe file tidak didukung. Gunakan JPG, PNG, WebP, atau MP4",
      );
    }

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      throw new AppError(413, "FILE_TOO_LARGE", "Ukuran gambar maksimal 5MB");
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      throw new AppError(413, "FILE_TOO_LARGE", "Ukuran video maksimal 50MB");
    }

    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}${getExtension(file.mimetype)}`;
    const filePath = `${bucket}/${fileName}`;

    const { error } = await supabaseAdmin.storage
      .from(bucket)
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      throw new AppError(
        500,
        "INTERNAL_ERROR",
        `Upload gagal: ${error.message}`,
      );
    }

    const { data: publicUrl } = supabaseAdmin.storage
      .from(bucket)
      .getPublicUrl(fileName);

    return {
      url: publicUrl.publicUrl,
      path: filePath,
      size: file.size,
      mimeType: file.mimetype,
    };
  }

  async deleteFile(path: string) {
    const parts = path.split("/");
    const bucket = parts[0];
    const fileName = parts.slice(1).join("/");

    if (!VALID_BUCKETS.includes(bucket)) {
      throw new AppError(400, "VALIDATION_ERROR", "Bucket tidak valid");
    }

    const { error } = await supabaseAdmin.storage
      .from(bucket)
      .remove([fileName]);

    if (error) {
      throw new AppError(
        500,
        "INTERNAL_ERROR",
        `Hapus file gagal: ${error.message}`,
      );
    }
  }
}

function getExtension(mimeType: string): string {
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "video/mp4": ".mp4",
  };
  return map[mimeType] || "";
}

export const uploadService = new UploadService();
