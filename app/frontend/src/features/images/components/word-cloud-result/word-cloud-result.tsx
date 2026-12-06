type Props = {
  image: Blob | null;
};

export const WordCloudResult = (props: Props) => {
  const { image } = props;

  return (
    <div>
      {image && (
        <img
          alt={`${import.meta.env.VITE_ENTITY_JA_LABEL}がよく使う言葉を可視化した画像`}
          src={URL.createObjectURL(image)}
        />
      )}
    </div>
  );
};
