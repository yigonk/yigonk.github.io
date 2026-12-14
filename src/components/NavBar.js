import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import brandLogo from "../assets/images/brand-logo.png";

const SECTIONS = ["about", "projects", "experience", "contact"];
const MENU_CLOSE_SCROLL_DELTA = 120;

const GalleryIcon = ({ size = 24 }) => (
  <svg
    className="nav__icon"
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="3"
      y="3"
      width="18"
      height="18"
      rx="5.2"
      stroke="currentColor"
      strokeWidth="1.55"
    />
    <circle
      cx="12"
      cy="12"
      r="4.2"
      stroke="currentColor"
      strokeWidth="1.55"
    />
    <circle cx="17.3" cy="6.8" r="1.05" fill="currentColor" />
  </svg>
);

const NavBar = () => {
  const { pathname } = useLocation();
  const headerRef = useRef(null);
  const menuOpenScrollY = useRef(0);
  const photoLastScrollY = useRef(0);
  const photoOffsetRef = useRef(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("");
  const [solid, setSolid] = useState(false);
  const [photoNavHidden, setPhotoNavHidden] = useState(false);
  const [photoNavReady, setPhotoNavReady] = useState(false);

  const isPhoto = pathname.startsWith("/photo");

  // Gallery (/photo): slow entrance fade for centered logo + scroll-speed-matched hide/reveal
  useEffect(() => {
    const header = headerRef.current;
    photoOffsetRef.current = 0;
    setPhotoNavHidden(false);

    if (!isPhoto) {
      setPhotoNavReady(false);
      if (header) {
        header.style.removeProperty("--photoNavY");
      }
      return undefined;
    }

    setMenuOpen(false);
    setPhotoNavReady(false);
    if (header) {
      header.style.setProperty("--photoNavY", "0px");
    }

    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setPhotoNavReady(true);
      });
    });

    photoLastScrollY.current = Math.max(window.scrollY || 0, 0);

    const onPhotoScroll = () => {
      const currentY = Math.max(window.scrollY || 0, 0);
      const navH = (headerRef.current?.offsetHeight || 56) + 2;

      if (currentY <= 0) {
        photoOffsetRef.current = 0;
        photoLastScrollY.current = 0;
        headerRef.current?.style.setProperty("--photoNavY", "0px");
        setPhotoNavHidden(false);
        return;
      }

      const delta = currentY - photoLastScrollY.current;
      photoLastScrollY.current = currentY;
      if (delta === 0) return;

      // Move 1:1 with scrolling speed: hides immediately as user scrolls down, reveals smoothly as user scrolls up
      const nextOffset = Math.max(-navH, Math.min(0, photoOffsetRef.current - delta));
      photoOffsetRef.current = nextOffset;
      headerRef.current?.style.setProperty("--photoNavY", `${nextOffset.toFixed(1)}px`);
      setPhotoNavHidden(nextOffset <= -navH + 1);
    };

    window.addEventListener("scroll", onPhotoScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.removeEventListener("scroll", onPhotoScroll);
    };
  }, [isPhoto, pathname]);

  // Glass state: dark translucent over hero, light frosted glass once passing hero bottom boundary
  useEffect(() => {
    const onScroll = () => {
      if (pathname !== "/") {
        setSolid(true);
        return;
      }

      const navHeight = headerRef.current?.offsetHeight || 56;
      const heroEl = document.getElementById("home");

      if (heroEl) {
        const heroBottom = heroEl.getBoundingClientRect().bottom;
        setSolid(heroBottom <= navHeight);
      } else {
        setSolid(window.scrollY >= Math.max(window.innerHeight - navHeight, 80));
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  // Dismiss dropdown after an intentional scroll, Escape key, or outside click
  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }

    menuOpenScrollY.current = window.scrollY;

    const onScroll = () => {
      if (Math.abs(window.scrollY - menuOpenScrollY.current) >= MENU_CLOSE_SCROLL_DELTA) {
        setMenuOpen(false);
      }
    };

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    const onPointerDown = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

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

  const handleSectionClick = (event, id) => {
    close();
    if (pathname === "/") {
      const el = document.getElementById(id);
      if (el) {
        event.preventDefault();
        el.scrollIntoView({ behavior: "smooth" });
        window.history.replaceState(null, "", `/#${id}`);
      }
    }
  };

  const handleBrandClick = (event) => {
    close();
    if (typeof window === "undefined") return;

    if (pathname === "/") {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      if (window.location.hash) {
        window.history.replaceState(null, "", "/");
      }
    }
  };

  const dropdownTabIndex = menuOpen ? undefined : -1;

  return (
    <header
      ref={headerRef}
      className={`nav ${solid ? "nav--glass" : "nav--clear"} ${
        isPhoto
          ? `nav--dark nav--photo${photoNavReady ? " nav--photoReady" : ""}${photoNavHidden ? " nav--hidden" : ""}`
          : ""
      }`}
    >
      <div className="nav__wrap">
        {/* Left: brand (centered on Gallery via nav--photo) */}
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

        {/* Center links & right controls (omitted on Gallery for centered-logo minimal mood) */}
        {!isPhoto && (
          <>
            <nav className="nav__center" aria-label="Primary navigation">
              <Link
                to={{ pathname: "/", hash: "#about" }}
                onClick={(e) => handleSectionClick(e, "about")}
                className={`nav__link${active === "about" ? " nav__link--active" : ""}`}
              >
                About
              </Link>
              <Link
                to={{ pathname: "/", hash: "#projects" }}
                onClick={(e) => handleSectionClick(e, "projects")}
                className={`nav__link${active === "projects" ? " nav__link--active" : ""}`}
              >
                Projects
              </Link>
              <Link
                to={{ pathname: "/", hash: "#experience" }}
                onClick={(e) => handleSectionClick(e, "experience")}
                className={`nav__link${active === "experience" ? " nav__link--active" : ""}`}
              >
                Experience
              </Link>
              <Link
                to={{ pathname: "/", hash: "#contact" }}
                onClick={(e) => handleSectionClick(e, "contact")}
                className={`nav__link${active === "contact" ? " nav__link--active" : ""}`}
              >
                Contact
              </Link>
            </nav>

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
                className={`nav__toggle${menuOpen ? " nav__toggle--open" : ""}`}
                aria-expanded={menuOpen}
                aria-controls="nav-menu"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <span />
                <span />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Mobile dropdown (main site only) */}
      {!isPhoto && (
        <div
          id="nav-menu"
          className={`nav__dropdown${menuOpen ? " nav__dropdown--open" : ""}`}
          aria-hidden={!menuOpen}
          onClick={close}
        >
          <Link
            to={{ pathname: "/", hash: "#about" }}
            onClick={(e) => handleSectionClick(e, "about")}
            tabIndex={dropdownTabIndex}
            className={`nav__dlink${active === "about" ? " nav__dlink--active" : ""}`}
          >
            About
          </Link>
          <Link
            to={{ pathname: "/", hash: "#projects" }}
            onClick={(e) => handleSectionClick(e, "projects")}
            tabIndex={dropdownTabIndex}
            className={`nav__dlink${active === "projects" ? " nav__dlink--active" : ""}`}
          >
            Projects
          </Link>
          <Link
            to={{ pathname: "/", hash: "#experience" }}
            onClick={(e) => handleSectionClick(e, "experience")}
            tabIndex={dropdownTabIndex}
            className={`nav__dlink${active === "experience" ? " nav__dlink--active" : ""}`}
          >
            Experience
          </Link>
          <Link
            to={{ pathname: "/", hash: "#contact" }}
            onClick={(e) => handleSectionClick(e, "contact")}
            tabIndex={dropdownTabIndex}
            className={`nav__dlink${active === "contact" ? " nav__dlink--active" : ""}`}
          >
            Contact
          </Link>
          <Link to="/photo" tabIndex={dropdownTabIndex} className="nav__dlink">
            Gallery
          </Link>
        </div>
      )}
    </header>
  );
};

export default NavBar;
