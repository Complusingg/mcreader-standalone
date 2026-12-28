// SPDX-License-Identifier: MIT
// Copyright 2024 Paperback Community; from Nicartjay/PaperbackExt.

/** Decode a JPEG/PNG/WebP `ArrayBuffer` into a polyfilled `Image`. */
export async function loadImageFromBuffer(
  data: ArrayBuffer,
  mimeType: string,
): Promise<HTMLImageElement> {
  const b64 = Application.base64Encode(data);
  const b64Str =
    typeof b64 === "string" ? b64 : Application.arrayBufferToASCIIString(b64);
  const dataUrl = `data:${mimeType};base64,${b64Str}`;

  const img = new Image();
  return await new Promise<HTMLImageElement>((resolve, reject) => {
    if (img.complete && img.naturalWidth > 0) {
      resolve(img);
      return;
    }
    img.onload = () => resolve(img);
    img.onerror = (event) => {
      const msg = typeof event === "string" ? event : "image load failed";
      reject(new Error(msg));
    };
    img.src = dataUrl;
    if (img.complete && img.naturalWidth > 0) resolve(img);
  });
}
