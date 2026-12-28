import "server-only";
import { AboutCard, AboutExternalLink, AboutSectionHeading } from "@/client/components/about/AboutParts";
import { SOURCE_CODE_URL } from "@/client/lib/header-navigation";

/**
 * ソースコードへのリンクを案内する。
 */
export default function OpenSourceAdoptionSection() {
  return (
    <AboutCard labelledBy="site-oss" className="gap-6">
      <AboutSectionHeading
        id="site-oss"
        eyebrow="ソースコード"
        title={
          <>
            改変版のソースコード
          </>
        }
      >
        このサイトは AGPL-3.0 の marumie を改変して使用しています。
      </AboutSectionHeading>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
        <AboutExternalLink
          href={SOURCE_CODE_URL}
          ariaLabel="ソースコードを見る（GitHubが別タブで開きます）"
        >
          ソースコードを見る（GitHub）
        </AboutExternalLink>
      </div>
    </AboutCard>
  );
}
