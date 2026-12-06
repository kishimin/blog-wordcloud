import { expect, test } from "@playwright/test";

test("SourceとEntityを選ぶと、そのEntityのよく使う言葉をまとめた画像が表示される", async ({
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

  await page.getByRole("button", { name: "よく使う言葉を見てみる" }).click();

  await expect(
    page.getByRole("img", {
      name: `${process.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
    }),
  ).toBeVisible();
});
