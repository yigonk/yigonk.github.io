import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { BlueprintArrow } from "./BlueprintArrow";

const ProjectModal = ({ item, onClose }) => {
  const closeBtnRef = useRef(null);
  const prevFocusRef = useRef(null);

  // keep hooks unconditional; guard logic inside
  useEffect(() => {
    if (!item) {
      return undefined;
    }
    prevFocusRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      if (prevFocusRef.current && typeof prevFocusRef.current.focus === "function") {
        prevFocusRef.current.focus();
      }
    };
  }, [item, onClose]);

  if (!item) {
    return null;
  }

  const meta = [item.date, item.location, item.affiliate].filter(Boolean);

  return createPortal(
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title} details`}
      onClick={() => {
        onClose();
      }}
    >
      <div
        className="modal__panel"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <button
          ref={closeBtnRef}
          className="modal__close"
          type="button"
          aria-label="Close"
          onClick={() => {
            onClose();
          }}
        >
          <svg
            viewBox="0 0 20 20"
            width="14"
            height="14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 5L15 15M15 5L5 15"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>

        {/* scrollable content */}
        <div className="modal__scroll">
          <div
            className="modal__media"
            style={{ backgroundImage: `url(${item.cover})` }}
          />
          <div className="modal__body">
            <h3 className="modal__title">{item.title}</h3>

            {meta.length > 0 && (
              <div className="modal__meta">{meta.join(" • ")}</div>
            )}

            {item.keywords && item.keywords.length > 0 && (
              <div className="modal__tags">
                {item.keywords.map((k, i) => {
                  return (
                    <span key={i} className="tag">
                      {k}
                    </span>
                  );
                })}
              </div>
            )}

            {Array.isArray(item.sections) && item.sections.length > 0 ? (
              <div className="modal__sections">
                {item.sections.map((sec, i) => (
                  <div key={i} className="modal__section">
                    <h4 className="modal__sectionLabel">{sec.label}</h4>
                    <p className="modal__desc">{sec.body}</p>
                  </div>
                ))}
              </div>
            ) : Array.isArray(item.description) ? (
              item.description.map((para, i) => (
                <p key={i} className="modal__desc">
                  {para}
                </p>
              ))
            ) : (
              <p className="modal__desc">
                {item.description || "More details coming soon."}
              </p>
            )}

            {item.link && (
              <p className="modal__linkWrap">
                <a
                  href={item.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bp-link"
                >
                  <span>{item.link.label}</span>
                  <BlueprintArrow />
                </a>
              </p>
            )}

            {/* additional images */}
            {item.images && item.images.length > 0 && (
              <div className="modal__gallery">
                {item.images.map((src, i) => {
                  return (
                    <figure key={i} className="g">
                      <img
                        src={src}
                        alt={`${item.title} img ${i + 1}`}
                        loading="lazy"
                        decoding="async"
                      />
                    </figure>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default ProjectModal;
