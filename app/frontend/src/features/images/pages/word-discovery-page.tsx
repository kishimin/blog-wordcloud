import { WordDiscoveryForm } from "../components/word-discovery-form/word-discovery-form";

export const WordDiscoveryPage = () => {
  return (
    <WordDiscoveryForm
      entities={[]}
      sources={[{ id: 1, name: "test" }]}
      loading={false}
    />
  );
};
