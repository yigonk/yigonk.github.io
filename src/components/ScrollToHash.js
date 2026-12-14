import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToHash = ({ targetLocation }) => {
  const routerLocation = useLocation();
  const activeLocation = targetLocation || routerLocation;
  const { pathname, hash } = activeLocation;

  useEffect(() => {
    if (hash) {
      if (hash === "#home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      let id = hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch (_) {
        // Keep raw id if percent-encoding is malformed
      }

      const el = id ? document.getElementById(id) : null;
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    if (pathname !== "/") {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
};

export default ScrollToHash;
