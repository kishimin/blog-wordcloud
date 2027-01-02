import { expect, test } from "@playwright/test";

test("SourceとEntityを選び、表示されたEntityのよく使う言葉をまとめた画像をダウンロードできる", async ({
  page,
}, testInfo) => {
  await test.step("navigate", async () => {
    await page.goto("/");
  });

  await test.step("Select Source", async () => {
    await page
      .getByRole("combobox", { name: process.env.VITE_SOURCE_JA_LABEL })
      .selectOption({ label: process.env.VITE_SOURCE_OPTION_NAME });
  });
  await test.step("Select Entity", async () => {
    const entitySelect = page.getByRole("combobox", {
      name: process.env.VITE_ENTITY_JA_LABEL,
    });

    await expect(entitySelect).toBeEnabled();
    await entitySelect.selectOption({
      label: process.env.VITE_ENTITY_OPTION_NAME,
    });
  });

  await test.step("View Image", async () => {
    await page.getByRole("button", { name: "よく使う言葉を見てみる" }).click();

    await expect(
      page.getByRole("img", {
        name: `${process.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
      }),
    ).toBeVisible();
  });

  await test.step("Download Image", async () => {
    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "画像をダウンロード" }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/\.png$/);
  });

  await test.step("Get Media", async () => {
    const screenshotPath = testInfo.outputPath("screenshot-fullPage.png");
    await page.screenshot({ path: screenshotPath, fullPage: true });
  });
});

test("公開期間を指定するとその期間の画像を取得でき、開始日が終了日より後ならエラーになる", async ({
  page,
}) => {
  await test.step("navigate", async () => {
    await page.goto("/");
  });

  await test.step("Select Source", async () => {
    await page
      .getByRole("combobox", { name: process.env.VITE_SOURCE_JA_LABEL })
      .selectOption({ label: process.env.VITE_SOURCE_OPTION_NAME });
  });
  await test.step("Select Entity", async () => {
    const entitySelect = page.getByRole("combobox", {
      name: process.env.VITE_ENTITY_JA_LABEL,
    });

    await expect(entitySelect).toBeEnabled();
    await entitySelect.selectOption({
      label: process.env.VITE_ENTITY_OPTION_NAME,
    });
  });

  const start = page.getByLabel("開始日");
  const end = page.getByLabel("終了日");
  const submit = page.getByRole("button", { name: "よく使う言葉を見てみる" });

  await test.step("Reject a reversed date range", async () => {
    await start.fill("2026-02-01");
    await end.fill("2026-01-31");
    await submit.click();
    await expect(
      page.getByText("終了日は開始日以降の日付を指定してください"),
    ).toBeVisible();
  });

  await test.step("Generate an image for the selected period", async () => {
    await start.fill("2026-01-01");
    const response = page.waitForResponse(
      (res) =>
        res.request().method() === "POST" && /\/images\/\d+$/.test(res.url()),
    );
    await submit.click();
    const png = await response;
    expect(png.request().postDataJSON()).toEqual({
      from: "2026-01-01",
      to: "2026-01-31",
    });
    expect(png.status()).toBe(200);
    expect(png.headers()["content-type"]).toBe("image/png");
    await expect(
      page.getByRole("img", {
        name: `${process.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
      }),
    ).toBeVisible();
  });
});
