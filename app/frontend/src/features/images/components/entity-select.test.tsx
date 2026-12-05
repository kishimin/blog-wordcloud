import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { EntitySelect } from "./entity-select";

test("選択肢がない時disabledである", () => {
  render(<EntitySelect entities={[]} />);

  const select = screen.getByRole("combobox", {
    name: import.meta.env.ENTITY_JA_LABEL,
  });

  expect(select).toBeDisabled();
});
