import React, { useEffect, useRef } from "react";
import heroImg from "../assets/images/hero.jpg";
import { BlueprintArrow } from "./BlueprintArrow";

const Hero = ({ onSelectPillar }) => {
  const ref = useRef(null);

  /* synchronized parallax: background photo and text share the same scroll range
     so text glides monotonically downward relative to the photo with zero reversal */
  useEffect(() => {
    const el = ref.current;
    if (!el) {
      return undefined;
    }
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      el.style.setProperty("--pY", "0px");
      el.style.setProperty("--textY", "0px");
      return undefined;
    }
    let ticking = false;
    const onScroll = () => {
      if (ticking) {
        return;
      }
      ticking = true;
      requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const range = Math.max(r.height * 0.6, 1);
        const progress = Math.min(Math.max((window.scrollY || 0) / range, 0), 1);
        const isCompact = window.innerWidth <= 1024;
        const bgMax = isCompact ? 18 : 24;
        const textRelativeMax = isCompact ? 14 : 30;

        const bgShift = progress * bgMax;
        const textShift = bgShift + progress * textRelativeMax;

        el.style.setProperty("--pY", `${bgShift.toFixed(2)}px`);
        el.style.setProperty("--textY", `${textShift.toFixed(2)}px`);
        ticking = false;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const hashtags = [
    {
      label: "View my building projects",
      href: "#projects",
      pillar: "buildings",
    },
  ];

  const handleJump = (event, item) => {
    if (item.pillar && typeof onSelectPillar === "function") {
      onSelectPillar(item.pillar);
    }
    const target = document.querySelector(item.href);
    if (target) {
      event.preventDefault();
      target.scrollIntoView?.({ behavior: "smooth" });
      window.history.replaceState(null, "", item.href);
    }
  };

  return (
    <section
      ref={ref}
      id="home"
      className="hero hero--parallax hero--left"
      style={{
        "--bgBias": "60%",
        "--heroTitle": "clamp(46px, 8vw, 88px)",
        "--titleToTag": "8px",
        "--heroTextMax": "clamp(340px, 50vw, 720px)",
        "--heroOffsetX": "36px",
        "--heroInsetMax": "320px",
        "--heroInsetStop": "1600px",
        "--heroInsetEase": ".26",
      }}
    >
      <div
        className="hero__bg"
        style={{ backgroundImage: `url(${heroImg})` }}
      />
      <div className="hero__overlay" />
      <div className="hero__sides" />

      <div className="hero__content">
        <h1
          className="hero__title hero__h1 text-gradient"
          style={{
            "--gradY": "35%",
            "--gradScale": "140%",
            "--titleGap": "8px",
          }}
        >
          <span className="line">Hello!</span>
          <span className="line">I&apos;m Yigon</span>
        </h1>
        <ul className="hero__hashtags" aria-label="Featured link">
          {hashtags.map((tag) => (
            <li key={tag.label} className="hero__hashtag">
              <a
                href={tag.href}
                className="hero__hashtagLink"
                onClick={(event) => handleJump(event, tag)}
                aria-label={`${tag.label} — Jump to Buildings projects`}
              >
                <BlueprintArrow className="hero__hashtagArrow" />
                <span>{tag.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Hero;
