import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { Header } from "./header";
import {
  createMemoryHistory,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import { routeTree } from "@/routeTree.gen";

const router = createRouter({
  routeTree,
  history: createMemoryHistory({ initialEntries: ["/"] }),
});

test("Kotogumoのヘディングが表示される", () => {
  render(
    <RouterContextProvider router={router}>
      <Header />
    </RouterContextProvider>,
  );

  const header = screen.getByRole("banner");

  expect(
    within(header).getByRole("heading", { name: "Kotogumo" }),
  ).toBeVisible();
});

test("Kotogumoのリンクが表示される", () => {
  render(<Header />);

  const header = screen.getByRole("banner");

  expect(
    within(header).getByRole("link", { name: "Kotogumo" }),
  ).toHaveAttribute("href", "/");
});

test("ロゴ画像が表示される", () => {
  render(<Header />);

  const header = screen.getByRole("banner");

  expect(
    within(header).getByRole("img", { name: "Kotogumoのロゴ画像" }),
  ).toBeVisible();
});
