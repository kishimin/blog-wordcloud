import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { expect, test } from "vitest";
import { WordDiscoveryPage } from "./word-discovery-page";
import { worker } from "@/mocks/browser";

const setup = () => {
  const queryClient = new QueryClient();
  const user = userEvent.setup();

  render(
    <QueryClientProvider client={queryClient}>
      <WordDiscoveryPage />
    </QueryClientProvider>,
  );

  return { user };
};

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

test.todo(
  "Source、Entityを選択後、よく使う言葉を見てみるボタンをクリックすると画像取得APIを叩く",
);
