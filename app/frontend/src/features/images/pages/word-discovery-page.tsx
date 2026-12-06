import { zodResolver } from "@hookform/resolvers/zod";
import { skipToken, useQuery } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { listEntities, listSources } from "../api/word-discovery";
import { WordDiscoveryForm } from "../components/word-discovery-form/word-discovery-form";
import { wordDiscoveryFormSchema } from "../schemas/word-discovery-form-schema";
import type { WordDiscoveryFormValues } from "../types/word-discovery-form";

export const WordDiscoveryPage = () => {
  const form = useForm<WordDiscoveryFormValues>({
    resolver: zodResolver(wordDiscoveryFormSchema),
  });
  const sourceId = useWatch<WordDiscoveryFormValues>({
    control: form.control,
    name: "sourceId",
  });

  const sourcesQuery = useQuery({
    queryKey: ["/collectors/sources"],
    queryFn: listSources,
  });
  const entitiesQuery = useQuery({
    queryKey: ["/collectors/entities"],
    queryFn: sourceId ? () => listEntities(sourceId) : skipToken,
  });

  return (
    <WordDiscoveryForm
      form={form}
      entity={{
        list: entitiesQuery.data ?? [],
        loading: entitiesQuery.isLoading,
      }}
      source={{
        list: sourcesQuery.data ?? [],
        loading: sourcesQuery.isLoading,
      }}
      image={{ loading: false }}
    />
  );
};
