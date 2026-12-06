import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { describe, expect, test } from "vitest";
import { WordDiscoveryPage } from "./word-discovery-page";
import { worker } from "@/mocks/browser";

const setup = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const user = userEvent.setup();

  render(
    <QueryClientProvider client={queryClient}>
      <WordDiscoveryPage />
    </QueryClientProvider>,
  );

  return { user };
};

test("ヘッダーが表示される", () => {
  setup();

  expect(screen.getByRole("banner")).toBeVisible();
});

describe("SourceSelect", () => {
  test("初期取得時Source一覧を取得できる", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
    );
    const { user } = setup();
    const sourceSelect = screen.getByRole("combobox", {
      name: import.meta.env.VITE_SOURCE_JA_LABEL,
    });

    await user.click(sourceSelect);

    expect(
      await within(sourceSelect).findByRole("option", { name: "test" }),
    ).toBeVisible();
  });

  test("Source選択の初期値は空である", () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
    );
    setup();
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
    const { user } = setup();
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
      http.get<{ entityId: string }>("*/images/:entityId", () => {
        return HttpResponse.json(new ArrayBuffer());
      }),
    );
    const { user } = setup();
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
    const { user } = setup();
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
      http.get<{ entityId: string }>("*/images/:entityId", () => {
        return HttpResponse.json(new ArrayBuffer());
      }),
    );
    const { user } = setup();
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
  test("Source、Entityを選択後、よく使う言葉を見てみるボタンをクリックすると画像が表示される", async () => {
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
      http.get<{ entityId: string }>("*/images/:entityId", () => {
        return HttpResponse.json(new ArrayBuffer());
      }),
    );
    const { user } = setup();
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
  });

  test("Sourceを選択せずによく使う言葉を見てみるボタンをクリックするとエラーが表示される", async () => {
    worker.use(
      http.get("*/collectors/sources", () =>
        HttpResponse.json([{ id: 1, name: "test" }]),
      ),
    );
    const { user } = setup();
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
    const { user } = setup();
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
