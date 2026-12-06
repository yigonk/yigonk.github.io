import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import brandLogo from "../assets/images/brand-logo.png";

const SECTIONS = ["about", "projects", "experience", "contact"];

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
          >
            <img
              src={brandLogo}
              alt=""
              className="nav__logo"
              width="34"
              height="34"
              aria-hidden="true"
            />
            <span className="nav__brandText">
              Yigon&apos;s <span className="nav__brandSub">Workshop</span>
            </span>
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

        {/* Right: Photo link (hidden on Photo via nav--compact) + hamburger */}
        <div className="nav__right">
          <Link to="/photo" className="nav__link nav__photo">
            Photo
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
          Photo
        </Link>
      </div>
    </header>
  );
};

export default NavBar;
