import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SourceSelect } from "./source-select";

test("選択肢がない時disabledとなる", () => {
  render(<SourceSelect sources={[]} loading={false} />);

  const select = screen.getByRole("combobox", {
    name: import.meta.env.VITE_SOURCE_JA_LABEL,
  });

  expect(select).toBeDisabled();
});

test("ローディング時disabledとなる", () => {
  render(<SourceSelect sources={[{ id: 1, name: "test" }]} loading={true} />);

  const select = screen.getByRole("combobox", {
    name: import.meta.env.VITE_SOURCE_JA_LABEL,
  });

  expect(select).toBeDisabled();
});
