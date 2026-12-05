import type { Entity } from "../../../../../../schemas/collectors/collectors";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

type Props = {
  entities: Entity[];
  loading: boolean;
};

export const EntitySelect = (props: Props) => {
  const { entities, loading } = props;

  return (
    <Field>
      <FieldLabel htmlFor={"entity-select"}>
        {import.meta.env.VITE_ENTITY_JA_LABEL}
      </FieldLabel>
      <NativeSelect
        id={"entity-select"}
        disabled={entities.length < 1 || loading}
      >
        {entities.map((entity) => (
          <NativeSelectOption key={entity.id} value={entity.id}>
            {entity.name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  );
};
