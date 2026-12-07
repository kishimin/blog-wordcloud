import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { Footer } from "./footer";

test("お問い合わせのリンクが表示される", () => {
  render(<Footer />);

  const footer = screen.getByRole("contentinfo");

  expect(
    within(footer).getByRole("link", {
      name: "お問い合わせ",
    }),
  ).toBeVisible();
});

test.todo("著作権・免責事項へのリンクが表示される");

test.todo("プライバシーポリシーへのリンクが表示される");

test.todo("コピーライトが表示される");
