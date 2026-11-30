import type { PriceCompareProductSeed } from "./gifts";

/**
 * 가격 비교 사이트(다나와 등) 상품 페이지에서 "직접 읽은" 판매가로 확인한 상품.
 * (카카오 선물하기 상품은 kakao-products.ts, 브랜드 공식몰에서 가격을 읽은 상품은 official-products.ts)
 *
 * - priceCompareUrl  같은 모델·색상의 가격 비교 페이지 (필수)
 * - price            그 페이지에서 읽은 판매가 (필수). 어느 판매처 가격인지 source에 적는다
 * - checkedAt        페이지를 읽은 날짜 (필수)
 * - sourcePriceUpdatedAt  출처 페이지에 표시된 가격 갱신일 (예: 다나와 ‘가격갱신일’). checkedAt과 구분해 적는다 (선택)
 * - source           출처 설명 (필수, 판매처와 사이트의 가격갱신일 포함)
 * - image, imageCredit, imageSourceUrl  official-products.ts와 같은 규칙
 */
export const PRICE_COMPARE_PRODUCTS: PriceCompareProductSeed[] = [
  {
    giftId: "wireless-mouse",
    brand: "로지텍",
    model: "M185 무선 마우스",
    color: "블루",
    price: 16900,
    priceCompareUrl: "https://prod.danawa.com/info/?pcode=1459065",
    sourcePriceUpdatedAt: "2026-11-11",
    checkedAt: "2026-11-23",
    source: "다나와 가격비교 · 판매처 ‘로지텍 공식온라인 스토어’ 판매가 (배송비 2,500원 별도, 다나와 가격갱신일 2026-11-11)",
  },
  {
    giftId: "wireless-mouse",
    brand: "로지텍",
    model: "M171 무선 마우스",
    color: "블루",
    price: 19890,
    priceCompareUrl: "https://prod.danawa.com/info/?pcode=4044662",
    sourcePriceUpdatedAt: "2026-10-15",
    checkedAt: "2026-11-23",
    source: "다나와 가격비교 · 최저가 (G마켓, 배송비 3,000원 별도, 다나와 가격갱신일 2026-10-15)",
    image: "/images/products/logitech-m171-blue.jpg",
    imageCredit: "Kskhh / Wikimedia Commons · CC BY-SA 4.0",
    imageSourceUrl: "https://commons.wikimedia.org/wiki/File:Logitech_M171_Blue_Mouse.jpg",
  },
  // 독서대 (2026-11-30 확인). 다나와 사진은 쇼핑몰 출처 이미지라 게시 근거가 없어 사진은 넣지 않았다
  {
    giftId: "book-stand",
    brand: "씨앤초이스",
    model: "접이식 아크릴 독서대 (고정형)",
    price: 18900,
    priceCompareUrl: "https://prod.danawa.com/info/?pcode=123236233",
    sourcePriceUpdatedAt: "2026-08-24",
    checkedAt: "2026-11-30",
    source: "다나와 가격비교 · 최저가 (오늘의집, 배송비 3,000원 별도, 다나와 가격갱신일 2026-08-24)",
  },
  {
    giftId: "book-stand",
    brand: "노르잇",
    model: "투명 독서대 PR02B",
    price: 47336,
    priceCompareUrl: "https://prod.danawa.com/info/?pcode=122632271",
    sourcePriceUpdatedAt: "2026-10-16",
    checkedAt: "2026-11-30",
    source: "다나와 가격비교 · 최저가 (이마트몰, 무료배송, 다나와 가격갱신일 2026-10-16)",
  },
  {
    giftId: "book-stand",
    brand: "노르잇",
    model: "무소음회전형 PR02AR 투명독서대",
    price: 58006,
    priceCompareUrl: "https://prod.danawa.com/info/?pcode=123764295",
    sourcePriceUpdatedAt: "2026-08-24",
    checkedAt: "2026-11-30",
    source: "다나와 가격비교 · 최저가 (SSG.COM, 무료배송, 다나와 가격갱신일 2026-08-24)",
  },
];
