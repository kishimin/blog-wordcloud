import { screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { renderAtRoute } from "@/tests/router";

const setup = async () => {
  renderAtRoute("/privacy-policy");

  // RouterProvider renders the matched route asynchronously, so wait for the
  // route to finish before each test queries synchronously.
  await screen.findByRole("banner");
};

test("プライバシーポリシーの見出しが表示される", async () => {
  await setup();

  expect(
    screen.getByRole("heading", { level: 2, name: "プライバシーポリシー" }),
  ).toBeVisible();
});

test("ヘッダーが表示される", async () => {
  await setup();

  expect(screen.getByRole("banner")).toBeVisible();
});

test("本ポリシーを定める旨が表示される", async () => {
  await setup();

  expect(
    screen.getByText(
      "Kotogumo（以下「本サービス」）では、利用者情報の取り扱いについて、以下のとおりプライバシーポリシー（以下「本ポリシー」）を定めます。",
    ),
  ).toBeVisible();
});

describe("取得する情報と利用目的", () => {
  test("取得する情報と利用目的が示される", async () => {
    await setup();

    const section = screen.getByRole("region", {
      name: "取得する情報と利用目的",
    });

    expect(
      within(section).getByText(
        "本サービスでは、アクセス情報やお問い合わせフォームに入力された情報を、サービスの運営・改善、お問い合わせへの対応、不具合の調査および不正利用の防止のために利用します。",
      ),
    ).toBeVisible();
  });

  test("ユーザー登録とログインが不要であることが示される", async () => {
    await setup();

    const section = screen.getByRole("region", {
      name: "取得する情報と利用目的",
    });

    expect(
      within(section).getByText(
        "本サービスの利用にあたり、ユーザー登録やログインは必要ありません。",
      ),
    ).toBeVisible();
  });
});

describe("外部サービスの利用", () => {
  describe("Google Tag Manager・Google Analytics", () => {
    test("Cookieで利用状況を収集することが示される", async () => {
      await setup();

      const section = screen.getByRole("region", {
        name: "Google Tag Manager・Google Analytics",
      });

      expect(
        within(section).getByText(
          "Google Analyticsは、Cookieを使用して利用状況に関するデータを収集します。",
        ),
      ).toBeVisible();
    });

    test("Googleの規約とポリシーへのリンクが表示される", async () => {
      await setup();

      const section = screen.getByRole("region", {
        name: "Google Tag Manager・Google Analytics",
      });

      expect(
        within(section).getByRole("link", {
          name: "Googleアナリティクスサービス利用規約",
        }),
      ).toHaveAttribute(
        "href",
        "https://marketingplatform.google.com/about/analytics/terms/jp/",
      );
      expect(
        within(section).getByRole("link", { name: "Googleポリシーと規約" }),
      ).toHaveAttribute("href", "https://policies.google.com/");
    });
  });

  describe("Googleフォーム", () => {
    test("お問い合わせの受付に利用していることが示される", async () => {
      await setup();

      const section = screen.getByRole("region", { name: "Googleフォーム" });

      expect(
        within(section).getByText(
          "本サービスでは、お問い合わせの受付にGoogleフォームを利用しています。",
        ),
      ).toBeVisible();
    });

    test("Googleのプライバシーポリシーへのリンクが表示される", async () => {
      await setup();

      const section = screen.getByRole("region", { name: "Googleフォーム" });

      expect(
        within(section).getByRole("link", {
          name: "Google プライバシーポリシー",
        }),
      ).toHaveAttribute("href", "https://policies.google.com/privacy?hl=ja");
    });
  });

  describe("Cloudflare Workers", () => {
    test("通信情報が処理される場合があることが示される", async () => {
      await setup();

      const section = screen.getByRole("region", {
        name: "Cloudflare Workers",
      });

      expect(
        within(section).getByText(
          "本サービスでは、Webサイトの配信にCloudflare Workersを利用しています。サービスの提供に伴い、IPアドレス等の通信情報がCloudflareによって処理される場合があります。",
        ),
      ).toBeVisible();
    });

    test("Cloudflareのプライバシーポリシーへのリンクが表示される", async () => {
      await setup();

      const section = screen.getByRole("region", {
        name: "Cloudflare Workers",
      });

      expect(
        within(section).getByRole("link", {
          name: "Cloudflare プライバシーポリシー",
        }),
      ).toHaveAttribute("href", "https://www.cloudflare.com/privacypolicy/");
    });
  });
});

describe("個人情報の取り扱い", () => {
  test("第三者提供を行わないことが示される", async () => {
    await setup();

    const section = screen.getByRole("region", { name: "個人情報の取り扱い" });

    expect(
      within(section).getByText(
        "取得した個人情報は適切に管理します。本人の同意がある場合や法令で認められている場合を除き、個人データを第三者に提供することはありません。",
      ),
    ).toBeVisible();
  });
});

describe("運営者情報・お問い合わせ", () => {
  test("運営者が示される", async () => {
    await setup();

    const section = screen.getByRole("region", {
      name: "運営者情報・お問い合わせ",
    });

    expect(
      within(section).getByText("サイト運営者：kishimin"),
    ).toBeVisible();
  });

  test("お問い合わせフォームへのリンクが表示される", async () => {
    await setup();

    const section = screen.getByRole("region", {
      name: "運営者情報・お問い合わせ",
    });

    expect(
      within(section).getByRole("link", { name: "お問い合わせフォーム" }),
    ).toHaveAttribute(
      "href",
      "https://docs.google.com/forms/d/e/1FAIpQLSeoJgkuxCBKomwTJtICxupxeZFQlJtcPHXtO0MXktBuwZTZzw/viewform",
    );
  });
});

describe("プライバシーポリシーの変更", () => {
  test("変更する場合があることが示される", async () => {
    await setup();

    const section = screen.getByRole("region", {
      name: "プライバシーポリシーの変更",
    });

    expect(
      within(section).getByText(
        "本ポリシーは、サービス内容や法令の変更に伴い、変更する場合があります。",
      ),
    ).toBeVisible();
  });
});

test("制定日が表示される", async () => {
  await setup();

  expect(screen.getByText("制定日：2026年12月8日")).toBeVisible();
});
