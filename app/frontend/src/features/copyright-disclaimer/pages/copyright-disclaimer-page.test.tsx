import { screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { renderAtRoute } from "@/tests/router";

const setup = async () => {
  renderAtRoute("/copyright-disclaimer");

  // RouterProvider renders the matched route asynchronously, so wait for the
  // route to finish before each test queries synchronously.
  await screen.findByRole("banner");
};

test("著作権・免責事項の見出しが表示される", async () => {
  await setup();

  expect(
    screen.getByRole("heading", { level: 2, name: "著作権・免責事項" }),
  ).toBeVisible();
});

describe("本サービスについて", () => {
  test("非公式のサービスであることが示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "本サービスについて" });

    expect(
      within(section).getByText(
        "Kotogumoは、公開されているブログのタイトル、文章をもとにワードクラウドを生成する、ファンが作成した非公式のサービスです。",
      ),
    ).toBeVisible();
  });

  test("表示する言葉の選び方が示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "本サービスについて" });

    expect(
      within(section).getByText(
        "文章は単語ごとに区切り、品詞をもとに表示する言葉を選んでいます。",
      ),
    ).toBeVisible();
  });

  test("ワードクラウドの説明が示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "本サービスについて" });

    expect(
      within(section).getByText(
        "ワードクラウドとは、出現回数の多い単語をより大きく表示することで、よく使われている言葉を一目で把握できるようにした図です。",
      ),
    ).toBeVisible();
  });

  test("公式の関係者ではないことが示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "本サービスについて" });

    expect(
      within(section).getByText(
        "各グループ、所属事務所および公式サイトとは一切関係ありません。",
      ),
    ).toBeVisible();
  });
});

describe("データの範囲について", () => {
  test("ブログの取得元として公式サイトと外部サイトを案内する", async () => {
    await setup();

    const section = screen.getByRole("region", {
      name: "データの範囲について",
    });
    expect(section).toHaveTextContent("各グループの公式サイト");
    expect(
      within(section).getByRole("link", { name: "www.sakamichi.co" }),
    ).toHaveAttribute("href", "https://www.sakamichi.co/");
  });

  test("すべての記事を分析対象としていないことが示される", async () => {
    await setup();

    const section = screen.getByRole("region", {
      name: "データの範囲について",
    });

    expect(
      within(section).getByText(
        "一部のブログは途中からの収録となっており、公開されたすべての記事を分析対象としているわけではありません。",
      ),
    ).toBeVisible();
  });

  test("表示される単語が限られることが示される", async () => {
    await setup();

    const section = screen.getByRole("region", {
      name: "データの範囲について",
    });

    expect(
      within(section).getByText(
        "また、ワードクラウドに表示されるのは名詞、動詞、形容詞などの一部の品詞に限られ、表示される単語数にも上限があります。そのため、分析した記事に現れたすべての単語が表示されるわけではありません。",
      ),
    ).toBeVisible();
  });
});

describe("著作権について", () => {
  test("権利が正当な権利者に帰属することが示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "著作権について" });

    expect(
      within(section).getByText(
        "分析対象となるブログのタイトル、文章等に関する著作権その他の権利は、それぞれの正当な権利者に帰属します。",
      ),
    ).toBeVisible();
  });

  test("転載や再配布を目的としないことが示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "著作権について" });

    expect(
      within(section).getByText(
        "本サービスは、ブログのタイトル、文章を分析・可視化することを目的としており、原文の転載や再配布を目的とするものではありません。",
      ),
    ).toBeVisible();
  });

  test("権利上の問題を申し出る窓口が示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "著作権について" });

    expect(
      within(section).getByText(
        "権利上の問題がございましたら、お問い合わせフォームよりご連絡ください。内容を確認のうえ、適切に対応します。",
      ),
    ).toBeVisible();
  });
});

describe("免責事項", () => {
  test("正確性や完全性を保証しないことが示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "免責事項" });

    expect(
      within(section).getByText(
        "本サービスで生成されるワードクラウドは、独自の分析処理によるものであり、その正確性や完全性を保証するものではありません。",
      ),
    ).toBeVisible();
  });

  test("意図しない位置で単語が分割される場合があることが示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "免責事項" });

    expect(
      within(section).getByText(
        "単語への分解は自動的に行われるため、固有名詞や造語などが意図しない位置で区切られ、本来の語とは異なる形で表示される場合があります。",
      ),
    ).toBeVisible();
  });

  test("予告なく変更または停止する場合があることが示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "免責事項" });

    expect(
      within(section).getByText(
        "また、予告なくサービスの内容を変更したり、提供を停止したりする場合があります。",
      ),
    ).toBeVisible();
  });
});
