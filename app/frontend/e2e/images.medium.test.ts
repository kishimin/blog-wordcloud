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
