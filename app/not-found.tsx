import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME } from "./site";

export const metadata: Metadata = {
  title: `페이지를 찾을 수 없어요 | ${SITE_NAME}`,
  robots: { index: false },
};

// 잘못된 주소로 들어온 방문자를 선물 추천 첫 화면으로 안내한다.
export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-[560px] flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <p className="text-sm font-semibold text-coral">404</p>
      <h1 className="mt-2 text-[26px] font-bold tracking-tight text-ink">페이지를 찾을 수 없어요</h1>
      <p className="mt-3 break-keep text-[15px] leading-relaxed text-sub">
        주소가 바뀌었거나 잘못 입력된 것 같아요. 첫 화면에서 조건을 골라 선물을 추천받아 보세요.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex h-12 items-center rounded-full bg-coral px-6 text-[15px] font-semibold text-white outline-none transition-colors hover:bg-coral-hover focus-visible:ring-2 focus-visible:ring-coral/50 focus-visible:ring-offset-2"
      >
        선물 추천받으러 가기
      </Link>
    </main>
  );
}
