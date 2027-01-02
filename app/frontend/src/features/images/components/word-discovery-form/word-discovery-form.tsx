import type { Entity, Source } from "@kotogumo/schemas/collectors";
import type { UseMutateFunction } from "@tanstack/react-query";
import { CircleExclamationPoint } from "lucide-react";
import { Controller, type UseFormReturn } from "react-hook-form";
import type { ImageRequest } from "../../api/word-discovery";
import type { WordDiscoveryFormValues } from "../../types/word-discovery-form";
import { DiscoverdWordsButton } from "../discoverd-words-button/discovered-words-button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
  form: UseFormReturn<WordDiscoveryFormValues>;
  source: {
    list: Source[];
    isLoading: boolean;
    isError: boolean;
  };
  entity: {
    list: Entity[];
    isLoading: boolean;
    isError: boolean;
  };
  image: {
    isPending: boolean;
    isError: boolean;
    mutate: UseMutateFunction<Blob, Error, ImageRequest, unknown>;
    reset: () => void;
  };
};

export const WordDiscoveryForm = (props: Props) => {
  const { entity, form, image, source } = props;

  const onSubmit = (data: WordDiscoveryFormValues) => {
    image.mutate({ entityId: data.entityId, from: data.from, to: data.to });
  };

  return (
    <div>
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void form.handleSubmit(onSubmit)(e);
        }}
      >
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
                      disabled={source.list.length < 1 || source.isLoading}
                      {...field}
                      aria-invalid={fieldState.invalid || source.isError}
                      aria-errormessage={"source-select-error"}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                        form.resetField("entityId", { defaultValue: "" });
                        image.reset();
                      }}
                    >
                      <NativeSelectOption value={""}>&nbsp;</NativeSelectOption>
                      {source.list
                        .toSorted((prev, next) => next.id - prev.id)
                        .map((source) => (
                          <NativeSelectOption key={source.id} value={source.id}>
                            {source.name}
                          </NativeSelectOption>
                        ))}
                    </NativeSelect>
                    {(fieldState.invalid || source.isError) && (
                      <FieldError
                        id={"source-select-error"}
                        errors={[
                          source.isError
                            ? { message: "取得に失敗しました" }
                            : fieldState.error,
                        ]}
                      />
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
                      disabled={entity.list.length < 1 || entity.isLoading}
                      {...field}
                      aria-invalid={fieldState.invalid || entity.isError}
                      aria-errormessage={"entity-select-error"}
                      onChange={(e) => {
                        field.onChange(e.target.value);
                        image.reset();
                      }}
                    >
                      <NativeSelectOption value={""}>&nbsp;</NativeSelectOption>
                      {entity.list
                        .toSorted((prev, next) =>
                          prev.name.localeCompare(next.name, "ja"),
                        )
                        .map((entity) => (
                          <NativeSelectOption key={entity.id} value={entity.id}>
                            {entity.name}
                          </NativeSelectOption>
                        ))}
                    </NativeSelect>
                    {(fieldState.invalid || entity.isError) && (
                      <FieldError
                        id={"entity-select-error"}
                        errors={[
                          entity.isError
                            ? { message: "取得に失敗しました" }
                            : fieldState.error,
                        ]}
                      />
                    )}
                  </Field>
                )}
              />

              <FieldSet>
                <FieldLegend variant="label">公開期間（任意）</FieldLegend>
                <FieldDescription>
                  開始日と終了日を含みます（日本時間）。片方だけでも指定できます。両方空欄なら全期間が対象です。
                </FieldDescription>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(["from", "to"] as const).map((name) => {
                    const error = form.formState.errors[name];
                    return (
                      <Field key={name} data-invalid={!!error}>
                        <FieldLabel htmlFor={name}>
                          {name === "from" ? "開始日" : "終了日"}
                        </FieldLabel>
                        <input
                          id={name}
                          type="date"
                          className="h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                          aria-invalid={!!error}
                          aria-describedby={error ? `${name}-error` : undefined}
                          {...form.register(name, {
                            setValueAs: (value: string) => value || undefined,
                            onChange: image.reset,
                            deps: name === "from" ? "to" : undefined,
                          })}
                        />
                        {error && (
                          <FieldError id={`${name}-error`} errors={[error]} />
                        )}
                      </Field>
                    );
                  })}
                </div>
              </FieldSet>

              <DiscoverdWordsButton isPending={image.isPending} />
            </FieldGroup>
          </FieldSet>
        </FieldGroup>
      </form>

      {image.isError && (
        <Alert aria-labelledby={"error-alert"}>
          <CircleExclamationPoint />
          <AlertTitle id={"error-alert"}>{"画像取得エラー"}</AlertTitle>
          <AlertDescription>{"画像の取得に失敗しました"}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};
