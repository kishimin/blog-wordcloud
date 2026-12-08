import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderAtRoute } from "@/tests/router";

// Header holds a Link, so it cannot render without a router, and RouterProvider
// discards children so it cannot be handed over on its own. Verify it through
// the production routeTree, on the home route that renders it.
const setup = async () => {
  renderAtRoute("/");

  await screen.findByRole("banner");
};

test("Kotogumoのヘディングが表示される", async () => {
  await setup();

  const header = screen.getByRole("banner");

  expect(
    within(header).getByRole("heading", { name: "Kotogumo" }),
  ).toBeVisible();
});

test("Kotogumoのリンクが表示される", async () => {
  await setup();

  const header = screen.getByRole("banner");

  expect(
    within(header).getByRole("link", { name: "Kotogumo" }),
  ).toHaveAttribute("href", "/");
});

test("ロゴ画像が表示される", async () => {
  await setup();

  const header = screen.getByRole("banner");

  expect(
    within(header).getByRole("img", { name: "Kotogumoのロゴ画像" }),
  ).toBeVisible();
});
