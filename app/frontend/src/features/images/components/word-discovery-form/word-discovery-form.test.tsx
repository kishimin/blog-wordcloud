import { zodResolver } from "@hookform/resolvers/zod";
import { render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { useForm } from "react-hook-form";
import { describe, expect, test } from "vitest";
import { wordDiscoveryFormSchema } from "../../schemas/word-discovery-form-schema";
import type { WordDiscoveryFormValues } from "../../types/word-discovery-form";
import { WordDiscoveryForm } from "./word-discovery-form";

type Props = Omit<ComponentProps<typeof WordDiscoveryForm>, "form">;

const defaultProps: Props = {
  source: {
    list: [],
    loading: false,
  },
  entity: {
    list: [],
    loading: false,
  },
  image: {
    loading: false,
  },
};

const TestForm = (props: Props) => {
  const form = useForm<WordDiscoveryFormValues>({
    resolver: zodResolver(wordDiscoveryFormSchema),
  });

  return <WordDiscoveryForm {...props} form={form} />;
};

const setup = (props: Partial<Props> = {}) => {
  render(<TestForm {...defaultProps} {...props} />);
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

  test("Source一覧取得ローディング時disabledとなる", () => {
    setup({ source: { list: [{ id: 1, name: "test" }], loading: true } });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test.todo("Source一覧取得エラー時disabledとなる");
});

describe("EntitySelect", () => {
  test("選択肢がない時disabledとなる", () => {
    setup();

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test("Entity一覧取得ローディング中の時disabledとなる", () => {
    setup({
      entity: {
        list: [{ id: 1, isActive: false, name: "test", sourceId: 1 }],
        loading: true,
      },
    });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test.todo("Entity取得エラー時disabledとなる");
});

test("よく使う言葉を見てみるボタンが表示される", () => {
  setup();

  expect(
    screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
  ).toBeVisible();
});
