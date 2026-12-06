import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { DiscoverdWordsButton } from "./discovered-words-button";

test("ローディング中でない時よく使う言葉を見てみると表示される", () => {
  render(<DiscoverdWordsButton isPending={false} />);

  expect(
    screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
  ).toBeVisible();
});

test("ローディング時言葉を集めています...と表示される", () => {
  render(<DiscoverdWordsButton isPending={true} />);

  expect(
    screen.getByRole("button", { name: "言葉を集めています..." }),
  ).toBeVisible();
});

test("ローディング時disabledとなる", () => {
  render(<DiscoverdWordsButton isPending={true} />);

  expect(
    screen.getByRole("button", { name: "言葉を集めています..." }),
  ).toBeDisabled();
});
