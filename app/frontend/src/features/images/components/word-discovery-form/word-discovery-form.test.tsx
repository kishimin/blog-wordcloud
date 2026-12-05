import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { WordDiscoveryForm } from "./word-discovery-form";

const setup = () => {
  render(<WordDiscoveryForm sources={[]} entities={[]} loading={false} />);
};

test("フォームのlegendが表示される", () => {
  setup();

  expect(screen.getByText("その人らしさを言葉で見る")).toBeVisible();
});

test("フォームのdescriptionが表示される", () => {
  setup();

  expect(
    screen.getByText(
      `${import.meta.env.VITE_ENTITY_JA_LABEL}のブログ記事から、よく使う言葉を集めて画像にします`,
    ),
  ).toBeVisible();
});

test("Source選択が表示される", () => {
  setup();

  expect(
    screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    }),
  ).toBeVisible();
});

test("Entity選択が表示される", () => {
  setup();

  expect(
    screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    }),
  ).toBeVisible();
});

test("よく使う言葉を見てみるボタンが表示される", () => {
  setup();

  expect(
    screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
  ).toBeVisible();
});
