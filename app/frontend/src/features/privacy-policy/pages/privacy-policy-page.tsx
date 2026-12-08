// Start headings at h2: Header owns the h1 for the site name, so making
// this page title an h1 would leave two h1 elements in one document.
export const PrivacyPolicyPage = () => {
  return (
    <main className={"mx-auto max-w-3xl px-4 py-8 text-sm text-left"}>
      <h2 className={"font-medium text-xl"}>{"プライバシーポリシー"}</h2>

      <p className={"mt-4"}>
        {
          "Kotogumo（以下「本サービス」）では、利用者情報の取り扱いについて、以下のとおりプライバシーポリシー（以下「本ポリシー」）を定めます。"
        }
      </p>

      {/* aria-labelledby points at the heading so each section becomes a
            region with an accessible name. aria-label would hold a second
            copy of the heading text that could drift from the heading. */}
      <section aria-labelledby={"information-and-purpose"} className={"mt-8"}>
        <h3 id={"information-and-purpose"} className={"font-medium text-lg"}>
          {"取得する情報と利用目的"}
        </h3>

        <p className={"mt-4"}>
          {
            "本サービスでは、アクセス情報やお問い合わせフォームに入力された情報を、サービスの運営・改善、お問い合わせへの対応、不具合の調査および不正利用の防止のために利用します。"
          }
        </p>

        <p className={"mt-4"}>
          {"本サービスの利用にあたり、ユーザー登録やログインは必要ありません。"}
        </p>
      </section>

      <section aria-labelledby={"external-services"} className={"mt-8"}>
        <h3 id={"external-services"} className={"font-medium text-lg"}>
          {"外部サービスの利用"}
        </h3>

        <section aria-labelledby={"google-analytics"} className={"mt-4"}>
          <h4 id={"google-analytics"} className={"font-medium text-base"}>
            {"Google Tag Manager・Google Analytics"}
          </h4>

          <p className={"mt-4"}>
            {
              "本サービスでは、Google Tag ManagerおよびGoogleによるアクセス解析ツール「Google Analytics」を利用しています。"
            }
          </p>

          <p className={"mt-4"}>
            {
              "Google Analyticsは、Cookieを使用して利用状況に関するデータを収集します。"
            }
          </p>

          <p className={"mt-4"}>{"詳細については、以下をご確認ください。"}</p>

          <ul className={"mt-4 list-disc pl-6"}>
            <li>
              <a
                href={
                  "https://marketingplatform.google.com/about/analytics/terms/jp/"
                }
                className={"underline underline-offset-2"}
              >
                {"Googleアナリティクスサービス利用規約"}
              </a>
            </li>

            <li>
              <a
                href={"https://policies.google.com/"}
                className={"underline underline-offset-2"}
              >
                {"Googleポリシーと規約"}
              </a>
            </li>
          </ul>
        </section>

        <section aria-labelledby={"google-forms"} className={"mt-8"}>
          <h4 id={"google-forms"} className={"font-medium text-base"}>
            {"Googleフォーム"}
          </h4>

          <p className={"mt-4"}>
            {
              "本サービスでは、お問い合わせの受付にGoogleフォームを利用しています。"
            }
          </p>

          <p className={"mt-4"}>
            {
              "入力された情報は、お問い合わせへの対応およびサービスの運営・改善に利用します。"
            }
          </p>

          <ul className={"mt-4 list-disc pl-6"}>
            <li>
              <a
                href={"https://policies.google.com/privacy?hl=ja"}
                className={"underline underline-offset-2"}
              >
                {"Google プライバシーポリシー"}
              </a>
            </li>
          </ul>
        </section>

        <section aria-labelledby={"cloudflare-workers"} className={"mt-8"}>
          <h4 id={"cloudflare-workers"} className={"font-medium text-base"}>
            {"Cloudflare Workers"}
          </h4>

          <p className={"mt-4"}>
            {
              "本サービスでは、Webサイトの配信にCloudflare Workersを利用しています。サービスの提供に伴い、IPアドレス等の通信情報がCloudflareによって処理される場合があります。"
            }
          </p>

          <ul className={"mt-4 list-disc pl-6"}>
            <li>
              <a
                href={"https://www.cloudflare.com/privacypolicy/"}
                className={"underline underline-offset-2"}
              >
                {"Cloudflare プライバシーポリシー"}
              </a>
            </li>
          </ul>
        </section>
      </section>

      <section aria-labelledby={"personal-information"} className={"mt-8"}>
        <h3 id={"personal-information"} className={"font-medium text-lg"}>
          {"個人情報の取り扱い"}
        </h3>

        <p className={"mt-4"}>
          {
            "取得した個人情報は適切に管理します。本人の同意がある場合や法令で認められている場合を除き、個人データを第三者に提供することはありません。"
          }
        </p>
      </section>

      <section aria-labelledby={"operator-and-contact"} className={"mt-8"}>
        <h3 id={"operator-and-contact"} className={"font-medium text-lg"}>
          {"運営者情報・お問い合わせ"}
        </h3>

        <p className={"mt-4"}>{"サイト運営者：kishimin"}</p>

        <p className={"mt-4"}>
          {"本ポリシーや個人情報の取り扱いに関するお問い合わせは、"}
          <a
            href={
              "https://docs.google.com/forms/d/e/1FAIpQLSeoJgkuxCBKomwTJtICxupxeZFQlJtcPHXtO0MXktBuwZTZzw/viewform"
            }
            className={"underline underline-offset-2"}
          >
            {"お問い合わせフォーム"}
          </a>
          {"よりご連絡ください。"}
        </p>
      </section>

      <section aria-labelledby={"policy-changes"} className={"mt-8"}>
        <h3 id={"policy-changes"} className={"font-medium text-lg"}>
          {"プライバシーポリシーの変更"}
        </h3>

        <p className={"mt-4"}>
          {
            "本ポリシーは、サービス内容や法令の変更に伴い、変更する場合があります。"
          }
        </p>
      </section>

      {/* 制定日 is metadata for the whole policy, so it sits outside the
            change-notice region rather than being announced as part of it. */}
      <p className={"mt-8"}>{"制定日：2026年12月8日"}</p>
    </main>
  );
};
