import React, { useEffect, useMemo, useState } from "react";
import GalleryLightbox from "../components/GalleryLightbox";
import { GALLERY_ITEMS } from "../data/gallery";

const getColumnCount = (width) => {
  if (width <= 560) return 1;
  if (width <= 980) return 2;
  return 3;
};

const CarouselBadge = () => (
  <span className="photo-tile__badge" aria-hidden="true">
    <svg viewBox="0 0 20 20" width="15" height="15" fill="none">
      <rect
        x="3"
        y="5"
        width="11"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M6.5 3H15C16.1 3 17 3.9 17 5V13.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  </span>
);

const Photo = () => {
  const [ready, setReady] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [colCount, setColCount] = useState(() =>
    typeof window !== "undefined" ? getColumnCount(window.innerWidth) : 3,
  );

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const onResize = () => setColCount(getColumnCount(window.innerWidth));
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Distribute items left-to-right, top-to-bottom (latest -> oldest across rows)
  const columns = useMemo(() => {
    const cols = Array.from({ length: colCount }, () => []);
    GALLERY_ITEMS.forEach((item, idx) => {
      cols[idx % colCount].push({ item, idx });
    });
    return cols;
  }, [colCount]);

  return (
    <div className={`page page--dark photo${ready ? " photo--ready" : ""}`}>
      <h1 className="sr-only">Gallery</h1>

      <div className="photo__wall" aria-label="Photography gallery">
        <div
          className="photo__masonry"
          style={{ "--galleryCols": colCount }}
        >
          {columns.map((col, colIdx) => (
            <div key={colIdx} className="photo__col">
              {col.map(({ item, idx }) => {
                const label =
                  [item.caption, item.location].filter(Boolean).join(" — ") ||
                  `Photo ${idx + 1}`;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="photo-tile"
                    aria-label={label}
                    onClick={() => setActiveIndex(idx)}
                  >
                    <img
                      className="photo-tile__img"
                      src={item.cover}
                      alt={item.caption || item.location || ""}
                      loading="lazy"
                      decoding="async"
                    />

                    {item.images.length > 1 && <CarouselBadge />}

                    <div className="photo-tile__overlay" aria-hidden="true">
                      {item.caption && (
                        <span className="photo-tile__caption">
                          {item.caption}
                        </span>
                      )}
                      {item.location && (
                        <span className="photo-tile__location">
                          {item.location}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <GalleryLightbox
        items={GALLERY_ITEMS}
        activeIndex={activeIndex}
        onChangeIndex={setActiveIndex}
        onClose={() => setActiveIndex(null)}
      />
    </div>
  );
};

export default Photo;
