import { Link } from "@tanstack/react-router";

export const Footer = () => {
  return (
    <footer className={"fixed inset-x-0 bottom-0 text-center space-y-2"}>
      <div className={"space-x-2 text-xs"}>
        <Link to={"/privacy-policy"} className={"underline underline-offset-2"}>
          {"プライバシーポリシー"}
        </Link>
        <Link
          to={"/copyright-disclaimer"}
          className={"underline underline-offset-2"}
        >
          {"著作権・免責事項"}
        </Link>
        <a
          href={
            "https://docs.google.com/forms/d/e/1FAIpQLSeoJgkuxCBKomwTJtICxupxeZFQlJtcPHXtO0MXktBuwZTZzw/viewform?usp=dialog"
          }
          className={"underline underline-offset-2"}
        >
          {"お問い合わせ"}
        </a>
      </div>

      <h2 className={"text-xs"}>{"© 2026 Kotogumo"}</h2>
    </footer>
  );
};
