import { Link } from "@tanstack/react-router";

export const Footer = () => {
  return (
    <footer>
      <Link to={"/privacy-policy"}>{"プライバシーポリシー"}</Link>
      <Link to={"/copyright-disclaimer"}>{"利用規約・免責事項"}</Link>
      <a
        href={
          "https://docs.google.com/forms/d/e/1FAIpQLSeoJgkuxCBKomwTJtICxupxeZFQlJtcPHXtO0MXktBuwZTZzw/viewform?usp=dialog"
        }
      >
        {"お問い合わせ"}
      </a>
    </footer>
  );
};
