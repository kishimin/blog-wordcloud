import type { Source } from "../../../../../../schemas/collectors/collectors";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

type Props = {
  sources: Source[];
  loading: boolean;
};

export const SourceSelect = (props: Props) => {
  const { sources, loading } = props;

  return (
    <Field>
      <FieldLabel htmlFor={"source-select"}>
        {import.meta.env.VITE_SOURCE_JA_LABEL}
      </FieldLabel>
      <NativeSelect
        id={"source-select"}
        disabled={sources.length < 1 || loading}
      >
        {sources.map((source) => (
          <NativeSelectOption key={source.id} value={source.id}>
            {source.name}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  );
};
