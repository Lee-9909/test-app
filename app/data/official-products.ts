import type { OfficialProductSeed } from "./gifts";

/**
 * 브랜드 공식 온라인몰에서 "직접 확인한" 상품만 여기에 추가하세요. (카카오 선물하기 상품은 kakao-products.ts)
 * 크롤링하거나 모델명·가격·주소를 추측해서 넣지 마세요.
 *
 * - giftId        연결할 선물 종류 id (필수). 확인 가격이 그 선물 종류의 참고 예산 범위 안에 있어야
 *                 같은 예산 필터에서 추천돼요 (선물 종류 범위로 먼저 걸러지기 때문)
 * - brand, model  브랜드와 공식몰에 적힌 정확한 제품명·모델명 (필수)
 * - color         색상·용량 (선택)
 * - price         공식몰에서 확인한 판매가, 원 단위 (필수)
 * - officialUrl   모델명과 판매가를 읽은 공식몰 상품 페이지 (필수, https)
 * - checkedAt     확인한 날짜 "YYYY-MM-DD" (필수)
 * - source        출처 설명 (필수, 예: "브랜드 공식 온라인 스토어")
 * - priceCompareUrl  다나와 등에서 같은 모델의 가격 비교 페이지 (선택)
 * - image         이 모델·색상의 실제 사진 경로 (선택, public/images/products/ 아래 파일)
 * - imageCredit, imageSourceUrl
 *                 사진 출처·사용 근거와 원본 페이지 (image가 있으면 필수).
 *                 public/images/products/CREDITS.md에도 같은 내용을 적어 주세요.
 *
 * 사진 게시 근거를 확인하지 못한 상품은 여기에 넣지 말고 docs/product-candidates.md 후보 목록에 남깁니다.
 */
export const OFFICIAL_PRODUCTS: OfficialProductSeed[] = [
  {
    giftId: "board-game",
    brand: "코리아보드게임즈",
    model: "윙스팬",
    // 확인 당시 판매가 (정가 99,000원에서 25% 할인 표시, 할인 종료일 표시 없음). 1~5명, 40~70분, 만 14세 이상
    price: 74250,
    officialUrl: "https://www.koreaboardgames.com/product/detail?prdCd=PD2024002230YYCP",
    checkedAt: "2026-11-23",
    source: "코리아보드게임즈 공식 온라인몰 판매가 (정가 99,000원, 25% 할인가)",
  },
];
