import React from "react";

/**
 * Minimalist ASME Y14.2 / ISO 128 engineering dimension line (3:1 arrowheads)
 * with the section title centered between the arrowheads:
 *   |◄──────  Title  ──────►|
 */
export const SectionHeading = ({ children, className = "" }) => {
  return (
    <div className={`bp-heading${className ? ` ${className}` : ""}`}>
      <span className="bp-heading__rule" aria-hidden="true">
        <svg
          className="bp-heading__cap"
          viewBox="0 0 14 12"
          width="14"
          height="12"
          focusable="false"
        >
          <line x1="1" y1="1" x2="1" y2="11" stroke="currentColor" strokeWidth="1.15" />
          <polygon points="1.5,6 13.5,3.2 13.5,8.8" fill="currentColor" />
        </svg>
        <span className="bp-heading__line" />
      </span>

      <h2 className="bp-heading__title">{children}</h2>

      <span className="bp-heading__rule" aria-hidden="true">
        <span className="bp-heading__line" />
        <svg
          className="bp-heading__cap"
          viewBox="0 0 14 12"
          width="14"
          height="12"
          focusable="false"
        >
          <polygon points="12.5,6 0.5,3.2 0.5,8.8" fill="currentColor" />
          <line x1="13" y1="1" x2="13" y2="11" stroke="currentColor" strokeWidth="1.15" />
        </svg>
      </span>
    </div>
  );
};

/**
 * Minimalist 3:1 engineering blueprint leader arrow for action links.
 */
export const BlueprintArrow = ({ className = "" }) => {
  return (
    <svg
      className={`bp-arrow${className ? ` ${className}` : ""}`}
      viewBox="0 0 28 10"
      width="24"
      height="10"
      aria-hidden="true"
      focusable="false"
    >
      <line x1="0" y1="5" x2="18" y2="5" stroke="currentColor" strokeWidth="1.25" />
      <polygon points="27,5 16.5,2.2 16.5,7.8" fill="currentColor" />
    </svg>
  );
};

/**
 * Compact 3:1 ASME leader pointer for blueprint spec rows.
 */
export const BlueprintTick = ({ className = "" }) => {
  return (
    <svg
      className={`bp-tick${className ? ` ${className}` : ""}`}
      viewBox="0 0 18 8"
      width="16"
      height="8"
      aria-hidden="true"
      focusable="false"
    >
      <line x1="0" y1="4" x2="9.5" y2="4" stroke="currentColor" strokeWidth="1.15" />
      <polygon points="17.5,4 8.5,1.6 8.5,6.4" fill="currentColor" />
    </svg>
  );
};
