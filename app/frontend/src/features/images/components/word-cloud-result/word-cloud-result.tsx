import type { GetImageResponse } from "@kotogumo/schemas/images";

type Props = {
  image: GetImageResponse | null;
};

export const WordCloudResult = (props: Props) => {
  const { image } = props;

  return (
    <div>
      {image && (
        <img
          alt={`${import.meta.env.VITE_ENTITY_JA_LABEL}さんがよく使う言葉を可視化した画像`}
          src={image.name}
        />
      )}
    </div>
  );
};
