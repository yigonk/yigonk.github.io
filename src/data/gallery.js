import syncedPosts from "./gallery.json";
import kelownaImg from "../assets/images/about.jpg";
import calgaryImg from "../assets/images/hero.jpg";
import costaRica01 from "../assets/images/projects/costa_rica_engineering/costa_rica_engineering_01.JPG";
import costaRica02 from "../assets/images/projects/costa_rica_engineering/costa_rica_engineering_02.JPG";
import costaRica03 from "../assets/images/projects/costa_rica_engineering/costa_rica_engineering_03.JPG";
import costaRica09 from "../assets/images/projects/costa_rica_engineering/costa_rica_engineering_09.JPG";
import berlin03 from "../assets/images/projects/cansat/cansat_03.jpg";
import berlin07 from "../assets/images/projects/cansat/cansat_07.jpg";
import berlin08 from "../assets/images/projects/cansat/cansat_08.JPG";
import uav01 from "../assets/images/projects/uav/uav_01.jpg";
import uav03 from "../assets/images/projects/uav/uav_03.jpg";

/**
 * Ensures only the first non-empty line of an Instagram caption is displayed,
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

/**
 * Starter sample items using your existing photos so the masonry grid,
 * hover rollover, and multi-photo carousel lightbox work immediately.
 * Once `npm run sync:gallery -- /path/to/instagram-export` populates
 * `src/data/gallery.json`, synced @yigon_ posts automatically take over.
 */
const STARTER_GALLERY = [
  {
    id: "sample-kelowna",
    images: [kelownaImg],
    caption: "Summer afternoon overlooking Okanagan Lake",
    location: "Kelowna, BC",
  },
  {
    id: "sample-costa-rica-build",
    images: [costaRica01, costaRica02, costaRica09],
    caption: "Building with the community near Barbilla National Park",
    location: "Las Brisas de Pacuarito, Costa Rica",
  },
  {
    id: "sample-berlin-field",
    images: [berlin08, berlin03, berlin07],
    caption: "Launch day field testing during summer exchange",
    location: "Berlin, Germany",
  },
  {
    id: "sample-calgary-evening",
    images: [calgaryImg],
    caption: "Golden hour patio",
    location: "Calgary, AB",
  },
  {
    id: "sample-uav-airfield",
    images: [uav01, uav03],
    caption: "Fixed-wing composite flight prep",
    location: "Alberta, Canada",
  },
  {
    id: "sample-costa-rica-vertical",
    images: [costaRica03],
    caption: "Tropical mornings on site",
    location: "Limón Province, Costa Rica",
  },
];

const rawItems =
  Array.isArray(syncedPosts) && syncedPosts.length > 0
    ? syncedPosts
    : STARTER_GALLERY;

export const GALLERY_ITEMS = rawItems
  .map((item, idx) => {
    const imgs = (
      Array.isArray(item.images) && item.images.length > 0
        ? item.images
        : item.src
          ? [item.src]
          : []
    )
      .map((src) =>
        Array.isArray(syncedPosts) && syncedPosts.length > 0
          ? resolveImageUrl(src)
          : src,
      )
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
