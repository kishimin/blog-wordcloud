import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  isPending: boolean;
};

export const DiscoverdWordsButton = (props: Props) => {
  const { isPending } = props;

  return (
    <Button type={"submit"} disabled={isPending}>
      {isPending ? "言葉を集めています..." : "よく使う言葉を見てみる"}
      <ArrowRight />
    </Button>
  );
};
