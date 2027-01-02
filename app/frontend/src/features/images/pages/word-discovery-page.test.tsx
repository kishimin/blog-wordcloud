import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { worker } from "@/mocks/browser";
import { renderAtRoute } from "@/tests/router";

const setup = async () => {
  const user = userEvent.setup();

  renderAtRoute("/");

  // RouterProvider renders the matched route asynchronously, so wait for the
  // route to finish before each test acts on it.
  await screen.findByRole("banner");

  return { user };
};

test("ヘッダーが表示される", async () => {
  await setup();

  expect(screen.getByRole("banner")).toBeVisible();
});

describe("SourceSelect", () => {
  test("初期取得時Source一覧を取得できる", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
    );
    const { user } = await setup();
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    await user.click(sourceSelect);

    expect(
      await within(sourceSelect).findByRole("option", { name: "test" }),
    ).toBeVisible();
  });

  test("Source選択の初期値は空である", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
    );
    await setup();
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    expect(sourceSelect).toHaveValue("");
  });

  test("Sourceを選択するとEntity一覧を取得できる", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
    );
    worker.use(
      http.get("*/collectors/entities", ({ request }) => {
        const sourceId = new URL(request.url).searchParams.get("sourceId");

        if (sourceId !== "1") {
          return HttpResponse.json(
            { message: "Expected sourceId=1" },
            { status: 400 },
          );
        }

        return HttpResponse.json([
          { id: 1, name: "test", isActive: true, sourceId: 1 },
        ]);
      }),
    );
    const { user } = await setup();
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });
    const entitySelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });
    expect(entitySelect).toBeDisabled();

    await user.selectOptions(
      sourceSelect,
      await within(sourceSelect).findByRole("option", { name: "test" }),
    );

    await waitFor(() => {
      expect(entitySelect).toBeEnabled();
    });
    await user.click(entitySelect);
    expect(
      await within(entitySelect).findByRole("option", { name: "test" }),
    ).toBeVisible();
  });

  test("Sourceを変更すると画像が表示されない", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([
          { id: 1, name: "test" },
          { id: 2, name: "test2" },
        ]),
      ),
      http.get("*/collectors/entities", ({ request }) => {
        const sourceId = new URL(request.url).searchParams.get("sourceId");

        if (sourceId !== "1") {
          return HttpResponse.json(
            { message: "Expected sourceId=1" },
            { status: 400 },
          );
        }

        return HttpResponse.json([
          { id: 1, name: "test", isActive: true, sourceId: 1 },
        ]);
      }),
      http.post<{ entityId: string }>("*/images/:entityId", () => {
        return HttpResponse.json(new ArrayBuffer());
      }),
    );
    const { user } = await setup();
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });
    const entitySelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });
    await user.selectOptions(
      sourceSelect,
      await within(sourceSelect).findByRole("option", { name: "test" }),
    );
    await waitFor(() => {
      expect(entitySelect).toBeEnabled();
    });
    await user.selectOptions(
      entitySelect,
      await within(entitySelect).findByRole("option", { name: "test" }),
    );
    await user.click(
      screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
    );
    expect(
      await screen.findByRole("img", {
        name: `${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
      }),
    ).toBeVisible();

    await user.selectOptions(
      sourceSelect,
      await within(sourceSelect).findByRole("option", { name: "test2" }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("img", {
          name: `${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
        }),
      ).not.toBeInTheDocument();
    });
  });
});

describe("EntitySelect", () => {
  test("Entity選択の初期値は空である", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
    );
    worker.use(
      http.get("*/collectors/entities", ({ request }) => {
        const sourceId = new URL(request.url).searchParams.get("sourceId");

        if (sourceId !== "1") {
          return HttpResponse.json(
            { message: "Expected sourceId=1" },
            { status: 400 },
          );
        }

        return HttpResponse.json([
          { id: 1, name: "test", isActive: true, sourceId: 1 },
        ]);
      }),
    );
    const { user } = await setup();
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });
    const entitySelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });
    expect(entitySelect).toBeDisabled();

    await user.selectOptions(
      sourceSelect,
      await within(sourceSelect).findByRole("option", { name: "test" }),
    );

    await waitFor(() => {
      expect(entitySelect).toBeEnabled();
    });
    expect(entitySelect).toHaveValue("");
  });

  test("Entityを変更すると画像が表示されない", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
      http.get("*/collectors/entities", ({ request }) => {
        const sourceId = new URL(request.url).searchParams.get("sourceId");

        if (sourceId !== "1") {
          return HttpResponse.json(
            { message: "Expected sourceId=1" },
            { status: 400 },
          );
        }

        return HttpResponse.json([
          { id: 1, name: "test", isActive: true, sourceId: 1 },
          { id: 2, name: "test2", isActive: true, sourceId: 1 },
        ]);
      }),
      http.post<{ entityId: string }>("*/images/:entityId", () => {
        return HttpResponse.json(new ArrayBuffer());
      }),
    );
    const { user } = await setup();
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });
    const entitySelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });
    await user.selectOptions(
      sourceSelect,
      await within(sourceSelect).findByRole("option", { name: "test" }),
    );
    await waitFor(() => {
      expect(entitySelect).toBeEnabled();
    });
    await user.selectOptions(
      entitySelect,
      await within(entitySelect).findByRole("option", { name: "test" }),
    );
    await user.click(
      screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
    );
    expect(
      await screen.findByRole("img", {
        name: `${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
      }),
    ).toBeVisible();

    await user.selectOptions(
      entitySelect,
      await within(entitySelect).findByRole("option", { name: "test2" }),
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("img", {
          name: `${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
        }),
      ).not.toBeInTheDocument();
    });
  });
});

