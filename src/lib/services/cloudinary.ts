import { v2 as cloudinary } from "cloudinary";

// ─────────────────────────────────────────────────────────────
// Cloudinary Service
// ─────────────────────────────────────────────────────────────

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export interface UploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

/**
 * Upload an image to Cloudinary from a URL (e.g., Twilio media URL).
 * Requires Twilio credentials in the fetch for authentication.
 */
export async function uploadImageFromUrl(
  mediaUrl: string,
  folder = "threadline/products"
): Promise<UploadResult> {
  // Twilio media URLs require basic auth
  const accountSid = process.env.TWILIO_ACCOUNT_SID!;
  const authToken = process.env.TWILIO_AUTH_TOKEN!;
  const credentials = Buffer.from(`${accountSid}:${authToken}`).toString("base64");

  // Fetch the image as buffer
  const response = await fetch(mediaUrl, {
    headers: {
      Authorization: `Basic ${credentials}`,
    },
  });

  if (!response.ok) {
    throw new Error(
      `Failed to download media from Twilio: ${response.status} ${response.statusText}`
    );
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const contentType = response.headers.get("content-type") ?? "image/jpeg";

  // Convert buffer to base64 data URI
  const base64 = buffer.toString("base64");
  const dataUri = `data:${contentType};base64,${base64}`;

  // Upload to Cloudinary
  const result = await cloudinary.uploader.upload(dataUri, {
    folder,
    transformation: [
      { width: 1200, height: 1500, crop: "limit", quality: "auto:good" },
    ],
    resource_type: "image",
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
  };
}

/**
 * Upload multiple images in parallel with concurrency limit.
 */
export async function uploadImagesFromUrls(
  mediaUrls: string[],
  folder?: string,
  concurrency = 3
): Promise<string[]> {
  const results: string[] = [];

  // Process in chunks to avoid overwhelming Cloudinary
  for (let i = 0; i < mediaUrls.length; i += concurrency) {
    const chunk = mediaUrls.slice(i, i + concurrency);
    const chunkResults = await Promise.allSettled(
      chunk.map((url) => uploadImageFromUrl(url, folder))
    );

    for (const result of chunkResults) {
      if (result.status === "fulfilled") {
        results.push(result.value.url);
      } else {
        console.error("[Cloudinary] Upload failed:", result.reason);
      }
    }
  }

  return results;
}

/**
 * Delete an image from Cloudinary by public ID.
 */
export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

/**
 * Extract Cloudinary public ID from a URL.
 */
export function extractPublicId(cloudinaryUrl: string): string | null {
  try {
    const url = new URL(cloudinaryUrl);
    // Path: /cloud_name/image/upload/v123/folder/filename.ext
    const parts = url.pathname.split("/");
    const uploadIndex = parts.indexOf("upload");
    if (uploadIndex === -1) return null;

    // Skip version segment (starts with 'v')
    let startIndex = uploadIndex + 1;
    if (parts[startIndex]?.match(/^v\d+$/)) startIndex++;

    const pathWithExt = parts.slice(startIndex).join("/");
    const publicId = pathWithExt.replace(/\.[^/.]+$/, "");
    return publicId;
  } catch {
    return null;
  }
}
