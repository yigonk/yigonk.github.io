import syncedPosts from "./gallery.json";

/**
 * Ensures only the first non-empty line of a gallery caption is displayed,
 * stripping trailing hashtag-only clutter if present on that first line.
 */
export const getFirstCaptionLine = (rawCaption = "") => {
  if (!rawCaption || typeof rawCaption !== "string") {
    return "";
  }
  const lines = rawCaption
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("📍"));

  if (!lines.length) {
    return "";
  }

  return lines[0].replace(/(?:\s+#[\w.]+)+\s*$/, "").trim();
};

const resolveImageUrl = (src) => {
  if (!src) return "";
  if (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:") ||
    src.startsWith("/static/")
  ) {
    return src;
  }
  const base = process.env.PUBLIC_URL || "";
  return src.startsWith("/") ? `${base}${src}` : `${base}/${src}`;
};

const rawItems = Array.isArray(syncedPosts) ? syncedPosts : [];

export const GALLERY_ITEMS = rawItems
  .map((item, idx) => {
    const imgs = (
      Array.isArray(item.images) && item.images.length > 0
        ? item.images
        : item.src
          ? [item.src]
          : []
    )
      .map(resolveImageUrl)
      .filter(Boolean);

    return {
      id: item.id || `gallery-${idx}`,
      images: imgs,
      cover: imgs[0] || "",
      caption: getFirstCaptionLine(item.caption || ""),
      location: (item.location || "").trim(),
    };
  })
  .filter((item) => item.images.length > 0);