describe("フォーム送信", () => {
  test.each([
    { from: "", to: "", expected: {} },
    { from: "2026-01-01", to: "", expected: { from: "2026-01-01" } },
    { from: "", to: "2026-01-31", expected: { to: "2026-01-31" } },
    {
      from: "2026-01-01",
      to: "2026-01-31",
      expected: { from: "2026-01-01", to: "2026-01-31" },
    },
  ])(
    "公開期間「$from」から「$to」の指定内容を送信して画像を表示できる",
    async ({ from, to, expected }) => {
      let submitted: unknown;
      worker.use(
        http.get("*/collectors/sources", () =>
          HttpResponse.json([{ id: 1, name: "test" }]),
        ),
        http.get("*/collectors/entities", ({ request }) => {
          const sourceId = new URL(request.url).searchParams.get("sourceId");

          if (sourceId !== "1") {
            return HttpResponse.json(
              { message: "Expected sourceId=1" },
              { status: 400 },
            );
          }

          return HttpResponse.json([
            { id: 1, name: "test", isActive: true, sourceId: 1 },
          ]);
        }),
        http.post<{ entityId: string }>(
          "*/images/:entityId",
          async ({ request }) => {
            submitted = await request.json();
            return HttpResponse.json(new ArrayBuffer());
          },
        ),
      );
      const { user } = await setup();
      const sourceSelect = screen.getByRole("combobox", {
        name: import.meta.env.VITE_SOURCE_JA_LABEL,
      });
      const entitySelect = screen.getByRole("combobox", {
        name: import.meta.env.VITE_ENTITY_JA_LABEL,
      });

      await user.selectOptions(
        sourceSelect,
        await within(sourceSelect).findByRole("option", { name: "test" }),
      );
      await waitFor(() => {
        expect(entitySelect).toBeEnabled();
      });
      await user.selectOptions(
        entitySelect,
        await within(entitySelect).findByRole("option", { name: "test" }),
      );
      const start = screen.getByLabelText("開始日");
      const end = screen.getByLabelText("終了日");
      if (from) await user.type(start, from);
      if (to) await user.type(end, to);
      await user.click(
        screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
      );

      expect(
        await screen.findByRole("img", {
          name: `${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
        }),
      ).toBeVisible();
      expect(submitted).toEqual(expected);
      await user.clear(start);
      await user.type(start, "2026-01-02");
      expect(
        screen.queryByRole("img", {
          name: `${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`,
        }),
      ).not.toBeInTheDocument();
    },
  );

  test("Sourceを選択せずによく使う言葉を見てみるボタンをクリックするとエラーが表示される", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
    );
    const { user } = await setup();
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    await user.click(
      screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
    );

    expect(sourceSelect).toHaveAccessibleErrorMessage("選択してください");
  });

  test("Entityを選択せずによく使う言葉を見てみるボタンをクリックするとエラーが表示される", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
      http.get("*/collectors/entities", ({ request }) => {
        const sourceId = new URL(request.url).searchParams.get("sourceId");

        if (sourceId !== "1") {
          return HttpResponse.json(
            { message: "Expected sourceId=1" },
            { status: 400 },
          );
        }

        return HttpResponse.json([
          { id: 1, name: "test", isActive: true, sourceId: 1 },
        ]);
      }),
    );
    const { user } = await setup();
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    await user.selectOptions(
      sourceSelect,
      await within(sourceSelect).findByRole("option", { name: "test" }),
    );

    await user.click(
      screen.getByRole("button", { name: "よく使う言葉を見てみる" }),
    );

    const entitySelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_ENTITY_JA_LABEL,
    });
    expect(entitySelect).toHaveAccessibleErrorMessage("選択してください");
  });
});
