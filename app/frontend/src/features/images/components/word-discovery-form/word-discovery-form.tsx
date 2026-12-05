import { zodResolver } from "@hookform/resolvers/zod";
import type { Entity, Source } from "@kotogumo/schemas/collectors";
import { Controller, useForm } from "react-hook-form";
import { wordDiscoveryFormSchema } from "../../schemas/word-discovery-form-schema";
import type { WordDiscoveryFormValues } from "../../types/word-discovery-form";
import { DiscoverdWordsButton } from "../discoverd-words-button/discovered-words-button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";

type Props = {
  sources: Source[];
  entities: Entity[];
  loading: boolean;
};

export const WordDiscoveryForm = (props: Props) => {
  const { entities, loading, sources } = props;

  const form = useForm<WordDiscoveryFormValues>({
    resolver: zodResolver(wordDiscoveryFormSchema),
  });

  const onSubmit = (data: WordDiscoveryFormValues) => {
    console.log(data);
  };

  return (
    <form onSubmit={void form.handleSubmit(onSubmit)}>
      <FieldGroup>
        <FieldSet>
          <FieldLegend>{"その人らしさを言葉で見る"}</FieldLegend>

          <FieldDescription>{`${import.meta.env.VITE_ENTITY_JA_LABEL}のブログ記事から、よく使う言葉を集めて画像にします`}</FieldDescription>

          <FieldGroup>
            <Controller
              name={"sourceId"}
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="source-select">
                    {import.meta.env.VITE_SOURCE_JA_LABEL}
                  </FieldLabel>
                  <NativeSelect
                    id={"source-select"}
                    disabled={sources.length < 1 || loading}
                    {...field}
                  >
                    {sources.map((source) => (
                      <NativeSelectOption key={source.id} value={source.id}>
                        {source.name}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name={"entityId"}
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="entity-select">
                    {import.meta.env.VITE_ENTITY_JA_LABEL}
                  </FieldLabel>
                  <NativeSelect
                    id={"entity-select"}
                    disabled={entities.length < 1 || loading}
                    {...field}
                  >
                    {entities.map((entity) => (
                      <NativeSelectOption key={entity.id} value={entity.id}>
                        {entity.name}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <DiscoverdWordsButton loading={loading} />
          </FieldGroup>
        </FieldSet>
      </FieldGroup>
    </form>
  );
};
