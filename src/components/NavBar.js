import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import brandLogo from "../assets/images/brand-logo.png";

const SECTIONS = ["about", "projects", "experience", "contact"];

const GalleryIcon = ({ size = 22 }) => (
  <svg
    className="nav__icon"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="2.75"
      y="2.75"
      width="18.5"
      height="18.5"
      rx="5.5"
      stroke="currentColor"
      strokeWidth="2.1"
    />
    <circle cx="8.6" cy="8.6" r="2.1" fill="currentColor" />
    <path
      d="M3.4 17.4L7.7 13.7C8.6 12.9 9.9 13 10.7 13.8C11.4 14.5 12.6 14.5 13.4 13.8L16.2 11.4C17.2 10.6 18.6 10.6 19.6 11.5L21 12.7V16.5C21 19 19 21 16.5 21H7.5C5.2 21 3.4 19.4 3.4 17.4Z"
      fill="currentColor"
    />
  </svg>
);

const NavBar = () => {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const [solid, setSolid] = useState(false);

  const isPhoto = pathname.startsWith("/photo");

  // Glass state: black-transparent over hero, light frosted glass after scroll
  useEffect(() => {
    const onScroll = () => {
      const onHome = pathname === "/";
      const atTop = window.scrollY < 80;
      setSolid(!(onHome && atTop));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Scroll spy (home only)
  useEffect(() => {
    if (pathname !== "/") {
      setActive("");
      return undefined;
    }

    const rawNavH = getComputedStyle(document.documentElement)
      .getPropertyValue("--navH")
      .trim();
    const parsedNavH = parseInt(rawNavH.replace("px", ""), 10);
    const topOffset = (Number.isFinite(parsedNavH) ? parsedNavH : 56) + 1;

    if (typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: `-${topOffset}px 0px -75% 0px`, threshold: 0 },
    );

    const els = SECTIONS.map((id) => document.getElementById(id)).filter(
      Boolean,
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [pathname]);

  const close = () => setMenuOpen(false);

  const handleBrandClick = (event) => {
    close();
    if (typeof window === "undefined") return;

    if (pathname === "/" && window.location.hash === "#home") {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header
      className={`nav ${solid ? "nav--glass" : "nav--clear"} ${
        isPhoto ? "nav--dark nav--compact nav--showToggle" : ""
      }`}
    >
      <div className="nav__wrap">
        {/* Left: brand */}
        <div className="nav__brand">
          <Link
            to={{ pathname: "/", hash: "#home" }}
            onClick={handleBrandClick}
            className="nav__brandLink"
            aria-label="Yigon Kim — Home"
          >
            <img
              src={brandLogo}
              alt=""
              className="nav__logo"
              width="36"
              height="36"
              aria-hidden="true"
            />
          </Link>
        </div>

        {/* Center links (hidden on Photo via nav--compact) */}
        <nav className="nav__center" aria-label="Primary navigation">
          <a
            href="/#about"
            className={`nav__link${active === "about" ? " nav__link--active" : ""}`}
          >
            About
          </a>
          <a
            href="/#projects"
            className={`nav__link${active === "projects" ? " nav__link--active" : ""}`}
          >
            Projects
          </a>
          <a
            href="/#experience"
            className={`nav__link${active === "experience" ? " nav__link--active" : ""}`}
          >
            Experience
          </a>
          <a
            href="/#contact"
            className={`nav__link${active === "contact" ? " nav__link--active" : ""}`}
          >
            Contact
          </a>
        </nav>

        {/* Right: Gallery icon (desktop icon-only, hidden on Gallery via nav--compact) + hamburger */}
        <div className="nav__right">
          <Link
            to="/photo"
            className="nav__link nav__photo"
            aria-label="Gallery"
            title="Gallery"
          >
            <GalleryIcon size={24} />
          </Link>

          <button
            type="button"
            className="nav__toggle"
            aria-expanded={menuOpen}
            aria-controls="nav-menu"
            aria-label="Open menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      {/* Mobile/compact dropdown */}
      <div
        id="nav-menu"
        className={`nav__dropdown${menuOpen ? " nav__dropdown--open" : ""}`}
        onClick={close}
      >
        <a
          href="/#about"
          className={`nav__dlink${active === "about" ? " nav__dlink--active" : ""}`}
        >
          About
        </a>
        <a
          href="/#projects"
          className={`nav__dlink${active === "projects" ? " nav__dlink--active" : ""}`}
        >
          Projects
        </a>
        <a
          href="/#experience"
          className={`nav__dlink${active === "experience" ? " nav__dlink--active" : ""}`}
        >
          Experience
        </a>
        <a
          href="/#contact"
          className={`nav__dlink${active === "contact" ? " nav__dlink--active" : ""}`}
        >
          Contact
        </a>
        <Link to="/photo" className="nav__dlink">
          <GalleryIcon size={19} />
          <span>Gallery</span>
        </Link>
      </div>
    </header>
  );
};

export default NavBar;
