import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render } from "@testing-library/react";
import { AppProvider } from "@/app/providers/provider";
import { routeTree } from "@/routeTree.gen";

// Use the production routeTree as is. A test-only route config would duplicate
// the production route definitions, allowing a state where the test passes
// while the real application cannot navigate.
//
// No UI argument is accepted: RouterProvider discards its children and renders
// the matched route instead, so a component passed in would never appear.
//
// AppProvider sits outside RouterProvider to mirror the production App, so a
// route that uses react-query needs no extra setup here.
export const renderAtRoute = (initialLocation: string) => {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialLocation] }),
  });

  return {
    ...render(
      <AppProvider>
        <RouterProvider router={router} />
      </AppProvider>,
    ),
    router,
  };
};
