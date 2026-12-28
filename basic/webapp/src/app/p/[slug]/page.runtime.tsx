import "server-only";
import { notFound } from "next/navigation";

/** 個人調査研究広報滞在費ページはこのサイトでは公開しない。 */
export default async function PoliticianYearRedirect({
  params: _params,
}: {
  params: Promise<{ slug: string }>;
}) {
  notFound();
}
