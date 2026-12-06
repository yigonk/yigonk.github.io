import React, { useMemo, useRef, useState } from "react";
import { SectionHeading } from "../components/BlueprintArrow";
import { EXPERIENCES, EXPERIENCE_LOGOS } from "../data/experience";

const Experience = () => {
  const [selIndex, setSelIndex] = useState(0);
  const touchState = useRef({
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    active: false,
  });

  const sel = useMemo(() => EXPERIENCES[selIndex], [selIndex]);

  const showIndex = (nextIndex) => {
    const count = EXPERIENCES.length;
    if (!count) return;
    const normalized = (nextIndex + count) % count;
    setSelIndex(normalized);
  };

  const showPrev = () => showIndex(selIndex - 1);
  const showNext = () => showIndex(selIndex + 1);

  const onTouchStart = (event) => {
    if (!event.touches || event.touches.length !== 1) {
      return;
    }
    const touch = event.touches[0];
    touchState.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      lastX: touch.clientX,
      lastY: touch.clientY,
      active: true,
    };
  };

  const onTouchMove = (event) => {
    if (
      !touchState.current.active ||
      !event.touches ||
      event.touches.length !== 1
    ) {
      return;
    }
    const touch = event.touches[0];
    touchState.current.lastX = touch.clientX;
    touchState.current.lastY = touch.clientY;
  };

  const onTouchEnd = () => {
    if (!touchState.current.active) {
      return;
    }
    const { startX, startY, lastX, lastY } = touchState.current;
    touchState.current.active = false;

    const dx = lastX - startX;
    const dy = lastY - startY;

    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.2) {
      return;
    }

    if (dx < 0) {
      showNext();
    } else {
      showPrev();
    }
  };

  return (
    <section
      id="experience"
      className="section experience"
      style={{
        "--railTop": "88px",
        "--railH": "calc(100vh - 128px)",
        "--panelMax": "50vh",
        "--panelW": "560px",
      }}
    >
      <SectionHeading>Experience</SectionHeading>

      {/* centered inner container only */}
      <div className="exp__center">
        <div className="exp__wrap">
          {/* Left rail */}
          <nav className="exp__rail" aria-label="Experience timeline">
            <ol className="exp__list">
              {EXPERIENCES.map((it, index) => {
                const active = sel.id === it.id;
                return (
                  <li key={it.id} className="exp__li">
                    <button
                      type="button"
                      className={`exp__dot${active ? " is-active" : ""}`}
                      onClick={() => {
                        setSelIndex(index);
                      }}
                      aria-label={`${it.label} — ${it.date}`}
                      title={`${it.label} • ${it.date}`}
                      aria-current={active ? "true" : "false"}
                    >
                      {EXPERIENCE_LOGOS[it.id] ? (
                        <img
                          src={EXPERIENCE_LOGOS[it.id]}
                          alt=""
                          className="exp__dotImg"
                          loading="lazy"
                          decoding="async"
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="exp__dotFallback" aria-hidden="true">
                          {it.label.charAt(0)}
                        </span>
                      )}
                      <span className="sr-only">{it.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          {/* Right panel: tall, scrollable, sticky header */}
          <article
            className="exp__panel"
            role="region"
            aria-label={`${sel.title} story`}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchEnd}
          >
            <div className="exp__scroll">
              <header className="exp__head">
                {EXPERIENCE_LOGOS[sel.id] && (
                  <img
                    className="exp__logo"
                    src={EXPERIENCE_LOGOS[sel.id]}
                    alt={`${sel.org} logo`}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <div className="exp__headText">
                  <h3 className="exp__title">
                    {sel.title} — {sel.org}
                  </h3>
                  <div className="exp__meta">
                    {[sel.date, sel.location].filter(Boolean).join(" • ")}
                  </div>
                </div>
              </header>

              <div className="exp__storywrap">
                {Array.isArray(sel.story) ? (
                  sel.story.map((paragraph, index) => (
                    <p key={index} className="exp__story">
                      {paragraph}
                    </p>
                  ))
                ) : (
                  <p className="exp__story">{sel.story}</p>
                )}
              </div>
            </div>
          </article>
          <div
            className="exp__slider"
            role="group"
            aria-label="Experience slider"
          >
            {EXPERIENCES.map((it, index) => {
              const active = index === selIndex;
              return (
                <button
                  key={it.id}
                  type="button"
                  className={`exp__slideDot${active ? " is-active" : ""}`}
                  onClick={() => showIndex(index)}
                  aria-label={`Show ${it.label}`}
                  aria-pressed={active ? "true" : "false"}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
