import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { describe, expect, test } from "vitest";
import { WordDiscoveryForm } from "./word-discovery-form";

type Props = ComponentProps<typeof WordDiscoveryForm>;

const defaultProps: Props = {
  sources: [],
  entities: [],
  loading: false,
};

const setup = (props: Partial<Props> = {}) => {
  render(<WordDiscoveryForm {...defaultProps} {...props} />);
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

describe("SourceSelect", () => {
  test("選択肢がない時disabledとなる", () => {
    setup();

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test("ローディング時disabledとなる", () => {
    setup({ sources: [{ id: 1, name: "test" }], loading: true });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });
});

describe("EntitySelect", () => {
  test("選択肢がない時disabledとなる", () => {
    setup();

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test("ローディング中の時disabledとなる", () => {
    setup({
      entities: [{ id: 1, isActive: false, name: "test", sourceId: 1 }],
      loading: true,
    });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });
});

test("よく使う言葉を見てみるボタンが表示される", () => {
  setup();

  expect(
    screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
  ).toBeVisible();
});
