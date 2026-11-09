import type { KakaoProductSeed } from "./gifts";

/**
 * 카카오 선물하기에서 "직접 확인한" 상품만 여기에 추가하세요.
 * 크롤링하거나 링크·가격·순위를 추측해서 넣지 마세요.
 *
 * - giftId        연결할 선물 종류 id (필수)
 *                 earbuds, perfume, tumbler, sneakers, book, speaker, diffuser, keyboard,
 *                 coffee, game-card, massager, wallet, cosmetics, travel-pouch, cookware, smartwatch
 * - brand, model  브랜드와 상품명 (필수)
 * - price         확인한 날의 판매가, 원 단위 숫자 (필수). 화면에는 ±15% "예상 가격대"로 표시됨
 * - kakaoGiftUrl  카카오 선물하기 상품 주소 (필수, https://gift.kakao.com/ 로 시작해야 버튼이 보임)
 * - checkedAt     확인한 날짜 "YYYY-MM-DD" (필수)
 * - ages          추천 연령대 (선택, 여러 개 가능): "10대" | "20대" | "30대" | "40대" | "50대 이상"
 *                 비워두면 선물 종류의 연령대를 따름
 * - recommendReason  추천 이유 (선택)
 * - source        참고 출처 (선택)
 *
 * 예시 (값은 실제로 확인한 내용으로 바꿔서 주석을 풀어 쓰세요):
 * {
 *   giftId: "tumbler",
 *   brand: "브랜드명",
 *   model: "상품명 그대로",
 *   price: 25000,
 *   kakaoGiftUrl: "https://gift.kakao.com/product/상품번호",
 *   checkedAt: "2026-11-09",
 *   ages: ["20대", "30대"],
 *   recommendReason: "가볍고 세척이 쉬워 출퇴근용으로 쓰기 좋아요.",
 *   source: "카카오 선물하기 상품 페이지",
 * },
 */
export const KAKAO_PRODUCTS: KakaoProductSeed[] = [];
