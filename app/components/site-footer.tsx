"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { FAMILY_SITES } from "../family-sites";

/** 모든 페이지 하단의 공통 푸터. 왼쪽은 사이트 정보, 오른쪽은 FAMILY SITE 펼침 메뉴 */
export function SiteFooter() {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // 펼친 상태에서 Esc를 누르거나 메뉴 바깥을 누르면 닫는다. Esc로 닫으면 버튼으로 포커스를 돌려준다
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const itemClass =
    "flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink outline-none transition-colors hover:bg-blush focus-visible:bg-blush focus-visible:ring-2 focus-visible:ring-coral/50";

  return (
    <footer data-testid="site-footer" className="border-t border-line bg-cream">
      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-5 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="text-[13px] leading-6 text-sub">
          <p className="text-[15px] font-bold tracking-tight text-ink">GiftFinder</p>
          <p>
            제작 <span className="font-medium text-ink">이지수</span>
            <span aria-hidden className="mx-1.5 text-line">
              |
            </span>
            2026 웹페이지 만들기 수업
          </p>
          <p className="text-xs text-sub/80">© 2026 GiftFinder</p>
        </div>

        <div ref={rootRef} className="relative self-start sm:self-auto">
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((value) => !value)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-[13px] font-semibold tracking-wide text-ink outline-none transition-colors hover:border-coral/40 hover:bg-blush focus-visible:ring-2 focus-visible:ring-coral/50"
          >
            FAMILY SITE
            <span aria-hidden className={`text-xs text-sub transition-transform ${open ? "rotate-180" : ""}`}>
              ▴
            </span>
          </button>
          {open && (
            <ul
              id={menuId}
              aria-label="패밀리 사이트"
              className="absolute bottom-full left-0 z-40 mb-2 w-60 rounded-2xl border border-line bg-white p-1.5 shadow-panel sm:left-auto sm:right-0"
            >
              {FAMILY_SITES.map((site) => (
                <li key={site.url}>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${site.name} (새 탭에서 열림)`}
                    className={itemClass}
                  >
                    <span>
                      <span aria-hidden className="mr-1.5">
                        {site.emoji}
                      </span>
                      {site.name}
                    </span>
                    <span aria-hidden className="text-xs text-sub">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
              <li className="mt-1 border-t border-line pt-1">
                <Link href="/family" onClick={() => setOpen(false)} className={`${itemClass} text-coral-hover`}>
                  패밀리 사이트 모아보기
                  <span aria-hidden className="text-xs">
                    →
                  </span>
                </Link>
              </li>
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
