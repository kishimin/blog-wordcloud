import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SourceSelect } from "./source-select";

test("選択肢がない時disabledとなる", () => {
  render(<SourceSelect sources={[]} />);

  const select = screen.getByRole("combobox", {
    name: import.meta.env.SOURCE_JA_LABEL,
  });

  expect(select).toBeDisabled();
});
