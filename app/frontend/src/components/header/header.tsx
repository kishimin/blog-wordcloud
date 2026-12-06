import logoImage from "../../assets/logo.svg";

export const Header = () => {
  return (
    <header>
      <div className={"flex items-center "}>
        <img src={logoImage} alt={"Kotogumoのロゴ画像"} className={"size-16"} />

        <h1 className={"font-medium text-3xl"}>{"Kotogumo"}</h1>
      </div>
    </header>
  );
};
