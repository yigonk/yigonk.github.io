import React from "react";

/**
 * Minimalist ASME Y14.2 / ISO 128 engineering blueprint dimension line (3:1 arrowheads)
 * paired with a section heading.
 */
export const SectionHeading = ({ children, className = "" }) => {
  return (
    <div className={`bp-heading${className ? ` ${className}` : ""}`}>
      <h2 className="bp-heading__title">{children}</h2>
      <span className="bp-heading__rule" aria-hidden="true">
        <svg
          className="bp-heading__cap bp-heading__cap--start"
          viewBox="0 0 14 12"
          width="14"
          height="12"
          focusable="false"
        >
          <line
            x1="1"
            y1="1"
            x2="1"
            y2="11"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <polygon points="1.5,6 13.5,3.2 13.5,8.8" fill="currentColor" />
        </svg>
        <span className="bp-heading__line" />
        <svg
          className="bp-heading__cap bp-heading__cap--end"
          viewBox="0 0 14 12"
          width="14"
          height="12"
          focusable="false"
        >
          <polygon points="12.5,6 0.5,3.2 0.5,8.8" fill="currentColor" />
          <line
            x1="13"
            y1="1"
            x2="13"
            y2="11"
            stroke="currentColor"
            strokeWidth="1.15"
          />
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
      <line
        x1="0"
        y1="5"
        x2="18"
        y2="5"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <polygon points="27,5 16.5,2.2 16.5,7.8" fill="currentColor" />
    </svg>
  );
};
