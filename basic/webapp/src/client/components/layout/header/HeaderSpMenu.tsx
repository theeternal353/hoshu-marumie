import Link from "next/link";
import { ABOUT_HREF, SOURCE_CODE_URL } from "@/client/lib/header-navigation";
import type {
  ComingSoonPoliticianMenuItem,
  HeaderOrganizationMenuItem,
  HeaderPoliticianMenuItem,
} from "@/client/lib/header-navigation";

interface HeaderSpMenuProps {
  id: string;
  organizations: HeaderOrganizationMenuItem[];
  /** 旧管理画面との型互換用。政治家の調研費メニューには使用しない。 */
  politicians: HeaderPoliticianMenuItem[];
  comingSoonPoliticians?: ComingSoonPoliticianMenuItem[];
  onNavigate: () => void;
}

const FOCUS_CLASS =
  "rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004FB8]";

export default function HeaderSpMenu({ id, organizations, onNavigate }: HeaderSpMenuProps) {
  return (
    <nav id={id} aria-label="メニュー" className="sp-menu flex max-h-[90dvh] flex-col gap-6 overflow-y-auto bg-[#EDF4FC] p-5 text-black">
      <section aria-label="政党・政治団体">
        <h2 className="mb-3 text-xs font-bold text-[#003E91]">政党・政治団体</h2>
        <ul className="grid grid-cols-2 gap-3">
          {organizations.map((organization) => (
            <li key={organization.slug}>
              <Link
                href={organization.href}
                onClick={onNavigate}
                aria-current={organization.isCurrent ? "page" : undefined}
                className={`block rounded-xl bg-white p-3 text-sm font-bold ${FOCUS_CLASS}`}
              >
                {organization.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="このサイトについて" className="flex flex-col gap-2 border-t border-[#D7E1EE] pt-4">
        <h2 className="text-xs font-bold text-[#003E91]">このサイトについて</h2>
        <Link href={ABOUT_HREF} onClick={onNavigate} className={`min-h-11 pt-2 text-sm font-bold ${FOCUS_CLASS}`}>
          データについて
        </Link>
        <a href={SOURCE_CODE_URL} target="_blank" rel="noopener noreferrer" onClick={onNavigate} className={`min-h-11 pt-2 text-sm font-bold ${FOCUS_CLASS}`}>
          ソースコード（GitHub）
          <span className="sr-only">（別タブで開きます）</span>
        </a>
      </section>
    </nav>
  );
}

export function ExternalIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}
