import type { Metadata } from "next";
import { Noto_Sans, Noto_Sans_JP, Poppins } from "next/font/google";
import "./globals.css";
import Footer from "@/client/components/layout/footer/Footer";
import Header from "@/client/components/layout/header/Header";
import NonOfficialNotice from "@/client/components/layout/NonOfficialNotice";
import XShareButton from "@/client/components/common/XShareButton";
import { SITE_DESCRIPTION, SITE_TITLE, shareMetadata } from "@/app/site-metadata";
import { SITE_URL } from "@/app/site-links";

// ページ全体の日本語の書体（globals.css の body で指定）。太さは v9 で読み込んでいるものだけにする。
// 600 は読み込まない（v9 でも 600 の指定は 700 で描かれる）ので、実装では font-semibold を使わず font-bold にする
const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  // 800：サンキー図のラベルなど。読み込まないと 900 で描かれ、デザインより太くなる
  weight: ["400", "500", "700", "800", "900"],
  display: "swap",
  style: ["normal"],
});

const notoSans = Noto_Sans({
  variable: "--font-noto-sans",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700", "800", "900"],
  display: "swap",
  preload: true,
});

// 見出しカードの金額の数字（v9 の --num）。太さは 700 だけ使う
const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE_URL}/`),
  // 下層ページではページ名を既定のサイト名の前に付ける
  title: { default: SITE_TITLE, template: `%s｜${SITE_TITLE}` },
  description: SITE_DESCRIPTION,
  ...shareMetadata(),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head />
      <body
        className={`${notoSans.variable} ${notoSansJP.variable} ${poppins.variable} antialiased flex flex-col min-h-screen`}
      >
        <Header />
        <NonOfficialNotice />
        <XShareButton />
        <div className="flex-grow">{children}</div>
        <div className="mt-0 min-[641px]:mt-16">
          <Footer />
        </div>
      </body>
    </html>
  );
}
