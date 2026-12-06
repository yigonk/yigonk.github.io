import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
import Photo from "./views/Photo";
import { getFirstCaptionLine } from "./data/gallery";
import { resolveSeasonTheme } from "./config/seasonTheme";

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
      useLocation: () => ({ pathname: "/", search: "", hash: "" }),
    };
  },
  { virtual: true },
);

describe("Yigon Kim Portfolio", () => {
  test("renders hero and filters projects by domain", () => {
    render(<App />);

    expect(screen.getByText(/I'm Yigon/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /^Projects$/i }),
    ).toBeInTheDocument();

    // Filter projects to Buildings via tablist
    const buildingsTab = screen.getByRole("tab", { name: /Buildings/i });
    fireEvent.click(buildingsTab);

    expect(
      screen.getByRole("button", { name: /IES VE Workflow & Training System/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Scramjet CFD/i }),
    ).not.toBeInTheDocument();
  });

  test("does not expose raw phone number or plaintext email in static DOM", () => {
    const { container } = render(<App />);

    expect(container.innerHTML).not.toContain("403");
    expect(container.innerHTML).not.toContain("978-0807");
    expect(container.innerHTML).not.toContain("yigon.kim1@gmail.com");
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
    const carouselTile = screen.getByRole("button", {
      name: /Building with the community near Barbilla National Park/i,
    });
    fireEvent.click(carouselTile);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    const slideTabs = screen.getAllByRole("tab");
    expect(slideTabs.length).toBe(3);
    expect(slideTabs[0]).toHaveAttribute("aria-selected", "true");

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(slideTabs[1]).toHaveAttribute("aria-selected", "true");
  });
});
