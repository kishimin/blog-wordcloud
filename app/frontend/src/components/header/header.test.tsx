import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { Header } from "./header";

test("Kotogumoのヘディングが表示される", () => {
  render(<Header />);

  const header = screen.getByRole("banner");

  expect(
    within(header).getByRole("heading", { name: "Kotogumo" }),
  ).toBeVisible();
});

test("ロゴ画像が表示される", () => {
  render(<Header />);

  const header = screen.getByRole("banner");

  expect(
    within(header).getByRole("img", { name: "Kotogumoのロゴ画像" }),
  ).toBeVisible();
});
