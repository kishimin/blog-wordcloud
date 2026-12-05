import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { DiscoverdWordsButton } from "./discovered-words-button";

test("よく使う言葉を見てみると表示される", () => {
  render(<DiscoverdWordsButton />);

  expect(
    screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
  ).toBeVisible();
});

test.todo("ローディング時言葉を集めています...と表示される");
