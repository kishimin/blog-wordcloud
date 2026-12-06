import { zodResolver } from "@hookform/resolvers/zod";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { useForm } from "react-hook-form";
import { describe, expect, test, vi } from "vitest";
import { wordDiscoveryFormSchema } from "../../schemas/word-discovery-form-schema";
import type { WordDiscoveryFormValues } from "../../types/word-discovery-form";
import { WordDiscoveryForm } from "./word-discovery-form";

type Props = Omit<ComponentProps<typeof WordDiscoveryForm>, "form">;
type SetupProps = { [Key in keyof Props]?: Partial<Props[Key]> };

const defaultProps: Props = {
  source: {
    list: [],
    isLoading: false,
    isError: false,
  },
  entity: {
    list: [],
    isLoading: false,
    isError: false,
  },
  image: {
    isError: false,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  },
};

const TestForm = (props: Props) => {
  const form = useForm<WordDiscoveryFormValues>({
    resolver: zodResolver(wordDiscoveryFormSchema),
  });

  return <WordDiscoveryForm {...props} form={form} />;
};

const setup = ({ source, entity, image }: SetupProps = {}) => {
  const user = userEvent.setup();

  render(
    <TestForm
      source={{ ...defaultProps.source, ...source }}
      entity={{ ...defaultProps.entity, ...entity }}
      image={{ ...defaultProps.image, ...image }}
    />,
  );

  return { user };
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
  test("空とAPIから取得したSource一覧の選択肢が表示される", async () => {
    const { user } = setup({ source: { list: [{ id: 1, name: "test" }] } });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    await user.click(select);

    const options = within(select).getAllByRole("option");
    const expected = ["", "test"];
    options.forEach((option, index) => {
      expect(option).toHaveTextContent(expected[index]);
    });
  });

  test("選択肢がない時disabledとなる", () => {
    setup();

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test("Source一覧取得ローディング時disabledとなる", () => {
    setup({ source: { list: [{ id: 1, name: "test" }], isLoading: true } });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test("Source一覧取得エラー時disabledとなる", () => {
    setup({ source: { isError: true } });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test("Source一覧取得エラー時エラー文が表示される", () => {
    setup({ source: { isError: true } });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    expect(select).toHaveAccessibleErrorMessage("取得に失敗しました");
  });

  test("Sourceを変更するとEntityが空になる", async () => {
    const { user } = setup({
      entity: { list: [{ id: 1, isActive: true, name: "test", sourceId: 1 }] },
      source: {
        list: [
          { id: 1, name: "test" },
          { id: 2, name: "test2" },
        ],
      },
    });
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });
    await user.selectOptions(
      sourceSelect,
      within(sourceSelect).getByRole("option", { name: "test" }),
    );
    const entitySelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });
    await user.selectOptions(
      entitySelect,
      within(entitySelect).getByRole("option", { name: "test" }),
    );

    await user.selectOptions(
      sourceSelect,
      within(sourceSelect).getByRole("option", { name: "test2" }),
    );

    expect(entitySelect).toHaveValue("");
  });
});

describe("EntitySelect", () => {
  test("Source選択後空とAPIから取得したEntity一覧の選択肢が表示される", async () => {
    const { user } = setup({
      source: { list: [{ id: 1, name: "test" }] },
      entity: { list: [{ id: 1, isActive: true, name: "test", sourceId: 1 }] },
    });
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });
    await user.selectOptions(
      sourceSelect,
      await within(sourceSelect).findByRole("option", { name: "test" }),
    );
    const entitySelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });

    await user.click(entitySelect);

    const options = within(entitySelect).getAllByRole("option");
    const expected = ["", "test"];
    options.forEach((option, index) => {
      expect(option).toHaveTextContent(expected[index]);
    });
  });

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
        isLoading: true,
      },
    });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test("Entity取得エラー時disabledとなる", () => {
    setup({
      entity: {
        isError: true,
      },
    });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });

    expect(select).toBeDisabled();
  });

  test("Entity取得エラー時エラー文が表示される", () => {
    setup({
      entity: {
        isError: true,
      },
    });

    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });

    expect(select).toHaveAccessibleErrorMessage("取得に失敗しました");
  });
});

test("よく使う言葉を見てみるボタンが表示される", () => {
  setup();

  expect(
    screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
  ).toBeVisible();
});

describe("アラート", () => {
  test("画像の取得に失敗した時アラートが表示される", () => {
    setup({ image: { isError: true } });

    expect(screen.getByRole("alert", { name: "画像取得エラー" })).toBeVisible();
  });

  test("アラートの内容が表示される", () => {
    setup({ image: { isError: true } });

    expect(
      screen.getByRole("alert", { name: "画像取得エラー" }),
    ).toHaveTextContent("画像の取得に失敗しました");
  });
});

describe("順番変更", () => {
  test("Sourceがidの降順である", async () => {
    const { user } = setup({
      source: {
        list: [
          { id: 1, name: "test" },
          { id: 2, name: "test2" },
        ],
      },
    });
    const select = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    await user.click(select);

    const options = within(select).getAllByRole("option");
    const expected = ["", "test2", "test"];
    options.forEach((option, index) => {
      expect(option).toHaveTextContent(expected[index]);
    });
  });

  test("Entityがnameの昇順である", async () => {
    const { user } = setup({
      source: { list: [{ id: 1, name: "test" }] },
      entity: {
        list: [
          { id: 1, isActive: true, name: "test", sourceId: 1 },
          { id: 2, isActive: true, name: "test2", sourceId: 1 },
        ],
      },
    });
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });
    await user.selectOptions(
      sourceSelect,
      await within(sourceSelect).findByRole("option", { name: "test" }),
    );
    const entitySelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });

    await user.click(entitySelect);

    const options = within(entitySelect).getAllByRole("option");
    const expected = ["", "test", "test2"];
    options.forEach((option, index) => {
      expect(option).toHaveTextContent(expected[index]);
    });
  });
});
