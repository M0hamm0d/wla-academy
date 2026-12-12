import { describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";
import SignUpPage from "./page";

vi.mock("next/navigation", () => ({
  redirect: vi.fn((destination: string) => {
    throw new Error(`NEXT_REDIRECT:${destination}`);
  }),
}));

vi.mock("@/components/auth/sign-up-form", () => ({
  SignUpForm: () => null,
}));

it("redirects a bare signup URL to the default login destination", async () => {
  await expect(
    SignUpPage({ searchParams: Promise.resolve({}) }),
  ).rejects.toThrow("NEXT_REDIRECT");

  expect(redirect).toHaveBeenCalledWith("/login?next=%2Facademy%2Fmy-missions");
});
