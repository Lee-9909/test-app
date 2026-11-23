"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// adsbygoogle.js 스크립트는 app/layout.tsx의 <head>에서 한 번만 불러온다. 여기서는 광고 자리만 만든다.
const AD_CLIENT = "ca-pub-9397685115085795";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

function AdSlot({ slot }: { slot: string }) {
  const ref = useRef<HTMLModElement>(null);

  useEffect(() => {
    const el = ref.current;
    // 이미 채워진 자리에 다시 push하면 AdSense 오류가 나므로 한 번만 요청한다 (개발 모드 StrictMode의 이중 실행 대비)
    if (!el || el.getAttribute("data-adsbygoogle-status")) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // 광고 차단기 등으로 실패해도 페이지는 그대로 둔다
    }
  }, []);

  return (
    <ins
      ref={ref}
      className="adsbygoogle"
      style={{ display: "block" }}
      data-ad-client={AD_CLIENT}
      data-ad-slot={slot}
      data-ad-format="auto"
      data-full-width-responsive="true"
    />
  );
}

/**
 * AdSense 광고 단위. 클라이언트 쪽 페이지 이동 때는 <ins>가 그대로 남아 광고가 다시 뜨지 않으므로,
 * 경로(pathname)가 바뀌면 key로 새 <ins>를 만들어 광고를 다시 요청한다.
 */
export function AdUnit({ slot, className = "" }: { slot: string; className?: string }) {
  const pathname = usePathname();
  return (
    <div className={className}>
      <AdSlot key={pathname} slot={slot} />
    </div>
  );
}
