// Start headings at h2: Header owns the h1 for the site name, so making
// this page title an h1 would leave two h1 elements in one document.
export const CopyrightDisclaimerPage = () => {
  return (
    <main className={"mx-auto max-w-3xl px-4 py-8 text-sm text-left"}>
      <h2 className={"font-medium text-xl"}>{"著作権・免責事項"}</h2>

      {/* aria-labelledby points at the heading so each section becomes a
            region with an accessible name. aria-label would hold a second
            copy of the heading text that could drift from the heading. */}
      <section aria-labelledby={"about-service"} className={"mt-8"}>
        <h3 id={"about-service"} className={"font-medium text-lg"}>
          {"本サービスについて"}
        </h3>

        <p className={"mt-4"}>
          {
            "Kotogumoは、公開されているブログのタイトル、文章をもとにワードクラウドを生成する、ファンが作成した非公式のサービスです。"
          }
        </p>

        <p className={"mt-4"}>
          {
            "ワードクラウドとは、出現回数の多い単語をより大きく表示することで、よく使われている言葉を一目で把握できるようにした図です。"
          }
        </p>

        <p className={"mt-4"}>
          {"文章は単語ごとに区切り、品詞をもとに表示する言葉を選んでいます。"}
        </p>

        <p className={"mt-4"}>
          {"各グループ、所属事務所および公式サイトとは一切関係ありません。"}
        </p>
      </section>

      <section aria-labelledby={"data-scope"} className={"mt-8"}>
        <h3 id={"data-scope"} className={"font-medium text-lg"}>
          {"データの範囲について"}
        </h3>

        <p className={"mt-4"}>
          {"分析対象のブログ記事は、各グループの公式サイトと"}
          <a
            href={"https://www.sakamichi.co/"}
            className={"underline underline-offset-2"}
          >
            {"www.sakamichi.co"}
          </a>
          {"から取得しています。"}
        </p>

        <p className={"mt-4"}>
          {
            "一部のブログは途中からの収録となっており、公開されたすべての記事を分析対象としているわけではありません。"
          }
        </p>

        <p className={"mt-4"}>
          {
            "また、ワードクラウドに表示されるのは名詞、動詞、形容詞などの一部の品詞に限られ、表示される単語数にも上限があります。そのため、分析した記事に現れたすべての単語が表示されるわけではありません。"
          }
        </p>
      </section>

      <section aria-labelledby={"about-copyright"} className={"mt-8"}>
        <h3 id={"about-copyright"} className={"font-medium text-lg"}>
          {"著作権について"}
        </h3>

        <p className={"mt-4"}>
          {
            "分析対象となるブログのタイトル、文章等に関する著作権その他の権利は、それぞれの正当な権利者に帰属します。"
          }
        </p>

        <p className={"mt-4"}>
          {
            "本サービスは、ブログのタイトル、文章を分析・可視化することを目的としており、原文の転載や再配布を目的とするものではありません。"
          }
        </p>

        <p className={"mt-4"}>
          {
            "権利上の問題がございましたら、お問い合わせフォームよりご連絡ください。内容を確認のうえ、適切に対応します。"
          }
        </p>
      </section>

      <section aria-labelledby={"disclaimer"} className={"mt-8"}>
        <h3 id={"disclaimer"} className={"font-medium text-lg"}>
          {"免責事項"}
        </h3>

        <p className={"mt-4"}>
          {
            "本サービスで生成されるワードクラウドは、独自の分析処理によるものであり、その正確性や完全性を保証するものではありません。"
          }
        </p>

        <p className={"mt-4"}>
          {
            "単語への分解は自動的に行われるため、固有名詞や造語などが意図しない位置で区切られ、本来の語とは異なる形で表示される場合があります。"
          }
        </p>

        <p className={"mt-4"}>
          {
            "また、予告なくサービスの内容を変更したり、提供を停止したりする場合があります。"
          }
        </p>
      </section>
    </main>
  );
};
