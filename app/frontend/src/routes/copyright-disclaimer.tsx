import { createFileRoute } from "@tanstack/react-router";
import { CopyrightDisclaimerPage } from "@/features/copyright-disclaimer/pages/copyright-disclaimer-page";

export const Route = createFileRoute("/copyright-disclaimer")({
  component: CopyrightDisclaimerPage,
});
