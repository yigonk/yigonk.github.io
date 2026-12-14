import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { SectionHeading, BlueprintTick } from "../components/BlueprintArrow";
import { EXPERIENCES, EXPERIENCE_LOGOS } from "../data/experience";

const Experience = () => {
  const [selIndex, setSelIndex] = useState(0);
  const [slideDir, setSlideDir] = useState(0);
  const [ringRect, setRingRect] = useState(null);
  const listWrapRef = useRef(null);
  const dotRefs = useRef([]);
  const touchState = useRef({
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    active: false,
  });

  const sel = useMemo(() => EXPERIENCES[selIndex], [selIndex]);

  useLayoutEffect(() => {
    const updateRing = () => {
      const wrap = listWrapRef.current;
      const dot = dotRefs.current[selIndex];
      if (!wrap || !dot) return;
      if (dot.offsetWidth <= 0 || dot.offsetHeight <= 0) return;

      // Measure layout offsets relative to listWrap (immune to :hover translateY transforms)
      let x = 0;
      let y = 0;
      let curr = dot;
      while (curr && curr !== wrap) {
        x += curr.offsetLeft;
        y += curr.offsetTop;
        curr = curr.offsetParent;
      }

      setRingRect({
        x,
        y,
        width: dot.offsetWidth,
        height: dot.offsetHeight,
      });
    };

    updateRing();
    window.addEventListener("resize", updateRing);
    let ro;
    if (typeof ResizeObserver !== "undefined" && listWrapRef.current) {
      ro = new ResizeObserver(updateRing);
      ro.observe(listWrapRef.current);
    }
    return () => {
      window.removeEventListener("resize", updateRing);
      if (ro) ro.disconnect();
    };
  }, [selIndex]);

  const showIndex = (nextIndex, explicitDir) => {
    const count = EXPERIENCES.length;
    if (!count) return;
    const normalized = (nextIndex + count) % count;
    if (normalized === selIndex) return;
    const dir =
      typeof explicitDir === "number"
        ? explicitDir
        : normalized > selIndex
          ? 1
          : -1;
    setSlideDir(dir);
    setSelIndex(normalized);
  };

  const showPrev = () => showIndex(selIndex - 1, -1);
  const showNext = () => showIndex(selIndex + 1, 1);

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
        "--expW": "760px",
        "--railTop": "88px",
        "--railH": "calc(100vh - 128px)",
        "--panelW": "620px",
      }}
    >
      <SectionHeading>Experience</SectionHeading>

      {/* centered inner container only */}
      <div className="exp__center">
        <div className="exp__wrap">
          {/* Left rail (horizontal logo strip on mobile with sliding blue indicator) */}
          <nav className="exp__rail" aria-label="Experience timeline">
            <div ref={listWrapRef} className="exp__listWrap">
              {ringRect && (
                <span
                  className="exp__activeRing"
                  aria-hidden="true"
                  style={{
                    width: `${ringRect.width}px`,
                    height: `${ringRect.height}px`,
                    transform: `translate3d(${ringRect.x}px, ${ringRect.y}px, 0)`,
                  }}
                />
              )}
              <ol className="exp__list">
                {EXPERIENCES.map((it, index) => {
                  const active = sel.id === it.id;
                  return (
                    <li key={it.id} className="exp__li">
                      <button
                        ref={(el) => {
                          dotRefs.current[index] = el;
                        }}
                        type="button"
                        className={`exp__dot${active ? " is-active" : ""}${ringRect ? " has-ring" : ""}`}
                        onClick={() => showIndex(index)}
                        aria-label={`${it.label} — ${it.date}`}
                        title={`${it.label} • ${it.date}`}
                        aria-current={active ? "true" : undefined}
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
            </div>
          </nav>

          {/* Right panel: full-height natural card (no inner scroll trapping), swipeable on mobile */}
          <article
            className="exp__panel"
            aria-label={`${sel.title} story`}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchEnd}
          >
            <div
              key={sel.id}
              className={`exp__body${slideDir > 0 ? " exp__body--next" : slideDir < 0 ? " exp__body--prev" : ""}`}
            >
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
                {sel.theme && (
                  <p className="exp__theme">
                    <BlueprintTick className="exp__themeTick" />
                    <span>{sel.theme}</span>
                  </p>
                )}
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
        </div>
      </div>
    </section>
  );
};

export default Experience;
