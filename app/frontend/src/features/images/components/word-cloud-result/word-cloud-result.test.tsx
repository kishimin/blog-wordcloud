import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { WordCloudResult } from "./word-cloud-result";

test("nullの時画像が表示されない", () => {
  render(<WordCloudResult image={null} />);

  expect(
    screen.queryByRole("img", {
      name: `${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
    }),
  ).not.toBeInTheDocument();
});

test("nullの時画像をダウンロードボタンが表示されない", () => {
  render(<WordCloudResult image={null} />);

  expect(
    screen.queryByRole("button", { name: "画像をダウンロード" }),
  ).not.toBeInTheDocument();
});

test("画像をダウンロードをクリックすると画像がダウンロードされる", () => {
  render(<WordCloudResult image={new Blob()} />);
  expect(
    screen.getByRole("img", {
      name: `${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
    }),
  ).toBeVisible();

  expect(
    screen.getByRole("button", { name: "画像をダウンロード" }),
  ).toHaveAttribute("download", expect.stringMatching(/\.png$/));
});
