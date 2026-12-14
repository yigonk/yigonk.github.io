import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const GalleryLightbox = ({ items, activeIndex, onChangeIndex, onClose }) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const touchRef = useRef({ startX: 0, startY: 0, active: false });
  const pendingSlideRef = useRef(null);
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  const item =
    activeIndex !== null && activeIndex >= 0 && activeIndex < items.length
      ? items[activeIndex]
      : null;

  useEffect(() => {
    if (pendingSlideRef.current !== null) {
      setSlideIndex(pendingSlideRef.current);
      pendingSlideRef.current = null;
      return;
    }
    setSlideIndex(0);
  }, [activeIndex]);

  const goPrev = useCallback(() => {
    if (!item) return;
    if (slideIndex > 0) {
      setSlideIndex((s) => s - 1);
      return;
    }
    const prevIdx = (activeIndex - 1 + items.length) % items.length;
    const prevItem = items[prevIdx];
    pendingSlideRef.current = Math.max(0, (prevItem?.images?.length || 1) - 1);
    onChangeIndex(prevIdx);
  }, [item, slideIndex, activeIndex, items, onChangeIndex]);

  const goNext = useCallback(() => {
    if (!item) return;
    if (slideIndex < item.images.length - 1) {
      setSlideIndex((s) => s + 1);
      return;
    }
    const nextIdx = (activeIndex + 1) % items.length;
    pendingSlideRef.current = 0;
    onChangeIndex(nextIdx);
  }, [item, slideIndex, activeIndex, items, onChangeIndex]);

  const isOpen = Boolean(item);

  useEffect(() => {
    if (!isOpen) return undefined;
    prevFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    return () => {
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === "function") {
        prevFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!item) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [item, onClose, goPrev, goNext]);

  if (!item) {
    return null;
  }

  const currentSrc = item.images[slideIndex] || item.cover;
  const hasMultipleSlides = item.images.length > 1;

  const onTouchStart = (e) => {
    if (!e.touches || e.touches.length !== 1) return;
    touchRef.current = {
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
      active: true,
    };
  };

  const onTouchEnd = (e) => {
    if (!touchRef.current.active || !e.changedTouches?.length) return;
    touchRef.current.active = false;
    const dx = e.changedTouches[0].clientX - touchRef.current.startX;
    const dy = e.changedTouches[0].clientY - touchRef.current.startY;
    if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    if (dx < 0) {
      goNext();
    } else {
      goPrev();
    }
  };

  return createPortal(
    <div
      className="glightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.caption || "Photo viewer"}
      onClick={onClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <button
        ref={closeBtnRef}
        type="button"
        className="glightbox__close"
        aria-label="Close photo"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
          <path
            d="M6 6L18 18M18 6L6 18"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>

      <button
        type="button"
        className="glightbox__nav glightbox__nav--prev"
        aria-label="Previous photo"
        onClick={(e) => {
          e.stopPropagation();
          goPrev();
        }}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">
          <path
            d="M15 5L8 12L15 19"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <figure
        className="glightbox__stage"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          key={currentSrc}
          className="glightbox__img"
          src={currentSrc}
          alt={item.caption || item.location || "Gallery photograph"}
          decoding="async"
        />

        {hasMultipleSlides && (
          <div className="glightbox__dots" role="tablist" aria-label="Post slides">
            {item.images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === slideIndex}
                aria-label={`Slide ${idx + 1} of ${item.images.length}`}
                className={`glightbox__dot${idx === slideIndex ? " is-active" : ""}`}
                onClick={() => setSlideIndex(idx)}
              />
            ))}
          </div>
        )}

        {(item.caption || item.location) && (
          <figcaption className="glightbox__meta">
            {item.caption && (
              <div className="glightbox__caption">{item.caption}</div>
            )}
            {item.location && (
              <div className="glightbox__location">{item.location}</div>
            )}
          </figcaption>
        )}
      </figure>

      <button
        type="button"
        className="glightbox__nav glightbox__nav--next"
        aria-label="Next photo"
        onClick={(e) => {
          e.stopPropagation();
          goNext();
        }}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true">
          <path
            d="M9 5L16 12L9 19"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>,
    document.body,
  );
};

export default GalleryLightbox;
