import type { Preview } from "@storybook/react-vite";
import {
  createMemoryHistory,
  createRouter,
  RouterContextProvider,
} from "@tanstack/react-router";
import { AppProvider } from "@/app/providers/provider";
import { routeTree } from "@/routeTree.gen";
import "../src/index.css";

// RouterContextProvider, not RouterProvider: a story renders one component on
// its own, and RouterProvider discards children in favour of the matched route.
const router = createRouter({
  routeTree,
  history: createMemoryHistory({ initialEntries: ["/"] }),
});

const preview: Preview = {
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "todo",
    },
  },
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <AppProvider>
        <RouterContextProvider router={router}>
          <Story />
        </RouterContextProvider>
      </AppProvider>
    ),
  ],
};

export default preview;
