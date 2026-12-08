import { screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderAtRoute } from "@/tests/router";

// Footer holds Links, so it cannot render without a router. The root route
// renders it on every page, so any route reaches it.
const setup = async () => {
  renderAtRoute("/");

  await screen.findByRole("contentinfo");
};

test("お問い合わせのリンクが表示される", async () => {
  await setup();

  const footer = screen.getByRole("contentinfo");

  expect(
    within(footer).getByRole("link", {
      name: "お問い合わせ",
    }),
  ).toHaveAttribute(
    "href",
    "https://docs.google.com/forms/d/e/1FAIpQLSeoJgkuxCBKomwTJtICxupxeZFQlJtcPHXtO0MXktBuwZTZzw/viewform?usp=dialog",
  );
});

test("著作権・免責事項へのリンクが表示される", async () => {
  await setup();

  const footer = screen.getByRole("contentinfo");

  expect(
    within(footer).getByRole("link", { name: "著作権・免責事項" }),
  ).toHaveAttribute("href", "/copyright-disclaimer");
});

test("プライバシーポリシーへのリンクが表示される", async () => {
  await setup();

  const footer = screen.getByRole("contentinfo");

  expect(
    within(footer).getByRole("link", { name: "プライバシーポリシー" }),
  ).toHaveAttribute("href", "/privacy-policy");
});

test("コピーライトが表示される", async () => {
  await setup();

  const footer = screen.getByRole("contentinfo");

  expect(
    within(footer).getByRole("heading", { name: "© 2026 Kotogumo" }),
  ).toBeVisible();
});
