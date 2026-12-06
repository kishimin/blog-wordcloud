import { RouterProvider } from "@tanstack/react-router";
import { AppProvider } from "../providers/provider";
import { router } from "../lib/router";

const App = () => {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  );
};

export default App;
