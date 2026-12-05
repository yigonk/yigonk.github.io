import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";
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
  test("renders hero, 4-pillar skills section, and connected project filters", () => {
    render(<App />);

    expect(screen.getByText(/I'm Yigon/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Skills & Domains/i }),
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
});
