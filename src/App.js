import React, {
  Suspense,
  lazy,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import NavBar from "./components/NavBar";
import Footer from "./components/Footer";
import ScrollToHash from "./components/ScrollToHash";
import Home from "./views/Home";
import { applySeasonTheme } from "./config/seasonTheme";

const Photo = lazy(() => import("./views/Photo"));

const EXIT_DURATION = 240;
const ENTER_DURATION = 400;

const DARK_ROUTES = new Set(["/photo"]);

const App = () => {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [stage, setStage] = useState("idle");
  const exitingDarkRef = useRef(false);

  useLayoutEffect(() => {
    applySeasonTheme();
  }, [location.search]);

  useEffect(() => {
    if (stage === "exiting") {
      exitingDarkRef.current = DARK_ROUTES.has(displayLocation.pathname);
    } else if (stage === "idle") {
      exitingDarkRef.current = false;
    }
  }, [stage, displayLocation.pathname]);

  const displayPath = displayLocation.pathname;
  const targetPath = location.pathname;
  const displayIsDark = DARK_ROUTES.has(displayPath);
  const targetIsDark = DARK_ROUTES.has(targetPath);

  const shellIsDark = (() => {
    if (stage === "exiting") {
      return displayIsDark || targetIsDark;
    }

    if (stage === "entering") {
      return targetIsDark || exitingDarkRef.current;
    }

    return targetIsDark;
  })();

  useLayoutEffect(() => {
    if (shellIsDark) {
      document.body.classList.add("body--dark");
    } else {
      document.body.classList.remove("body--dark");
    }
    return () => {
      document.body.classList.remove("body--dark");
    };
  }, [shellIsDark]);

  useEffect(() => {
    if (location.pathname !== displayLocation.pathname) {
      if (stage === "idle") {
        setStage("exiting");
      }
      return;
    }

    // Same route, updated hash/search -> sync displayLocation immediately so ScrollToHash runs
    if (
      location.hash !== displayLocation.hash ||
      location.search !== displayLocation.search
    ) {
      setDisplayLocation(location);
    }
  }, [location, displayLocation, stage]);

  useEffect(() => {
    let timeout;
    if (stage === "entering") {
      timeout = window.setTimeout(() => setStage("idle"), ENTER_DURATION);
    } else if (stage === "exiting") {
      timeout = window.setTimeout(() => {
        setDisplayLocation(location);
        setStage("entering");
      }, EXIT_DURATION);
    }
    return () => {
      if (timeout) window.clearTimeout(timeout);
    };
  }, [stage, location]);

  const contentStage = useMemo(() => {
    if (stage === "entering") return "entering";
    if (stage === "exiting") return "exiting";
    return "idle";
  }, [stage]);

  return (
    <>
      <NavBar />
      <main id="main" className="page-shell">
        <ScrollToHash targetLocation={displayLocation} />
        <div
          className={`page-shell__content page-shell__content--${contentStage}`}
        >
          <Suspense fallback={null}>
            <Routes location={displayLocation}>
              <Route path="/" element={<Home />} />
              <Route path="/photo" element={<Photo />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </Suspense>
        </div>
      </main>
      <Footer forceDark={shellIsDark} />
    </>
  );
};

export default App;
