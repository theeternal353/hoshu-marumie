import sources from "@/data/sources.json";
import missingData from "@/data/missing-data.json";
import Link from "next/link";

export function SourceNotes({ slug, year }: { slug: string; year: number }) {
  const records = sources.filter((item) => item.slug === slug && Number(item.year) === year);
  const missing = missingData.filter(
    (item) =>
      (item.slug === slug || item.slug === "*") &&
      (item.year == null || Number(item.year) === year),
  );
  if (records.length === 0 && missing.length === 0) return null;
  return (
    <section
      className="my-6 space-y-3 rounded-xl border border-[#d7e1ee] bg-white p-5"
      aria-label="出典・注記"
    >
      <h2 className="text-lg font-bold text-[#004FB8]">出典・注記</h2>
      {records.map((item) => (
        <article key={`${item.slug}-${item.year}`} className="space-y-1 text-sm leading-6">
          <p>
            <a
              className="text-[#004FB8] underline"
              href={item.pdf_url}
              target="_blank"
              rel="noreferrer"
            >
              原本PDF
            </a>
            （公表日: {item.published}）
          </p>
          {item.notes && <p>{item.notes}</p>}
        </article>
      ))}
      {missing.map((item, index) => (
        <article
          key={`${item.slug}-${item.year}-${item.document}-${index}`}
          className="space-y-1 text-sm leading-6"
        >
          <p className="font-bold">
            {item.status_label}
            {item.document ? `：${item.document}` : ""}
          </p>
          <p>{item.detail}</p>
          {item.source_hint && (
            <p>
              {/^https?:\/\//.test(item.source_hint) ? (
                <a
                  className="text-[#004FB8] underline"
                  href={item.source_hint}
                  target="_blank"
                  rel="noreferrer"
                >
                  出典・問い合わせ先
                </a>
              ) : (
                item.source_hint
              )}
            </p>
          )}
        </article>
      ))}
    </section>
  );
}

export function MissingDataCards() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {missingData
        .filter(
          (item) =>
            item.status !== "not_transcribed" &&
            item.status !== "not_investigated" &&
            item.status !== "none_listed" &&
            item.slug !== "*",
        )
        .map((item, index) => (
          <article
            key={`${item.slug}-${item.year}-${index}`}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <h3 className="font-bold">
              {item.name}
              {item.year ? `・${item.year}年分` : ""}
            </h3>
            <p className="mt-1 font-semibold text-[#004FB8]">{item.status_label}</p>
            <p className="mt-2 text-sm leading-6">{item.detail}</p>
            {item.slug.startsWith("hoshu-") && (
              <Link
                className="mt-2 inline-block text-sm text-[#004FB8] underline"
                href={`/o/${encodeURIComponent(item.slug)}/${item.year ?? 2026}`}
              >
                団体ページを見る
              </Link>
            )}
            {item.source_hint && (
              <p className="mt-2 text-xs leading-5">
                {/^https?:\/\//.test(item.source_hint) ? (
                  <a
                    className="text-[#004FB8] underline"
                    href={item.source_hint}
                    target="_blank"
                    rel="noreferrer"
                  >
                    出典・公表一覧
                  </a>
                ) : (
                  item.source_hint
                )}
              </p>
            )}
          </article>
        ))}
    </div>
  );
}
