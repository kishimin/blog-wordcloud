import { zodResolver } from "@hookform/resolvers/zod";
import { skipToken, useMutation, useQuery } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import { fetchImages, listEntities, listSources } from "../api/word-discovery";
import { WordCloudResult } from "../components/word-cloud-result/word-cloud-result";
import { WordDiscoveryForm } from "../components/word-discovery-form/word-discovery-form";
import { wordDiscoveryFormSchema } from "../schemas/word-discovery-form-schema";
import type { WordDiscoveryFormValues } from "../types/word-discovery-form";
import { Header } from "@/components/header/header";

export const WordDiscoveryPage = () => {
  const form = useForm<WordDiscoveryFormValues>({
    resolver: zodResolver(wordDiscoveryFormSchema),
  });
  const { sourceId } = useWatch<WordDiscoveryFormValues>({
    control: form.control,
  });

  const sourcesQuery = useQuery({
    queryKey: ["/collectors/sources"],
    queryFn: listSources,
  });
  const entitiesQuery = useQuery({
    queryKey: ["/collectors/entities", sourceId],
    queryFn: sourceId ? () => listEntities(sourceId) : skipToken,
  });
  const imageMutation = useMutation({
    mutationFn: fetchImages,
  });

  return (
    <div>
      <Header />

      <main>
        <WordDiscoveryForm
          form={form}
          entity={{
            list: entitiesQuery.data ?? [],
            isLoading: entitiesQuery.isLoading,
            isError: entitiesQuery.isError,
          }}
          source={{
            list: sourcesQuery.data ?? [],
            isLoading: sourcesQuery.isLoading,
            isError: sourcesQuery.isError,
          }}
          image={{
            isPending: imageMutation.isPending,
            mutate: imageMutation.mutate,
            reset: imageMutation.reset,
            isError: imageMutation.isError,
          }}
        />

        <WordCloudResult image={imageMutation.data ?? null} />
      </main>
    </div>
  );
};
