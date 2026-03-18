import { createBrowserRouter } from "react-router";
import Landing from "./pages/Landing";
import Quiz from "./pages/Quiz";
import Results from "./pages/Results";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Landing,
  },
  {
    path: "/quiz",
    Component: Quiz,
  },
  {
    path: "/results",
    Component: Results,
  },
  {
    path: "*",
    Component: Landing,
  },
]);
