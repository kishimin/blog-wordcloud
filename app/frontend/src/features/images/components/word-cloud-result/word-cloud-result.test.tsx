import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { WordCloudResult } from "./word-cloud-result";

test("nullの時画像が表示されない", () => {
  render(<WordCloudResult image={null} />);

  expect(
    screen.queryByRole("img", {
      name: `${import.meta.env.VITE_ENTITY_JA_LABEL}さんがよく使う言葉を可視化した画像`,
    }),
  ).not.toBeInTheDocument();
});
