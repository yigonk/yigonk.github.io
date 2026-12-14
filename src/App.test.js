import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
import NavBar from "./components/NavBar";
import Photo from "./views/Photo";
import galleryRaw from "./data/gallery.json";
import { getFirstCaptionLine } from "./data/gallery";
import { resolveSeasonTheme } from "./config/seasonTheme";

let mockLocation = { pathname: "/", search: "", hash: "" };

jest.mock(
  "react-router-dom",
  () => {
    const mockReact = require("react");
    return {
      Link: ({ children, to, ...rest }) => (
        <a href={typeof to === "string" ? to : to?.pathname || "/"} {...rest}>
          {children}
        </a>
      ),
      Routes: ({ children }) => {
        const first = mockReact.Children.toArray(children)[0];
        return first ? first.props.element : null;
      },
      Route: () => null,
      useLocation: () => mockLocation,
    };
  },
  { virtual: true },
);

describe("Yigon Kim Portfolio", () => {
  beforeEach(() => {
    mockLocation = { pathname: "/", search: "", hash: "" };
  });
  test("renders hero CTA linking to Buildings projects and filters projects by domain", () => {
    render(<App />);

    expect(screen.getByText(/I'm Yigon/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /^Projects$/i }),
    ).toBeInTheDocument();

    // Clicking "View my building projects" in Hero activates the Buildings filter tab
    const heroBuildingsLink = screen.getByRole("link", {
      name: /View my building projects/i,
    });
    fireEvent.click(heroBuildingsLink);

    const buildingsTab = screen.getByRole("tab", { name: /Buildings/i });
    expect(buildingsTab).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByRole("button", { name: /IES VE Workflow & Training System/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Scramjet CFD/i }),
    ).not.toBeInTheDocument();
  });

  test("does not expose raw phone number or plaintext email in static DOM", () => {
    const { container } = render(<App />);

    expect(container.innerHTML).not.toMatch(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/);
    expect(container.innerHTML).not.toMatch(/@gmail\.com/i);
    expect(container.innerHTML).not.toMatch(/mailto:/i);
  });

  test("resolves winter and summer themes automatically by calendar season", () => {
    expect(resolveSeasonTheme(new Date(2026, 11, 5), "")).toBe("winter");
    expect(resolveSeasonTheme(new Date(2027, 6, 15), "")).toBe("summer");
    expect(resolveSeasonTheme(new Date(2027, 3, 20), "")).toBe("winter");
    expect(resolveSeasonTheme(new Date(2027, 4, 1), "")).toBe("summer");
  });

  test("extracts only the first caption line and renders Gallery masonry + carousel lightbox", () => {
    expect(
      getFirstCaptionLine(
        "Golden hour by the lake #travel #bc\nSecond paragraph details\n📍 Kelowna, BC",
      ),
    ).toBe("Golden hour by the lake");

    render(<Photo />);
    const tiles = screen.getAllByRole("button");
    expect(tiles.length).toBeGreaterThan(0);
    fireEvent.click(tiles[0]);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    const slideTabs = screen.getAllByRole("tab");
    expect(slideTabs.length).toBeGreaterThan(1);
    expect(slideTabs[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(slideTabs[1]).toHaveAttribute("aria-selected", "true");

    // Going backward from slide 0 wraps to the previous post's last slide (not slide 0)
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(slideTabs[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    const prevPostTabs = screen.queryAllByRole("tab");
    if (prevPostTabs.length > 1) {
      expect(prevPostTabs[prevPostTabs.length - 1]).toHaveAttribute(
        "aria-selected",
        "true",
      );
    }
  });

  test("renders cross-disciplinary Technical Toolkit in About Me and 3-part ProjectModal sections", () => {
    render(<App />);

    expect(screen.getByText("CAD & CAE")).toBeInTheDocument();
    expect(screen.getByText("Engineering Analysis")).toBeInTheDocument();
    expect(screen.getByText("Design & Prototyping")).toBeInTheDocument();

    const scramjetCard = screen.getByRole("button", {
      name: /Scramjet CFD details/i,
    });
    fireEvent.click(scramjetCard);

    expect(screen.getByText("Context & Initiative")).toBeInTheDocument();
    expect(screen.getByText("Technical Approach")).toBeInTheDocument();
    expect(screen.getByText("Outcome & Takeaway")).toBeInTheDocument();
  });

  test("strips raw Unix timestamps from gallery.json metadata", () => {
    expect(Array.isArray(galleryRaw)).toBe(true);
    galleryRaw.forEach((entry) => {
      expect(entry).not.toHaveProperty("timestamp");
    });
  });

  test("renders Experience chapter themes and navigates across all 4 stories", () => {
    const { container } = render(<App />);

    expect(screen.getByText("Working Smart at Scale")).toBeInTheDocument();
    expect(container.innerHTML).not.toContain("self-interest");
    expect(container.querySelector(".exp__slider")).not.toBeInTheDocument();
    expect(container.querySelector(".exp__scroll")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /AKCSE — 2023 – 2025/i }));
    expect(screen.getByText("Leading Beyond Technical Skill")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /MEDAL — 2023 – 2024/i }));
    expect(screen.getByText("You Never Know Until You Try")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Schulich UAV — 2022 – 2023/i }));
    expect(screen.getByText("Where the Spark Started")).toBeInTheDocument();
  });

  test("switches navbar style at hero boundary, auto-closes dropdown on strong scroll, and displays 2027 copyright", () => {
    const { container } = render(<App />);

    // 2027 copyright notice
    expect(
      screen.getByText(/© 2027 Yigon Kim, All Rights Reserved\./i),
    ).toBeInTheDocument();

    const header = container.querySelector("header.nav");
    const hero = container.querySelector("#home");
    expect(header).toBeInTheDocument();
    expect(hero).toBeInTheDocument();

    // Still inside hero image -> nav--clear
    hero.getBoundingClientRect = () => ({ bottom: 320 });
    fireEvent.scroll(window);
    expect(header).toHaveClass("nav--clear");
    expect(header).not.toHaveClass("nav--glass");

    // Passed hero boundary -> nav--glass
    hero.getBoundingClientRect = () => ({ bottom: 40 });
    fireEvent.scroll(window);
    expect(header).toHaveClass("nav--glass");
    expect(header).not.toHaveClass("nav--clear");

    // Home renders directly without PageLoader overlay
    expect(container.querySelector(".page-loader")).not.toBeInTheDocument();

    // Closed dropdown keeps links out of Tab order; Escape closes when open
    const dropdown = container.querySelector("#nav-menu");
    expect(dropdown).toHaveAttribute("aria-hidden", "true");
    dropdown.querySelectorAll("a").forEach((link) => {
      expect(link).toHaveAttribute("tabindex", "-1");
    });

    // Open dropdown: weak scroll keeps it open, stronger scroll closes it
    Object.defineProperty(window, "scrollY", { value: 200, writable: true });
    const toggleBtn = screen.getByRole("button", { name: /Open menu/i });
    fireEvent.click(toggleBtn);
    expect(dropdown).toHaveClass("nav__dropdown--open");
    expect(dropdown).toHaveAttribute("aria-hidden", "false");

    window.scrollY = 260; // 60px weak scroll (< 120px)
    fireEvent.scroll(window);
    expect(dropdown).toHaveClass("nav__dropdown--open");

    window.scrollY = 340; // 140px scroll (>= 120px)
    fireEvent.scroll(window);
    expect(dropdown).not.toHaveClass("nav__dropdown--open");

    // Escape closes dropdown
    fireEvent.click(toggleBtn);
    expect(dropdown).toHaveClass("nav__dropdown--open");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(dropdown).not.toHaveClass("nav__dropdown--open");
  });

  test("renders centered logo-only navbar on /photo that hides on scroll down and reveals on scroll up", () => {
    mockLocation = { pathname: "/photo", search: "", hash: "" };
    Object.defineProperty(window, "scrollY", { value: 0, writable: true });

    const { container } = render(<NavBar />);
    const header = container.querySelector("header.nav");

    expect(header).toHaveClass("nav--photo");
    expect(header).not.toHaveClass("nav--hidden");
    expect(screen.getByRole("link", { name: /Yigon Kim — Home/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Open menu/i })).not.toBeInTheDocument();
    expect(container.querySelector("#nav-menu")).not.toBeInTheDocument();

    // Scroll down moves navbar off-top 1:1 with scroll delta
    window.scrollY = 120;
    fireEvent.scroll(window);
    expect(header).toHaveClass("nav--hidden");
    expect(header.style.getPropertyValue("--photoNavY")).toBe("-58.0px");

    // Scroll back up 30px pulls navbar back down 30px at scroll speed
    window.scrollY = 90;
    fireEvent.scroll(window);
    expect(header).not.toHaveClass("nav--hidden");
    expect(header.style.getPropertyValue("--photoNavY")).toBe("-28.0px");
  });
});
