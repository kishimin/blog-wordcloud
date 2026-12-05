import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  loading: boolean;
};

export const DiscoverdWordsButton = (props: Props) => {
  const { loading } = props;

  return (
    <Button disabled={loading}>
      {loading ? "言葉を集めています..." : "よく使う言葉を見てみる"}
      <ArrowRight />
    </Button>
  );
};
