import type { Entity, Source } from "@kotogumo/schemas/collectors";
import { DiscoverdWordsButton } from "../discoverd-words-button/discovered-words-button";
import { EntitySelect } from "../entity-select/entity-select";
import { SourceSelect } from "../source-select/source-select";
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";

type Props = {
  sources: Source[];
  entities: Entity[];
  loading: boolean;
};

export const WordDiscoveryForm = (props: Props) => {
  const { entities, loading, sources } = props;

  return (
    <form>
      <FieldGroup>
        <FieldSet>
          <FieldLegend>{"その人らしさを言葉で見る"}</FieldLegend>

          <FieldDescription>{`${import.meta.env.VITE_ENTITY_JA_LABEL}のブログ記事から、よく使う言葉を集めて画像にします`}</FieldDescription>

          <FieldGroup>
            <SourceSelect loading={loading} sources={sources} />

            <EntitySelect entities={entities} loading={loading} />

            <DiscoverdWordsButton loading={loading} />
          </FieldGroup>
        </FieldSet>
      </FieldGroup>
    </form>
  );
};
