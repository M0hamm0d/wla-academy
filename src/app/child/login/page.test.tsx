import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ChildLoginPage from "./page";

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

vi.mock("@/components/child/child-login-form", () => ({
  ChildLoginForm: () => null,
}));

vi.mock("@/lib/child-session", () => ({
  getChildSession: vi.fn().mockResolvedValue(null),
}));

describe("child login", () => {
  it("sends parents to sign in with the My Missions destination", async () => {
    render(await ChildLoginPage());

    expect(
      screen.getByRole("link", { name: "Sign in" }).getAttribute("href"),
    ).toBe("/login?next=%2Facademy%2Fmy-missions");
  });
});
