import type { Metadata } from "next";
import Link from "next/link";
import { FAMILY_SITES } from "../family-sites";
import { SITE_NAME } from "../site";

export const metadata: Metadata = {
  title: `패밀리 사이트 | ${SITE_NAME}`,
  description: "GiftFinder와 함께하는 패밀리 사이트를 소개해요.",
  alternates: { canonical: "/family" },
};

const CONTAINER = "mx-auto w-full max-w-[1160px] px-5 sm:px-8";

export default function FamilyPage() {
  return (
    <div className="flex flex-1 flex-col bg-background text-[15px] text-ink">
      <header className="border-b border-line bg-white/95">
        <nav className={`${CONTAINER} flex h-16 items-center justify-between`}>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg text-[17px] font-bold tracking-tight text-ink outline-none focus-visible:ring-2 focus-visible:ring-coral/50"
          >
            <span aria-hidden className="relative h-6 w-6 overflow-hidden rounded-lg bg-coral">
              <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-apricot" />
              <span className="absolute inset-x-0 top-[38%] h-1.5 bg-apricot" />
            </span>
            GiftFinder
          </Link>
          <Link
            href="/"
            className="inline-flex h-9 items-center rounded-full border border-line bg-white px-3.5 text-sm font-semibold text-ink outline-none transition-colors hover:border-coral/40 hover:bg-blush focus-visible:ring-2 focus-visible:ring-coral/50"
          >
            ← 선물 추천으로
          </Link>
        </nav>
      </header>

      <main className="flex-1 bg-[linear-gradient(180deg,#fff0ed_0%,#fff9f5_45%)]">
        <section className={`${CONTAINER} py-12 md:py-16`}>
          <p className="text-[13px] font-semibold tracking-wide text-coral-hover">FAMILY SITE</p>
          <h1 className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-[34px]">패밀리 사이트</h1>
          <p className="mt-2 text-[15px] leading-7 text-sub">GiftFinder와 함께하는 사이트를 소개해요. 링크는 새 탭에서 열려요.</p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {FAMILY_SITES.map((site) => (
              <li key={site.url}>
                <article className="flex h-full flex-col rounded-[20px] border border-line bg-white p-5 shadow-card sm:p-6">
                  <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-2xl">
                    {site.emoji}
                  </span>
                  <h2 className="mt-4 text-lg font-bold tracking-tight text-ink">{site.name}</h2>
                  <p className="mt-1 text-sm leading-6 text-sub">{site.description}</p>
                  <p className="mt-1 break-all text-xs text-sub/80">{site.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</p>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${site.name} 방문하기 (새 탭에서 열림)`}
                    className="mt-5 inline-flex h-11 items-center justify-center gap-1.5 self-stretch rounded-full bg-coral px-5 text-sm font-semibold text-white outline-none transition-colors hover:bg-coral-hover focus-visible:ring-2 focus-visible:ring-coral/50 focus-visible:ring-offset-2 sm:self-start"
                  >
                    사이트 방문하기
                    <span aria-hidden>↗</span>
                  </a>
                </article>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
