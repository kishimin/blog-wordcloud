import { createFileRoute } from "@tanstack/react-router";
import { WordDiscoveryPage } from "../features/images/pages/word-discovery-page";

export const Route = createFileRoute("/")({
  component: WordDiscoveryPage,
});
