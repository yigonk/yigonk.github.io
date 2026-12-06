import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import brandLogo from "../assets/images/brand-logo.png";

const SECTIONS = ["about", "projects", "experience", "contact"];

const GalleryIcon = ({ size = 24 }) => (
  <svg
    className="nav__icon"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth="1.45"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="2.4" />
    <circle cx="15.2" cy="8.4" r="2.2" />
    <path d="M3 16.4L8.6 10.8C9 10.4 9.6 10.4 10 10.8L14 14.8" />
    <path d="M9.6 21L15.6 14.8C16 14.4 16.6 14.4 17 14.8L21 18.8" />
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
