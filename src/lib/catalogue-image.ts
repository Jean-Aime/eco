const LOCAL_IMAGE_PATH = /^\/api\/catalogue-images\/[a-f0-9]{32}\.(jpg|png|gif|webp|avif|bmp)$/;

export function isValidCatalogueImageUrl(value: string): boolean {
  const imageUrl = value.trim();
  if (!imageUrl) return true;
  if (imageUrl.length > 1000) return false;
  if (LOCAL_IMAGE_PATH.test(imageUrl)) return true;

  try {
    const url = new URL(imageUrl);
    return (
      (url.protocol === "https:" || url.protocol === "http:") &&
      Boolean(url.hostname) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
