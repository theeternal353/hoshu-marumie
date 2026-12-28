"use client";

import { SHARE_SUFFIX, SITE_URL } from "@/app/site-links";

export default function XShareButton() {
  function shareCurrentPage() {
    const heading = document.querySelector("main h1")?.textContent?.trim();
    const title = heading || document.title.split("｜")[0].trim() || SHARE_SUFFIX;
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    const url = canonical || new URL(window.location.pathname, `${SITE_URL}/`).toString();
    const text = `${title}\n${SHARE_SUFFIX}`;
    const intent = new URL("https://x.com/intent/post");
    intent.searchParams.set("text", text);
    intent.searchParams.set("url", url);
    window.open(intent.toString(), "_blank", "noopener,noreferrer");
  }

  return (
    <button
      type="button"
      onClick={shareCurrentPage}
      className="fixed bottom-5 right-4 z-50 rounded-lg bg-[#111] px-5 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004FB8]"
      aria-label="Xへ投稿（新しいタブで開く）"
    >
      Xへ投稿
    </button>
  );
}
