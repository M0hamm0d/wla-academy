import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import LoginPage from "./page";

vi.mock("next/navigation", () => ({
  redirect: vi.fn((destination: string) => {
    throw new Error(`NEXT_REDIRECT:${destination}`);
  }),
}));

vi.mock("@/features/auth/actions", () => ({
  signInAction: vi.fn(),
}));

beforeEach(() => {
  vi.clearAllMocks();
});

async function renderLoginPage(next: string) {
  const page = await LoginPage({
    searchParams: Promise.resolve({ next }),
  });
  render(page);
}

describe("My Missions sign-in options", () => {
  it("redirects a bare login URL to the default destination", async () => {
    await expect(
      LoginPage({ searchParams: Promise.resolve({}) }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith(
      "/login?next=%2Facademy%2Fmy-missions",
    );
  });

  it("preserves link errors when restoring the default destination", async () => {
    await expect(
      LoginPage({
        searchParams: Promise.resolve({ error: "link_invalid" }),
      }),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith(
      "/login?next=%2Facademy%2Fmy-missions&error=link_invalid",
    );
  });

  it("shows child access and mission exploration links", async () => {
    await renderLoginPage("/academy/my-missions");

    expect(screen.getByText("For parents and guardians.")).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Enter Child Access Code" })
        .getAttribute("href"),
    ).toBe("/child/login");
    expect(screen.getByText("New to WLA?")).toBeTruthy();
    expect(
      screen
        .getByRole("link", { name: "Explore Missions" })
        .getAttribute("href"),
    ).toBe("https://wla-xi.vercel.app/missions");
    expect(screen.queryByRole("link", { name: "Create one" })).toBeNull();
  });

  it("uses My Missions options for every non-purchase destination", async () => {
    await renderLoginPage("/account/children");

    expect(
      screen.getByRole("link", { name: "Enter Child Access Code" }),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "Explore Missions" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Create one" })).toBeNull();
    expect(
      screen
        .getByRole("textbox", { name: "Email" })
        .closest("form")
        ?.querySelector('input[name="next"]')
        ?.getAttribute("value"),
    ).toBe("/academy/my-missions");
  });

  it("keeps the purchase sign-in flow unchanged", async () => {
    await renderLoginPage("/purchase/six-names");

    expect(
      screen.getByRole("link", { name: "Create one" }).getAttribute("href"),
    ).toBe("/signup?next=%2Fpurchase%2Fsix-names");
    expect(
      screen.queryByRole("link", { name: "Enter Child Access Code" }),
    ).toBeNull();
    expect(screen.queryByText("New to WLA?")).toBeNull();
  });
});
