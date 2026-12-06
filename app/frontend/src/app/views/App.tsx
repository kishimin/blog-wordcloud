import { RouterProvider } from "@tanstack/react-router";
import { router } from "../lib/router";
import { AppProvider } from "../providers/provider";

const App = () => {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  );
};

export default App;
