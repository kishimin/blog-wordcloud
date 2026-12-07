import { Link } from "@tanstack/react-router";
import logoImage from "../../assets/logo.svg";

export const Header = () => {
  return (
    <header>
      <div className={"flex items-center"}>
        <img src={logoImage} alt={"Kotogumoのロゴ画像"} className={"size-16"} />

        <h1 className={"font-medium text-2xl"}>
          <Link to={"/"}>{"Kotogumo"}</Link>
        </h1>
      </div>
    </header>
  );
};
