interface CsvDownloadLinkProps {
  slug: string;
  year: number;
  className?: string;
  children?: React.ReactNode;
}

export default function CsvDownloadLink({
  slug,
  year,
  className = "",
  children = "出入金履歴をCSVでダウンロード",
}: CsvDownloadLinkProps) {
  return (
    <a className={className} href={`/csv/${slug}/${year}.csv`} download>
      {children}
    </a>
  );
}
