import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { render } from "@testing-library/react";
import { AppProvider } from "@/app/providers/provider";
import { routeTree } from "@/routeTree.gen";

// No UI argument: RouterProvider discards children and renders the matched
// route, so a component passed in would never appear.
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
