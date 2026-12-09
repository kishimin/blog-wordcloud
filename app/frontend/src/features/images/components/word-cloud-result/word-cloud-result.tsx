import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  image: Blob | null;
};

export const WordCloudResult = (props: Props) => {
  const { image } = props;

  return (
    <div>
      {image && (
        <div>
          <img
            alt={`${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`}
            src={URL.createObjectURL(image)}
          />

          <Button
            nativeButton={false}
            render={
              <a
                href={URL.createObjectURL(image)}
                download={`${crypto.randomUUID()}.png`}
              >
                {"画像をダウンロード"}
                <Download />
              </a>
            }
          />
        </div>
      )}
    </div>
  );
};
