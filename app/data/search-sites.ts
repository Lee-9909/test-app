/**
 * 선물 종류·상품 검색에 쓰는 외부 검색처.
 *
 * 여기에는 실제로 열어 확인한 검색 URL만 둔다 (2026-11-30, 데스크톱 Chrome으로 확인).
 * - 확인 내용: 최종 주소가 같은 사이트의 검색 결과 페이지인지, 검색창이나 제목에 넘긴 검색어가 그대로 들어가는지
 * - 가격 필터: 결과 목록의 판매가가 실제로 범위 안으로 좁혀지는 것을 확인한 검색처에만 priceParams를 둔다.
 *   확인하지 않은 가격 파라미터는 만들지 않는다. priceParams가 없으면 외부 검색에는 예산이 적용되지 않는다.
 *
 * 확인했지만 지금은 쓰지 않는 곳: 알라딘·YES24(도서, 교보문고로 대체), 29CM(가격 파라미터 미확인).
 * 확인하지 못해 쓰지 않는 곳: 올리브영(접속 확인 화면만 열림), 네이버쇼핑(자동 접속 제한 화면).
 */
export type SearchSiteId = "danawa" | "kyobo" | "musinsa" | "ohouse" | "idus" | "kakao-gift";

export type SearchSite = {
  id: SearchSiteId;
  name: string;
  /** 검색어를 넣은 검색 결과 주소 */
  buildUrl: (query: string) => string;
  /** 가격 필터를 지원하는 것이 확인된 검색처만: 원 단위 최소·최대 (없는 쪽은 null) */
  priceParams?: (min: number | null, max: number | null) => Record<string, string>;
  /** 확인한 날짜 */
  verifiedAt: string;
};

const q = encodeURIComponent;

export const SEARCH_SITES: Record<SearchSiteId, SearchSite> = {
  // 디지털·가전·건강기기. 예전 주소(dsearch.php?query=)는 이 주소로 넘어간다.
  // minPrice·maxPrice를 넣으면 가격 입력칸에만 값이 들어가고 결과에는 범위 밖 가격이 섞여 나와 예산은 넘기지 않는다.
  danawa: {
    id: "danawa",
    name: "다나와",
    buildUrl: (query) => `https://search.danawa.com/?query=${q(query)}`,
    verifiedAt: "2026-11-30",
  },
  // 도서. 제목 "<검색어> 검색결과 | 교보문고"와 검색창 값으로 확인
  kyobo: {
    id: "kyobo",
    name: "교보문고",
    buildUrl: (query) => `https://search.kyobobook.co.kr/search?keyword=${q(query)}`,
    verifiedAt: "2026-11-30",
  },
  // 패션. minPrice·maxPrice(원)를 넣으면 목록 판매가가 모두 범위 안이고 "10,000원 ~ 30,000원" 필터가 표시됨.
  // 한쪽만 넣어도(최소만·최대만) 적용되는 것을 확인함
  musinsa: {
    id: "musinsa",
    name: "무신사",
    buildUrl: (query) => `https://www.musinsa.com/search/goods?keyword=${q(query)}`,
    priceParams: (min, max) => ({
      ...(min !== null && min > 0 ? { minPrice: String(min) } : {}),
      ...(max !== null && Number.isFinite(max) ? { maxPrice: String(max) } : {}),
    }),
    verifiedAt: "2026-11-30",
  },
  // 리빙·인테리어. 제목 "<검색어>의 검색결과 …개 | … 오늘의집"으로 확인
  ohouse: {
    id: "ohouse",
    name: "오늘의집",
    buildUrl: (query) => `https://ohou.se/search/index?query=${q(query)}`,
    verifiedAt: "2026-11-30",
  },
  // 주문 제작·수공예. 제목 "<검색어> | 아이디어스"로 확인
  idus: {
    id: "idus",
    name: "아이디어스",
    buildUrl: (query) => `https://www.idus.com/v2/search?keyword=${q(query)}`,
    verifiedAt: "2026-11-30",
  },
  // 선물 세트(뷰티·건강식품 등). 제목 "<검색어> | 검색 : 선물하기"로 확인
  "kakao-gift": {
    id: "kakao-gift",
    name: "카카오 선물하기",
    buildUrl: (query) => `https://gift.kakao.com/search/result?query=${q(query)}`,
    verifiedAt: "2026-11-30",
  },
};

/** 검색 결과 주소. 가격 필터가 확인된 검색처이고 예산이 있을 때만 가격을 붙인다 */
export function buildSearchUrl(
  site: SearchSite,
  query: string,
  budget: { min: number; max: number } | null,
): { url: string; budgetApplied: boolean } {
  const base = site.buildUrl(query);
  if (!budget || !site.priceParams) return { url: base, budgetApplied: false };
  const params = site.priceParams(budget.min > 0 ? budget.min : null, Number.isFinite(budget.max) ? budget.max : null);
  const entries = Object.entries(params);
  if (entries.length === 0) return { url: base, budgetApplied: false };
  const url = new URL(base);
  for (const [key, value] of entries) url.searchParams.set(key, value);
  return { url: url.toString(), budgetApplied: true };
}
