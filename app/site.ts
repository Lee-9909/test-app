// 배포 주소: NEXT_PUBLIC_SITE_URL을 우선 사용하고, 없으면 Vercel의 프로덕션 도메인을 사용합니다.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const SITE_NAME = "GiftFinder";
export const SITE_TITLE = "GiftFinder - 조건 기반 선물 추천";
export const SITE_DESCRIPTION = "나이, 관계, 관심사, 예산, 목적을 알려주시면 딱 맞는 선물을 추천해드려요.";
