import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { EntitySelect } from "./entity-select";

test("選択肢がない時disabledとなる", () => {
  render(<EntitySelect entities={[]} loading={false} />);

  const select = screen.getByRole("combobox", {
    name: import.meta.env.VITE_ENTITY_JA_LABEL,
  });

  expect(select).toBeDisabled();
});

test("ローディング中の時disabledとなる", () => {
  render(
    <EntitySelect
      entities={[{ id: 1, isActive: false, name: "test", sourceId: 1 }]}
      loading={true}
    />,
  );

  const select = screen.getByRole("combobox", {
    name: import.meta.env.VITE_ENTITY_JA_LABEL,
  });

  expect(select).toBeDisabled();
});
