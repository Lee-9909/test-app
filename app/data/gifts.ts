import { KAKAO_PRODUCTS } from "./kakao-products";
import { OFFICIAL_PRODUCTS } from "./official-products";
import { PRICE_COMPARE_PRODUCTS } from "./price-compare-products";
import { SEARCH_SITES, buildSearchUrl, type SearchSiteId } from "./search-sites";
import { CLUE_INDEX, type ClueId, type GiftClue } from "./clues";

export const AGES = ["10대", "20대", "30대", "40대", "50대", "60대 이상"] as const;
/** 받는 분의 연령대 (추천 필터용). 50대·60대 이상은 "50대 이상"으로 묶는다 */
export const TARGET_AGES = ["10대", "20대", "30대", "40대", "50대 이상"] as const;
export const ANY_AGE = "상관없음";
export const AGE_OPTIONS = [ANY_AGE, ...TARGET_AGES] as const;
export const RELATIONS = ["친구", "연인", "부모님", "형제자매", "직장동료", "선생님"] as const;
export const INTERESTS = ["패션", "게임", "운동", "음악", "IT", "독서", "여행", "요리", "뷰티"] as const;
export const OCCASIONS = ["생일", "기념일", "감사", "졸업", "집들이", "크리스마스"] as const;

/** 선물 대분류와 소분류 */
export const SUBCATEGORIES = {
  패션: ["의류", "신발", "가방", "패션소품"],
  뷰티: ["향수", "스킨케어", "바디케어", "메이크업", "뷰티디바이스"],
  리빙: ["홈프래그런스", "주방", "인테리어", "침구", "생활용품"],
  디지털: ["음향기기", "웨어러블", "PC주변기기", "카메라", "태블릿", "액세서리"],
  건강: ["마사지", "건강식품", "홈트레이닝"],
  취미: ["도서", "게임", "음악", "여행", "공예", "포토"],
} as const;
export type Category = keyof typeof SUBCATEGORIES;
export type Subcategory = (typeof SUBCATEGORIES)[Category][number];
export const CATEGORIES = Object.keys(SUBCATEGORIES) as Category[];
export const ANY_CATEGORY = "상관없음";
export type CategoryOption = Category | typeof ANY_CATEGORY;
export const CATEGORY_OPTIONS: CategoryOption[] = [ANY_CATEGORY, ...CATEGORIES];

export const CATEGORY_EMOJI: Record<Category, string> = {
  패션: "👗",
  뷰티: "💄",
  리빙: "🏠",
  디지털: "💻",
  건강: "💪",
  취미: "🎨",
};

export type Age = (typeof AGES)[number];
export type TargetAge = (typeof TARGET_AGES)[number];
export type AgeOption = (typeof AGE_OPTIONS)[number];
export type Relation = (typeof RELATIONS)[number];
export type Interest = (typeof INTERESTS)[number];
export type Occasion = (typeof OCCASIONS)[number];

/**
 * 예산 구간. 경계 규칙: min 초과 ~ max 이하 (상한 포함, 하한 제외).
 * 예) 정확히 50,000원은 "3~5만원", 50,001원부터 "5~10만원". 200,000원은 "10~20만원".
 */
export type Budget = {
  id: string;
  label: string;
  /** 이 금액은 포함하지 않는다 (0이면 0원 초과) */
  min: number;
  /** 이 금액까지 포함한다 */
  max: number;
};

export const BUDGETS: Budget[] = [
  { id: "under-3", label: "3만원 이하", min: 0, max: 30000 },
  { id: "3-5", label: "3~5만원", min: 30000, max: 50000 },
  { id: "5-10", label: "5~10만원", min: 50000, max: 100000 },
  { id: "10-20", label: "10~20만원", min: 100000, max: 200000 },
  { id: "over-20", label: "20만원 초과", min: 200000, max: Number.POSITIVE_INFINITY },
];

/** 조사 "(으)로": 받침이 있으면 "으로", 없거나 ㄹ 받침이면 "로" (예: 3~5만원으로, 3만원 이하로) */
export function withRo(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (code < 0 || code > 11171) return `${word}로`;
  const jong = code % 28;
  return `${word}${jong === 0 || jong === 8 ? "로" : "으로"}`;
}

/** 화면에 보여줄 예산 경계 규칙 */
export const BUDGET_RULE_TEXT = "경계 금액은 아래 구간에 포함돼요. 예: 정확히 5만원은 ‘3~5만원’, 20만원은 ‘10~20만원’";

export const INTEREST_EMOJI: Record<Interest, string> = {
  패션: "👗",
  게임: "🎮",
  운동: "🏃",
  음악: "🎧",
  IT: "💻",
  독서: "📚",
  여행: "✈️",
  요리: "🍳",
  뷰티: "💄",
};

/** 향이 있는 제품인지. unknown = 제품마다 달라 데이터만으로 판단할 수 없음 */
export type ScentInfo = "yes" | "no" | "unknown";
/** 받는 분의 사이즈(옷·신발·반지 호수·침대 등)를 골라야 하는지. unknown = 제품마다 다름 */
export type SizeInfo = "required" | "none" | "unknown";
/** 사진 종류: example = 선물 종류를 보여주는 예시 사진, product = 해당 상품의 실제 사진, none = 사진 없음 */
export type ImageType = "example" | "product" | "none";
/** 연결 링크 종류: seller = 실제 판매 페이지, price-compare = 정확한 가격 비교 페이지, search = 검색 결과 */
export type LinkType = "seller" | "price-compare" | "search";

/**
 * 선물 아이디어 (예: "캐시미어 니트"). 특정 브랜드·모델이 아니라 선물의 종류다.
 * 브랜드·모델이 특정된 상품은 products(Product)로 따로 관리한다.
 */
export type Gift = {
  /** 고유 ID (찜·비교 저장에 사용) */
  id: string;
  kind: "idea";
  name: string;
  emoji: string;
  category: Category;
  subcategory: Subcategory;
  /** 참고 예산 (실시간 가격이 아님) */
  priceMin: number;
  priceMax: number;
  interests: Interest[];
  relations: Relation[];
  occasions: Occasion[];
  /** 추천 연령. 없으면 모든 연령의 공통 후보 */
  ages?: Age[];
  /**
   * 선물 소개: 이 선물이 무엇인지 설명하는 중립 문장. 관계·목적(예: "집들이 선물")이나
   * 확인되지 않은 효과·인기를 넣지 않는다. 조건에 따른 문구는 contextNotes에 둔다.
   */
  reason: string;
  /**
   * 관계·목적별 맞춤 문구. 사용자가 고른 관계·목적이 이 선물의 태그와 실제로 일치할 때만 "추천한 이유"에 보여준다.
   * note의 relation/occasion은 반드시 이 선물의 relations/occasions에 있어야 한다 (테스트로 검사).
   */
  contextNotes: ContextNote[];
  /**
   * 이 선물을 고를 근거가 있는 단서 (GIFT_CLUES). 근거가 없는 단서는 연결하지 않는다.
   * 단서는 순서만 조정하고 후보를 거르지 않는다.
   */
  clues: GiftClue[];
  detail: string;
  popularity: number;
  /** 대표 사진. 없으면 이모지 카드로 표시 */
  image?: string;
  /** 대표 사진의 대체 텍스트. 없으면 "{이름} 예시 이미지" */
  imageAlt?: string;
  /** 대표 사진이 생성형 AI로 만든 예시 이미지인지 (카드에 ‘AI 생성 예시 이미지’로 표시). 실제 상품 사진이 아니다 */
  imageGenerated?: boolean;
  imageType: ImageType;
  scent: ScentInfo;
  size: SizeInfo;
  /** 선택 전 확인할 점 (기존 고르는 팁(detail)에서 정리한 확인 항목) */
  checkPoints: string[];
  /** 대표 검색어 (첫 번째 searchTerms) */
  searchKeyword: string;
  /**
   * 외부 검색어. "선크림·립케어 세트"처럼 서로 다른 상품을 묶은 이름은 상품별로 나눠 적는다.
   * 기호(·, 괄호)를 넣지 않는다.
   */
  searchTerms: string[];
  /** 이 종류를 검색할 곳 (카테고리에 맞춰 정하고, 확인한 검색처만 쓴다) */
  searchSite: SearchSiteId;
  /** 이름·문구 각인이나 주문 제작이 가능한 선물 (카테고리가 아니라 태그로만 표시) */
  custom?: boolean;
  /** 비슷한 상품을 찾아볼 만한 곳 (참고용 안내, 링크 아님) */
  findAt?: string;
  products: Product[];
};

/** 관계·목적별 맞춤 문구 (선물 소개와 분리) */
export type ContextNote = { relation?: Relation; occasion?: Occasion; text: string };

export type PriceRange = {
  min: number;
  max: number;
};

/** 브랜드·모델이 특정된 상품 */
export type Product = {
  /** 고유 ID: `${giftId}--${브랜드-모델}` */
  id: string;
  kind: "product";
  /** 이 상품이 속한 선물 아이디어 id */
  giftId: string;
  brand: string;
  model: string;
  /** 색상 (색상만 다른 같은 모델은 한 종류로 센다) */
  color?: string;
  /** 대표 가격. 확인한 상품이면 확인 당시 가격, 아니면 참고용 예시 값 */
  price: number;
  /** 검색어: 브랜드 + 모델명 + (색상·용량 등 옵션) */
  searchKeyword: string;
  /** 검색할 곳 (선물 종류의 검색처를 따른다) */
  searchSite: SearchSiteId;
  /**
   * 이 모델의 향 여부. 제조사·판매처 표기로 확인했을 때만 넣고 scentSource에 근거를 적는다.
   * 선물 종류(Gift.scent)는 바꾸지 않는다: 무향 상품 하나가 확인돼도 종류 전체를 무향으로 보지 않는다.
   */
  scent?: ScentInfo;
  /** 향 여부 근거 (scent가 있으면 필수) */
  scentSource?: string;
  /** 가격대. 확인한 상품은 확인 가격 그대로, 예시 상품은 참고용 범위 */
  priceRange: PriceRange;
  /** 가격비교 사이트의 상품 페이지 주소. 없으면 searchKeyword로 검색 결과를 연다 */
  priceCompareUrl?: string;
  /** 추천 연령대 (여러 개 가능). 없으면 선물 종류(Gift)의 연령대를 따른다 */
  ages?: TargetAge[];
  /** 이 상품을 추천하는 이유 */
  recommendReason?: string;
  /** 참고 출처 (예: "카카오 선물하기 상품 페이지") */
  source?: string;
  /** GiftFinder가 출처 페이지에서 가격을 직접 확인한 날짜 (YYYY-MM-DD). 있으면 확인된 상품, 없으면 예시 상품 */
  checkedAt?: string;
  /**
   * 출처 페이지에 표시된 가격 갱신일 (YYYY-MM-DD, 예: 다나와 ‘가격갱신일’). checkedAt과 다른 값이다:
   * checkedAt은 우리가 본 날, 이 값은 출처 사이트가 가격을 갱신했다고 표시한 날. 출처에 표시가 없으면 비워 둔다.
   */
  sourcePriceUpdatedAt?: string;
  /** 직접 확인한 카카오 선물하기 상품 링크 (https://gift.kakao.com/...) */
  kakaoGiftUrl?: string;
  /** 직접 확인한 브랜드 공식 온라인몰 상품 링크 (https). 카카오 링크와 구분해서 둔다 */
  officialUrl?: string;
  /**
   * 이 모델·색상의 실제 상품 사진 (public/images/products/ 아래 파일만).
   * 게시 근거(직접 촬영·게시 허락·자유 라이선스)를 확인한 사진만 넣는다. 선물 종류의 예시 사진(Gift.image)을 쓰지 않는다.
   */
  image?: string;
  /** 사진 출처와 사용 근거 (예: "Wikimedia Commons · 작성자 · CC BY-SA 4.0"). image가 있으면 필수 */
  imageCredit?: string;
  /** 사진 원본·사용 근거 페이지 주소 (https). image가 있으면 필수 */
  imageSourceUrl?: string;
  imageType: ImageType;
  linkType: LinkType;
};

// 대표 가격만 적어두면 가격대·검색 키워드·ID 등은 자동으로 만들어진다
export type ProductSeed = Omit<
  Product,
  "searchKeyword" | "priceRange" | "id" | "kind" | "giftId" | "imageType" | "linkType" | "searchSite"
> &
  Partial<Pick<Product, "searchKeyword" | "priceRange">>;

/** 카카오 선물하기에서 직접 확인한 상품 (kakao-products.ts에 입력) */
export type KakaoProductSeed = ProductSeed & {
  /** 연결할 선물 종류의 id (gifts.ts의 BASE_GIFTS 참고, 예: "tumbler") */
  giftId: string;
  kakaoGiftUrl: string;
  checkedAt: string;
};

/** 브랜드 공식 온라인몰에서 직접 확인한 상품 (official-products.ts에 입력) */
export type OfficialProductSeed = ProductSeed & {
  /** 연결할 선물 종류의 id */
  giftId: string;
  /** 모델명과 판매가를 직접 읽은 공식몰 상품 페이지 */
  officialUrl: string;
  /** 공식몰에서 확인한 날짜 (YYYY-MM-DD) */
  checkedAt: string;
  /** 출처 설명 (예: "로지텍 공식 온라인 스토어") */
  source: string;
};

/** 가격 비교 사이트(다나와 등) 상품 페이지에서 판매가를 직접 읽어 확인한 상품 (price-compare-products.ts에 입력) */
export type PriceCompareProductSeed = ProductSeed & {
  giftId: string;
  /** 같은 모델·색상의 가격 비교 페이지 */
  priceCompareUrl: string;
  /** 페이지를 읽은 날짜 (YYYY-MM-DD) */
  checkedAt: string;
  /** 출처 설명 (판매처와 사이트의 가격갱신일 포함) */
  source: string;
};

export const RELATION_EMOJI: Record<Relation, string> = {
  친구: "🤝",
  연인: "💕",
  부모님: "🌷",
  형제자매: "👫",
  직장동료: "💼",
  선생님: "🍎",
};

export const OCCASION_EMOJI: Record<Occasion, string> = {
  생일: "🎂",
  기념일: "💝",
  감사: "💌",
  졸업: "🎓",
  집들이: "🏠",
  크리스마스: "🎄",
};

type GiftSeed = Omit<
  Gift,
  | "kind"
  | "image"
  | "imageAlt"
  | "imageGenerated"
  | "imageType"
  | "scent"
  | "size"
  | "checkPoints"
  | "products"
  | "popularity"
  | "searchKeyword"
  | "searchTerms"
  | "searchSite"
  | "contextNotes"
  | "clues"
> & {
  popularity?: number;
  /** 이름에 여러 상품이 묶였거나 기호가 있으면 반드시 적는다 */
  searchTerms?: string[];
  searchSite?: SearchSiteId;
  contextNotes?: ContextNote[];
};

const FIND_FASHION = "무신사·29CM";
const FIND_BEAUTY = "올리브영";
const FIND_LIVING = "오늘의집";
const FIND_CUSTOM = "아이디어스";

/** 새로 추가한 선물 종류의 기본 인기도. 기존 인기 선물 순위에 끼어들지 않도록 낮게 둔다 */
const NEW_GIFT_POPULARITY = 60;

const BASE_GIFTS: GiftSeed[] = [
  // ───────── 기존 선물 종류 (사진 있음) ─────────
  {
    id: "earbuds",
    name: "무선 이어폰",
    emoji: "🎧",
    category: "디지털",
    subcategory: "음향기기",
    priceMin: 80000,
    priceMax: 250000,
    interests: ["음악", "IT"],
    relations: ["연인", "친구", "형제자매"],
    occasions: ["생일", "기념일", "졸업", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "휴대폰과 무선으로 연결해 매일 들고 다니며 쓰는 이어폰이에요.",
    detail: "노이즈 캔슬링 여부와 착용감을 확인해 보세요. 기존 휴대폰과 같은 브랜드면 연결이 더 편해요.",
    popularity: 98,
  },
  {
    id: "perfume",
    name: "향수",
    emoji: "🌸",
    category: "뷰티",
    subcategory: "향수",
    priceMin: 50000,
    priceMax: 200000,
    interests: ["뷰티"],
    relations: ["연인", "친구"],
    occasions: ["생일", "기념일", "크리스마스"],
    ages: ["20대", "30대", "40대"],
    reason: "향 계열과 용량을 골라 선물하는 향수예요.",
    detail: "취향을 모르면 호불호가 적은 시트러스나 머스크 계열, 또는 미니 향수 세트를 추천해요.",
    popularity: 95,
    findAt: FIND_BEAUTY,
  },
  {
    id: "tumbler",
    name: "텀블러",
    emoji: "🥤",
    category: "리빙",
    subcategory: "생활용품",
    priceMin: 20000,
    priceMax: 50000,
    interests: [],
    relations: ["직장동료", "친구", "선생님", "형제자매"],
    occasions: ["감사", "생일", "졸업"],
    ages: ["10대", "20대", "30대", "40대", "50대"],
    reason: "음료를 보온·보냉해 담아 두는 컵이에요.",
    detail: "보온·보냉 성능과 세척 편의성을 확인하세요. 이니셜 각인을 넣으면 더 특별해져요.",
    contextNotes: [{ relation: "직장동료", text: "매일 쓰는 실용품이라 직장동료에게 가볍게 건네기 좋아요." }],
    popularity: 88,
    findAt: FIND_LIVING,
  },
  {
    id: "sneakers",
    name: "운동화",
    emoji: "👟",
    category: "패션",
    subcategory: "신발",
    priceMin: 80000,
    priceMax: 200000,
    interests: ["운동", "패션"],
    relations: ["연인", "부모님", "형제자매"],
    occasions: ["생일", "기념일", "졸업"],
    ages: ["10대", "20대", "30대", "40대", "50대", "60대 이상"],
    reason: "활동적인 분께 편하고 스타일리시한 발걸음을 선물할 수 있어요.",
    detail: "사이즈를 미리 확인하는 게 중요해요. 교환이 쉬운 매장에서 구매하면 안심이에요.",
    popularity: 84,
    findAt: FIND_FASHION,
  },
  {
    id: "book",
    name: "책",
    emoji: "📖",
    category: "취미",
    subcategory: "도서",
    priceMin: 15000,
    priceMax: 30000,
    interests: ["독서"],
    relations: ["선생님", "친구", "직장동료", "부모님"],
    occasions: ["감사", "졸업", "생일"],
    ages: ["10대", "20대", "30대", "40대", "50대", "60대 이상"],
    reason: "받는 분의 관심 분야에 맞춰 고르는 도서예요. 첫 장에 짧은 메시지를 적어 줄 수 있어요.",
    detail: "관심 분야의 베스트셀러나 에세이가 무난해요. 첫 장에 메시지를 적어 주세요.",
    popularity: 76,
  },
  {
    id: "speaker",
    name: "블루투스 스피커",
    emoji: "🔊",
    category: "디지털",
    subcategory: "음향기기",
    priceMin: 40000,
    priceMax: 150000,
    interests: ["음악", "IT", "여행"],
    relations: ["친구", "형제자매", "연인"],
    occasions: ["생일", "집들이", "크리스마스"],
    ages: ["10대", "20대", "30대", "40대"],
    reason: "집에서도, 캠핑에서도 좋아하는 음악을 함께 즐길 수 있어요.",
    detail: "방수 기능이 있으면 야외에서도 쓰기 좋아요. 디자인이 예쁜 제품은 인테리어 효과도 있어요.",
    popularity: 82,
  },
  {
    id: "diffuser",
    name: "디퓨저",
    emoji: "🕯️",
    category: "리빙",
    subcategory: "홈프래그런스",
    priceMin: 20000,
    priceMax: 60000,
    interests: [],
    relations: ["직장동료", "친구", "부모님", "선생님"],
    occasions: ["집들이", "감사", "크리스마스"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "공간에 두고 은은한 향을 즐기는 실내용 방향 제품이에요.",
    detail: "은은한 우디·코튼 계열이 호불호가 적어요. 고급스러운 병 디자인을 고르면 좋아요.",
    contextNotes: [{ occasion: "집들이", text: "새 공간에 두고 쓰는 물건이라 집들이 선물로 어울려요." }],
    popularity: 90,
    findAt: FIND_LIVING,
  },
  {
    id: "keyboard",
    name: "기계식 키보드",
    emoji: "⌨️",
    category: "디지털",
    subcategory: "PC주변기기",
    priceMin: 60000,
    priceMax: 200000,
    interests: ["IT"],
    relations: ["친구", "연인", "형제자매", "직장동료"],
    occasions: ["생일", "졸업", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "컴퓨터를 오래 쓰는 분께 손맛 좋은 타건감으로 작업 효율을 높여줘요.",
    detail: "소음이 걱정되면 저소음 적축·갈축을 추천해요. 무선 모델이면 책상이 깔끔해져요.",
    popularity: 79,
  },
  {
    id: "coffee",
    name: "핸드드립 커피 세트",
    emoji: "☕",
    category: "리빙",
    subcategory: "주방",
    priceMin: 30000,
    priceMax: 80000,
    interests: ["요리"],
    relations: ["부모님", "직장동료", "선생님", "친구"],
    occasions: ["집들이", "감사", "생일"],
    ages: ["20대", "30대", "40대", "50대", "60대 이상"],
    reason: "드리퍼·서버 등으로 커피를 직접 내려 마시는 도구 세트예요.",
    detail: "드리퍼, 서버, 원두가 함께 든 세트면 바로 시작할 수 있어요.",
    popularity: 86,
    findAt: FIND_LIVING,
  },
  {
    id: "game-card",
    name: "게임 기프트 카드",
    emoji: "🕹️",
    category: "취미",
    subcategory: "게임",
    priceMin: 10000,
    priceMax: 100000,
    interests: ["게임"],
    relations: ["친구", "형제자매"],
    occasions: ["생일", "졸업", "크리스마스"],
    ages: ["10대", "20대"],
    reason: "받는 분이 쓰는 게임 플랫폼에서 원하는 게임이나 콘텐츠를 고를 수 있는 충전 카드예요.",
    detail: "상대가 주로 쓰는 게임 플랫폼(스팀, 닌텐도, 플레이스테이션 등)을 먼저 확인하세요.",
    popularity: 72,
  },
  {
    id: "massager",
    name: "목·어깨 안마기",
    emoji: "💆",
    category: "건강",
    subcategory: "마사지",
    priceMin: 60000,
    priceMax: 250000,
    interests: [],
    relations: ["부모님", "선생님"],
    occasions: ["감사", "생일", "기념일"],
    ages: ["40대", "50대", "60대 이상"],
    reason: "목과 어깨에 두르고 쓰는 전동 안마기예요.",
    detail: "무선 충전식이 사용하기 편해요. 온열 기능이 있으면 만족도가 더 높아요.",
    searchTerms: ["목 어깨 안마기"],
    popularity: 91,
  },
  {
    id: "wallet",
    name: "가죽 카드지갑",
    emoji: "👛",
    category: "패션",
    subcategory: "패션소품",
    priceMin: 40000,
    priceMax: 150000,
    interests: ["패션"],
    relations: ["연인", "부모님", "직장동료", "형제자매"],
    occasions: ["생일", "졸업", "기념일"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "매일 쓰는 소품이라 오래도록 곁에 남는 선물이에요.",
    detail: "이니셜 각인 서비스를 활용해 보세요.",
    contextNotes: [{ occasion: "졸업", text: "카드·신분증을 자주 꺼내 쓰게 되는 새 출발 시기에 쓰기 좋아요." }],
    popularity: 80,
    findAt: FIND_FASHION,
  },
  {
    id: "cosmetics",
    name: "핸드크림 세트",
    emoji: "🧴",
    category: "뷰티",
    subcategory: "바디케어",
    priceMin: 15000,
    priceMax: 40000,
    interests: ["뷰티"],
    relations: ["직장동료", "선생님", "친구", "부모님"],
    occasions: ["감사", "크리스마스", "생일"],
    ages: ["20대", "30대", "40대", "50대", "60대 이상"],
    reason: "손에 바르는 핸드크림을 선물용으로 구성한 세트예요.",
    detail: "향이 강하지 않은 제품이 무난해요. 예쁜 포장 세트를 고르면 선물 느낌이 살아나요.",
    searchTerms: ["핸드크림 선물세트"],
    popularity: 87,
    findAt: FIND_BEAUTY,
  },
  {
    id: "travel-pouch",
    name: "여행용 파우치 세트",
    emoji: "🧳",
    category: "취미",
    subcategory: "여행",
    priceMin: 20000,
    priceMax: 50000,
    interests: ["여행"],
    relations: ["친구", "연인", "형제자매"],
    occasions: ["생일", "졸업"],
    ages: ["20대", "30대"],
    reason: "여행을 좋아하는 분의 짐 정리를 한결 가볍게 만들어줘요.",
    detail: "방수 소재와 크기별 구성을 확인하세요. 여행 계획이 있는 분께 특히 좋아요.",
    popularity: 70,
  },
  {
    id: "cookware",
    name: "프리미엄 프라이팬",
    emoji: "🍳",
    category: "리빙",
    subcategory: "주방",
    priceMin: 50000,
    priceMax: 150000,
    interests: ["요리"],
    relations: ["부모님", "형제자매", "친구"],
    occasions: ["집들이", "생일", "감사"],
    ages: ["30대", "40대", "50대", "60대 이상"],
    reason: "요리를 즐기는 분께 매일 쓰는 도구를 한 단계 업그레이드해 드려요.",
    detail: "인덕션 사용 가능 여부를 꼭 확인하세요. 코팅이 튼튼한 제품이 오래 가요.",
    popularity: 74,
    findAt: FIND_LIVING,
  },
  {
    id: "smartwatch",
    name: "스마트워치",
    emoji: "⌚",
    category: "디지털",
    subcategory: "웨어러블",
    priceMin: 200000,
    priceMax: 500000,
    interests: ["IT", "운동"],
    relations: ["연인", "부모님"],
    occasions: ["기념일", "생일", "졸업"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "운동 기록과 알림 확인 기능이 있는 손목 착용 기기예요.",
    detail: "사용 중인 휴대폰과 호환되는지 꼭 확인하세요. 운동 기록 기능을 살펴보면 좋아요.",
    popularity: 89,
  },

  // ───────── 새로 추가한 선물 종류 (예시 · 참고 예산) ─────────
  // 패션 · 의류
  {
    id: "knit",
    name: "캐시미어 니트",
    emoji: "🧶",
    category: "패션",
    subcategory: "의류",
    priceMin: 150000,
    priceMax: 400000,
    interests: ["패션"],
    relations: ["연인", "부모님", "형제자매"],
    occasions: ["생일", "기념일", "크리스마스"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "부드러운 촉감과 보온성 덕분에 쌀쌀한 계절에 오래 손이 가는 옷이에요.",
    detail: "평소 입는 사이즈와 핏(정핏·오버핏)을 확인하세요. 베이지·그레이 같은 기본 색이 무난해요.",
    findAt: FIND_FASHION,
  },
  {
    id: "coat",
    name: "울 코트",
    emoji: "🧥",
    category: "패션",
    subcategory: "의류",
    priceMin: 300000,
    priceMax: 800000,
    interests: ["패션"],
    relations: ["연인", "부모님"],
    occasions: ["기념일", "크리스마스", "생일"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "겨울에 입는 울 소재 코트예요.",
    detail: "어깨 너비와 기장이 중요해요. 교환·환불이 쉬운 곳에서 고르면 부담이 줄어요.",
    findAt: FIND_FASHION,
  },
  {
    id: "sweatshirt",
    name: "맨투맨·후드티",
    emoji: "👕",
    category: "패션",
    subcategory: "의류",
    priceMin: 50000,
    priceMax: 150000,
    interests: ["패션"],
    relations: ["친구", "형제자매", "연인"],
    occasions: ["생일", "졸업", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "편하게 자주 입는 맨투맨·후드티예요.",
    detail: "넉넉한 핏을 좋아하는지 확인하세요. 기모 여부에 따라 입는 계절이 달라져요.",
    searchTerms: ["맨투맨", "후드티"],
    findAt: FIND_FASHION,
  },
  {
    id: "pajama",
    name: "커플 잠옷 세트",
    emoji: "🌙",
    category: "패션",
    subcategory: "의류",
    priceMin: 50000,
    priceMax: 150000,
    interests: ["패션"],
    relations: ["연인"],
    occasions: ["기념일", "크리스마스"],
    ages: ["20대", "30대"],
    reason: "두 사람이 같은 디자인으로 입는 커플 잠옷 세트예요.",
    detail: "면·모달 소재가 편해요. 세탁 후 줄어드는지 후기를 확인해 보세요.",
    contextNotes: [{ relation: "연인", text: "두 사람이 함께 입는 커플 아이템이에요." }],
    findAt: FIND_FASHION,
  },
  // 패션 · 신발
  {
    id: "loafers",
    name: "가죽 로퍼·첼시 부츠",
    emoji: "👞",
    category: "패션",
    subcategory: "신발",
    priceMin: 150000,
    priceMax: 350000,
    interests: ["패션"],
    relations: ["연인", "부모님", "형제자매"],
    occasions: ["생일", "기념일", "졸업"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "출근룩부터 데이트룩까지 단정하게 어울리는 신발이에요.",
    detail: "발볼과 사이즈를 꼭 확인하세요. 가죽은 처음에 딱 맞게 신으면 점점 편해져요.",
    searchTerms: ["가죽 로퍼", "첼시 부츠"],
    findAt: FIND_FASHION,
  },
  {
    id: "slippers",
    name: "털 슬리퍼",
    emoji: "🥿",
    category: "패션",
    subcategory: "신발",
    priceMin: 20000,
    priceMax: 60000,
    interests: ["패션"],
    relations: ["친구", "직장동료", "형제자매", "연인"],
    occasions: ["크리스마스", "집들이", "생일"],
    reason: "겨울철 집과 사무실에서 매일 신는, 부담 없는 따뜻한 선물이에요.",
    detail: "실내용인지 실외용인지 밑창을 확인하세요.",
    findAt: FIND_FASHION,
  },
  // 패션 · 가방
  {
    id: "shoulder-bag",
    name: "가죽 숄더백·토트백",
    emoji: "👜",
    category: "패션",
    subcategory: "가방",
    priceMin: 200000,
    priceMax: 600000,
    interests: ["패션"],
    relations: ["연인", "부모님"],
    occasions: ["기념일", "생일", "졸업"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "매일 들고 다니는 가죽 숄더백·토트백이에요.",
    detail: "노트북·서류가 들어가는지, 어깨끈 길이를 조절할 수 있는지 확인해 보세요.",
    searchTerms: ["가죽 숄더백", "가죽 토트백"],
    findAt: FIND_FASHION,
  },
  {
    id: "crossbody",
    name: "미니 크로스백",
    emoji: "👝",
    category: "패션",
    subcategory: "가방",
    priceMin: 50000,
    priceMax: 200000,
    interests: ["패션"],
    relations: ["연인", "친구", "형제자매"],
    occasions: ["생일", "크리스마스"],
    ages: ["10대", "20대", "30대", "40대"],
    reason: "휴대폰과 지갑만 챙겨 가볍게 나갈 때 쓰기 좋은 가방이에요.",
    detail: "휴대폰이 들어가는 크기인지 확인하세요. 무채색이 옷과 잘 어울려요.",
    findAt: FIND_FASHION,
  },
  {
    id: "backpack",
    name: "데일리 백팩",
    emoji: "🎒",
    category: "패션",
    subcategory: "가방",
    priceMin: 80000,
    priceMax: 250000,
    interests: ["패션"],
    relations: ["친구", "형제자매", "연인"],
    occasions: ["졸업", "생일"],
    ages: ["10대", "20대", "30대"],
    reason: "등하교·출퇴근에 매일 메는 가방이에요.",
    detail: "노트북 수납 칸과 무게를 확인하세요.",
    contextNotes: [{ occasion: "졸업", text: "새 학기나 새 직장을 시작할 때 바로 쓸 수 있어요." }],
    findAt: FIND_FASHION,
  },
  {
    id: "eco-bag",
    name: "캔버스 에코백",
    emoji: "🛍️",
    category: "패션",
    subcategory: "가방",
    priceMin: 20000,
    priceMax: 50000,
    interests: ["패션"],
    relations: ["친구", "직장동료", "형제자매"],
    occasions: ["생일", "감사", "졸업"],
    ages: ["10대", "20대", "30대"],
    reason: "가볍고 수납이 넉넉해 부담 없이 주고받기 좋아요.",
    detail: "안쪽 주머니와 지퍼 여부를 확인하세요.",
    findAt: FIND_FASHION,
  },
  // 패션 · 패션소품
  {
    id: "jewelry",
    name: "실버 주얼리 (목걸이·반지)",
    emoji: "💍",
    category: "패션",
    subcategory: "패션소품",
    priceMin: 100000,
    priceMax: 400000,
    interests: ["패션"],
    relations: ["연인"],
    occasions: ["기념일", "생일", "크리스마스"],
    ages: ["20대", "30대"],
    reason: "늘 몸에 지니는 실버 목걸이·반지 같은 액세서리예요.",
    detail: "반지는 호수를, 목걸이는 길이를 확인하세요. 금속 알레르기가 있으면 소재를 꼭 살펴보세요.",
    contextNotes: [{ occasion: "기념일", text: "늘 지니는 물건이라 기념일을 떠올리게 하는 선물로 고르기 좋아요." }],
    searchTerms: ["실버 목걸이", "실버 반지"],
    findAt: FIND_FASHION,
  },
  {
    id: "muffler",
    name: "캐시미어 머플러",
    emoji: "🧣",
    category: "패션",
    subcategory: "패션소품",
    priceMin: 50000,
    priceMax: 200000,
    interests: ["패션"],
    relations: ["연인", "부모님", "선생님", "형제자매"],
    occasions: ["크리스마스", "생일", "감사"],
    ages: ["20대", "30대", "40대", "50대", "60대 이상"],
    reason: "사이즈 걱정 없이 고를 수 있는 따뜻한 겨울 선물이에요.",
    detail: "울·캐시미어 혼방 비율을 확인하세요. 무채색이나 체크 패턴이 무난해요.",
    findAt: FIND_FASHION,
  },
  {
    id: "cap",
    name: "볼캡·비니",
    emoji: "🧢",
    category: "패션",
    subcategory: "패션소품",
    priceMin: 30000,
    priceMax: 60000,
    interests: ["패션"],
    relations: ["친구", "형제자매"],
    occasions: ["생일", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "평소 스타일에 쉽게 더할 수 있는 부담 없는 패션 아이템이에요.",
    detail: "사이즈 조절 가능 여부를 확인하세요.",
    searchTerms: ["볼캡", "비니"],
    findAt: FIND_FASHION,
  },
  {
    id: "watch",
    name: "패션 시계",
    emoji: "🕰️",
    category: "패션",
    subcategory: "패션소품",
    priceMin: 150000,
    priceMax: 500000,
    interests: ["패션"],
    relations: ["연인", "부모님", "형제자매"],
    occasions: ["졸업", "기념일", "생일"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "매일 손목에 차는 시계로, 디자인과 줄 소재를 고를 수 있어요.",
    detail: "손목 둘레와 줄 소재(가죽·메탈)를 확인하세요. 각인 서비스가 있으면 더 특별해요.",
    contextNotes: [{ occasion: "졸업", text: "졸업·취업처럼 새 출발을 축하하는 의미를 담기 좋아요." }],
    findAt: FIND_FASHION,
  },
  // 뷰티
  {
    id: "perfume-discovery",
    name: "향수 디스커버리 세트",
    emoji: "🧪",
    category: "뷰티",
    subcategory: "향수",
    priceMin: 30000,
    priceMax: 60000,
    interests: ["뷰티"],
    relations: ["친구", "연인", "형제자매"],
    occasions: ["생일", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "여러 향을 조금씩 써 볼 수 있어 취향을 몰라도 고르기 쉬워요.",
    detail: "본품 교환권이 들어 있는 세트도 있어요.",
    findAt: FIND_BEAUTY,
  },
  {
    id: "niche-perfume",
    name: "니치 향수 (100ml)",
    emoji: "💐",
    category: "뷰티",
    subcategory: "향수",
    priceMin: 200000,
    priceMax: 400000,
    interests: ["뷰티"],
    relations: ["연인"],
    occasions: ["기념일", "생일"],
    ages: ["20대", "30대", "40대"],
    reason: "100ml 큰 용량의 니치 브랜드 향수예요.",
    detail: "평소 쓰는 향을 알고 있을 때 고르면 실패가 적어요.",
    searchTerms: ["니치 향수 100ml"],
    findAt: FIND_BEAUTY,
  },
  {
    id: "skincare-set",
    name: "기초 스킨케어 세트",
    emoji: "🫧",
    category: "뷰티",
    subcategory: "스킨케어",
    priceMin: 40000,
    priceMax: 150000,
    interests: ["뷰티"],
    relations: ["연인", "부모님", "친구", "형제자매"],
    occasions: ["생일", "감사", "크리스마스"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "매일 쓰는 스킨·로션을 한 단계 좋은 제품으로 선물할 수 있어요.",
    detail: "피부 타입(건성·지성·민감성)을 확인하고, 향이 적은 제품을 고르면 무난해요.",
    findAt: FIND_BEAUTY,
  },
  {
    id: "premium-cream",
    name: "프리미엄 안티에이징 크림",
    emoji: "✨",
    category: "뷰티",
    subcategory: "스킨케어",
    priceMin: 150000,
    priceMax: 400000,
    interests: ["뷰티"],
    relations: ["부모님", "연인"],
    occasions: ["생일", "감사", "기념일"],
    ages: ["30대", "40대", "50대", "60대 이상"],
    reason: "가격대가 높은 고급 라인의 스킨케어 크림이에요.",
    detail: "같은 라인의 샘플이나 미니어처가 함께 든 세트를 고르면 좋아요.",
    findAt: FIND_BEAUTY,
  },
  {
    id: "lip-sun",
    name: "선크림·립케어 세트",
    emoji: "☀️",
    category: "뷰티",
    subcategory: "스킨케어",
    priceMin: 10000,
    priceMax: 30000,
    interests: ["뷰티"],
    relations: ["친구", "직장동료", "형제자매"],
    occasions: ["생일", "감사"],
    ages: ["10대", "20대", "30대"],
    reason: "매일 바르는 필수품이라 가볍게 주고받기 좋아요.",
    detail: "백탁이 적은 제품, 무향 립밤이 무난해요.",
    searchTerms: ["선크림", "립밤"],
    findAt: FIND_BEAUTY,
  },
  {
    id: "body-set",
    name: "바디워시·로션 세트",
    emoji: "🛁",
    category: "뷰티",
    subcategory: "바디케어",
    priceMin: 30000,
    priceMax: 80000,
    interests: ["뷰티"],
    relations: ["친구", "연인", "직장동료"],
    occasions: ["생일", "크리스마스", "집들이"],
    ages: ["20대", "30대", "40대"],
    reason: "향이 좋은 바디 제품은 매일의 샤워 시간을 기분 좋게 만들어줘요.",
    detail: "같은 향으로 맞춘 세트가 선물용으로 좋아요.",
    searchTerms: ["바디워시 로션 세트"],
    findAt: FIND_BEAUTY,
  },
  {
    id: "lip-makeup",
    name: "립 메이크업 세트",
    emoji: "💋",
    category: "뷰티",
    subcategory: "메이크업",
    priceMin: 20000,
    priceMax: 60000,
    interests: ["뷰티"],
    relations: ["친구", "연인", "형제자매"],
    occasions: ["생일", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "여러 색을 바꿔 쓸 수 있어 메이크업을 즐기는 분께 좋아요.",
    detail: "평소 쓰는 톤(웜·쿨)을 알면 색을 고르기 쉬워요.",
    findAt: FIND_BEAUTY,
  },
  {
    id: "hair-dryer",
    name: "고속 헤어드라이어",
    emoji: "💨",
    category: "뷰티",
    subcategory: "뷰티디바이스",
    priceMin: 200000,
    priceMax: 600000,
    interests: ["뷰티"],
    relations: ["연인", "부모님", "형제자매"],
    occasions: ["생일", "기념일", "크리스마스"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "고속 모터를 쓴 헤어드라이어예요.",
    detail: "무게와 소음, 함께 들어 있는 노즐 구성을 확인하세요.",
    searchSite: "danawa",
    findAt: FIND_BEAUTY,
  },
  // 리빙
  {
    id: "candle",
    name: "향초·캔들 워머 세트",
    emoji: "🪔",
    category: "리빙",
    subcategory: "홈프래그런스",
    priceMin: 30000,
    priceMax: 100000,
    interests: [],
    relations: ["친구", "직장동료", "연인"],
    occasions: ["집들이", "크리스마스", "감사"],
    ages: ["20대", "30대", "40대"],
    reason: "불을 붙이지 않는 캔들 워머와 함께면 안전하게 향을 즐길 수 있어요.",
    detail: "은은한 향과 무드 조명 기능이 있는 워머를 고르면 인테리어 효과도 있어요.",
    searchTerms: ["향초", "캔들 워머"],
    findAt: FIND_LIVING,
  },
  {
    id: "tableware",
    name: "식기·커트러리 세트",
    emoji: "🍽️",
    category: "리빙",
    subcategory: "주방",
    priceMin: 50000,
    priceMax: 200000,
    interests: ["요리"],
    relations: ["부모님", "친구", "형제자매"],
    occasions: ["집들이", "기념일", "감사"],
    ages: ["30대", "40대", "50대", "60대 이상"],
    reason: "매일 식탁에서 쓰는 그릇·수저 세트예요.",
    detail: "식기세척기·전자레인지 사용 가능 여부를 확인하세요.",
    contextNotes: [{ occasion: "집들이", text: "새 집 살림을 채우는 물건이라 집들이 선물로 어울려요." }],
    searchTerms: ["식기 세트", "커트러리 세트"],
    findAt: FIND_LIVING,
  },
  {
    id: "kitchen-appliance",
    name: "디자인 소형 가전 (전기포트·토스터)",
    emoji: "🫖",
    category: "리빙",
    subcategory: "주방",
    priceMin: 100000,
    priceMax: 300000,
    interests: ["요리"],
    relations: ["연인", "친구", "형제자매", "부모님"],
    occasions: ["집들이", "생일"],
    ages: ["20대", "30대", "40대"],
    reason: "디자인을 살린 전기포트·토스터 같은 주방 소형 가전이에요.",
    detail: "전압(220V)과 정격 용량을 확인하고, 주방 색감에 맞는 색을 고르세요.",
    contextNotes: [{ occasion: "집들이", text: "새 주방에 두고 바로 쓸 수 있는 가전이에요." }],
    searchTerms: ["디자인 전기포트", "디자인 토스터"],
    searchSite: "danawa",
    findAt: FIND_LIVING,
  },
  {
    id: "mood-light",
    name: "무드등·스탠드 조명",
    emoji: "💡",
    category: "리빙",
    subcategory: "인테리어",
    priceMin: 30000,
    priceMax: 150000,
    interests: [],
    relations: ["친구", "연인", "형제자매"],
    occasions: ["집들이", "생일", "크리스마스"],
    ages: ["10대", "20대", "30대", "40대"],
    reason: "밝기나 색온도를 바꿔 방 분위기를 연출하는 조명이에요.",
    detail: "밝기·색온도 조절과 충전식 여부를 확인하세요.",
    contextNotes: [{ occasion: "집들이", text: "새 집 인테리어에 더하기 좋은 소품이에요." }],
    searchTerms: ["무드등", "스탠드 조명"],
    findAt: FIND_LIVING,
  },
  {
    id: "side-table",
    name: "디자인 사이드 테이블",
    emoji: "🪑",
    category: "리빙",
    subcategory: "인테리어",
    priceMin: 150000,
    priceMax: 400000,
    interests: [],
    relations: ["부모님", "형제자매", "친구"],
    occasions: ["집들이"],
    ages: ["30대", "40대", "50대"],
    reason: "거실이나 침대 옆에 두고 쓰는 작은 가구예요.",
    detail: "놓을 공간의 크기와 집 인테리어 톤을 먼저 물어보세요.",
    contextNotes: [{ occasion: "집들이", text: "새 집에 놓을 가구라 집들이 선물로 어울려요." }],
    findAt: FIND_LIVING,
  },
  {
    id: "bedding",
    name: "호텔식 침구 세트",
    emoji: "🛏️",
    category: "리빙",
    subcategory: "침구",
    priceMin: 150000,
    priceMax: 400000,
    interests: [],
    relations: ["부모님", "형제자매", "연인"],
    occasions: ["집들이", "감사", "기념일"],
    ages: ["30대", "40대", "50대", "60대 이상"],
    reason: "매일 쓰는 침구를 호텔 침구 스타일로 바꿀 수 있는 세트예요.",
    detail: "침대 사이즈(SS·Q·K)를 꼭 확인하세요. 사계절용 면 소재가 무난해요.",
    findAt: FIND_LIVING,
  },
  {
    id: "blanket",
    name: "극세사 블랭킷",
    emoji: "☁️",
    category: "리빙",
    subcategory: "침구",
    priceMin: 30000,
    priceMax: 70000,
    interests: [],
    relations: ["친구", "직장동료", "부모님", "형제자매"],
    occasions: ["크리스마스", "집들이", "감사"],
    reason: "소파나 사무실 의자에서 두루 쓰는 따뜻한 선물이에요.",
    detail: "세탁기 사용 가능 여부와 크기를 확인하세요.",
    findAt: FIND_LIVING,
  },
  // 디지털
  {
    id: "instant-camera",
    name: "인스턴트 카메라",
    emoji: "📸",
    category: "디지털",
    subcategory: "카메라",
    priceMin: 100000,
    priceMax: 250000,
    interests: ["여행"],
    relations: ["친구", "연인", "형제자매"],
    occasions: ["생일", "졸업", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "찍자마자 사진이 나와서 여행과 모임을 더 즐겁게 만들어줘요.",
    detail: "필름 가격도 함께 확인하고, 필름 한두 팩을 같이 선물하면 좋아요.",
  },
  {
    id: "charger",
    name: "무선 충전 거치대",
    emoji: "🔋",
    category: "디지털",
    subcategory: "액세서리",
    priceMin: 30000,
    priceMax: 100000,
    interests: ["IT"],
    relations: ["직장동료", "친구", "형제자매", "부모님"],
    occasions: ["생일", "감사", "졸업"],
    reason: "책상 위에 두고 매일 쓰는 실용적인 선물이에요.",
    detail: "상대 휴대폰이 무선 충전을 지원하는지 먼저 확인하세요.",
  },
  {
    id: "wireless-mouse",
    name: "무선 마우스",
    emoji: "🖱️",
    category: "디지털",
    subcategory: "PC주변기기",
    // 참고 예산: 확인한 판매가(로지텍 M185 16,900원·M171 19,890원, HP 400 30,900원·HP 420 39,000원, 2026-11-23)를 포함하는 범위
    priceMin: 15000,
    priceMax: 40000,
    interests: ["IT"],
    relations: ["친구", "직장동료", "형제자매"],
    occasions: ["생일", "졸업", "감사"],
    reason: "컴퓨터나 노트북을 쓰는 분이 매일 손에 쥐는 실용적인 선물이에요.",
    detail: "USB 수신기·블루투스 같은 연결 방식과 손 크기에 맞는지 확인하세요.",
  },
  {
    id: "tablet",
    name: "태블릿·전자책 리더기",
    emoji: "📱",
    category: "디지털",
    subcategory: "태블릿",
    priceMin: 200000,
    priceMax: 600000,
    interests: ["IT", "독서"],
    relations: ["연인", "부모님", "형제자매"],
    occasions: ["졸업", "생일", "기념일"],
    ages: ["10대", "20대", "30대", "40대", "50대"],
    reason: "공부·독서·영상 시청을 한 기기로 할 수 있는 큰 선물이에요.",
    detail: "주로 쓸 용도(필기·독서·영상)에 맞춰 화면 크기와 저장 용량을 고르세요.",
    searchTerms: ["태블릿", "전자책 리더기"],
  },
  // 건강
  {
    id: "red-ginseng",
    name: "홍삼·건강식품 세트",
    emoji: "🌿",
    category: "건강",
    subcategory: "건강식품",
    priceMin: 50000,
    priceMax: 200000,
    interests: [],
    relations: ["부모님", "선생님", "직장동료"],
    occasions: ["감사", "생일"],
    ages: ["40대", "50대", "60대 이상"],
    reason: "홍삼 등 건강식품을 선물용으로 구성한 세트예요.",
    detail: "복용 중인 약이 있다면 성분을 확인하세요. 스틱형이 먹기 편해요.",
    contextNotes: [{ occasion: "감사", text: "건강을 챙겨 드리고 싶은 마음을 담아 고르는 선물이에요." }],
    searchTerms: ["홍삼 선물세트", "건강식품 선물세트"],
    searchSite: "kakao-gift",
  },
  {
    id: "foot-massager",
    name: "발 마사지기",
    emoji: "🦶",
    category: "건강",
    subcategory: "마사지",
    priceMin: 100000,
    priceMax: 300000,
    interests: [],
    relations: ["부모님"],
    occasions: ["감사", "생일"],
    ages: ["50대", "60대 이상"],
    reason: "발을 넣고 쓰는 전동 마사지기예요.",
    detail: "발 크기에 맞는지, 온열 기능과 강도 조절이 있는지 확인하세요.",
  },
  {
    id: "massage-gun",
    name: "마사지건",
    emoji: "🔫",
    category: "건강",
    subcategory: "마사지",
    priceMin: 100000,
    priceMax: 300000,
    interests: ["운동"],
    relations: ["연인", "친구", "형제자매"],
    occasions: ["생일", "크리스마스"],
    ages: ["20대", "30대", "40대"],
    reason: "운동 후 근육 마사지에 쓰는 휴대용 전동 마사지 기기예요.",
    detail: "무게와 소음, 배터리 사용 시간을 확인하세요. 헤드 구성이 다양하면 좋아요.",
  },
  {
    id: "yoga-set",
    name: "홈트 요가매트 세트",
    emoji: "🧘",
    category: "건강",
    subcategory: "홈트레이닝",
    priceMin: 30000,
    priceMax: 100000,
    interests: ["운동"],
    relations: ["친구", "연인", "형제자매"],
    occasions: ["생일", "크리스마스"],
    ages: ["20대", "30대", "40대"],
    reason: "집에서 운동을 시작하려는 분께 바로 쓸 수 있는 구성이에요.",
    detail: "매트 두께(6~10mm)와 미끄럼 방지 여부를 확인하세요.",
    searchTerms: ["요가매트"],
  },
  // 취미
  {
    id: "board-game",
    name: "보드게임",
    emoji: "🎲",
    category: "취미",
    subcategory: "게임",
    priceMin: 30000,
    priceMax: 80000,
    interests: ["게임"],
    relations: ["친구", "형제자매", "연인"],
    occasions: ["크리스마스", "집들이", "생일"],
    reason: "여럿이 모일 때 함께 즐길 수 있어 모임이 많은 분께 좋아요.",
    detail: "인원수와 한 판에 걸리는 시간을 확인하세요.",
  },
  {
    id: "turntable",
    name: "블루투스 턴테이블",
    emoji: "🎵",
    category: "취미",
    subcategory: "음악",
    priceMin: 150000,
    priceMax: 400000,
    interests: ["음악"],
    relations: ["연인", "친구", "부모님"],
    occasions: ["생일", "기념일", "집들이"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "좋아하는 음반을 아날로그 감성으로 듣는 즐거움을 선물해요.",
    detail: "스피커 내장 여부를 확인하고, 좋아하는 가수의 LP를 함께 주면 더 좋아요.",
  },
  {
    id: "diy-kit",
    name: "DIY 취미 키트",
    emoji: "🧩",
    category: "취미",
    subcategory: "공예",
    priceMin: 20000,
    priceMax: 60000,
    interests: [],
    relations: ["친구", "연인", "형제자매"],
    occasions: ["생일", "크리스마스"],
    reason: "직접 만들어 보는 시간 자체가 선물이 되는 아이템이에요.",
    detail: "난이도와 완성까지 걸리는 시간을 확인하세요.",
    findAt: FIND_CUSTOM,
  },
  // 맞춤 제작 상품 (카테고리는 기존 분류를 쓰고, custom 태그로 표시)
  {
    id: "engraved-leather",
    name: "이니셜 각인 가죽 소품",
    emoji: "🏷️",
    category: "패션",
    subcategory: "패션소품",
    custom: true,
    priceMin: 30000,
    priceMax: 100000,
    interests: ["패션"],
    relations: ["연인", "직장동료", "선생님", "부모님"],
    occasions: ["졸업", "감사", "기념일"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "이름이나 이니셜을 새겨 세상에 하나뿐인 선물이 돼요.",
    detail: "제작 기간이 걸리니 날짜를 넉넉히 잡고 주문하세요.",
    searchSite: "idus",
    findAt: FIND_CUSTOM,
  },
  {
    id: "custom-illust",
    name: "커스텀 일러스트·초상화",
    emoji: "🎨",
    category: "리빙",
    subcategory: "인테리어",
    custom: true,
    priceMin: 30000,
    priceMax: 150000,
    interests: [],
    relations: ["연인", "부모님", "친구"],
    occasions: ["기념일", "생일"],
    reason: "함께 찍은 사진을 그림으로 남겨 주는 특별한 선물이에요.",
    detail: "원본 사진 해상도와 수정 횟수, 액자 포함 여부를 확인하세요.",
    searchTerms: ["커스텀 일러스트", "초상화 주문제작"],
    searchSite: "idus",
    findAt: FIND_CUSTOM,
  },
  {
    id: "photo-book",
    name: "수제 포토북",
    emoji: "📔",
    category: "취미",
    subcategory: "포토",
    custom: true,
    priceMin: 30000,
    priceMax: 80000,
    interests: [],
    relations: ["연인", "부모님", "친구"],
    occasions: ["기념일", "생일", "졸업"],
    reason: "함께한 추억을 한 권에 담아 두고두고 꺼내 볼 수 있어요.",
    detail: "사진 장수와 표지 문구를 미리 정해 두면 주문이 빨라요.",
    findAt: FIND_CUSTOM,
  },
  {
    id: "custom-ring",
    name: "맞춤 각인 실버 반지",
    emoji: "💞",
    category: "패션",
    subcategory: "패션소품",
    custom: true,
    priceMin: 100000,
    priceMax: 300000,
    interests: ["패션"],
    relations: ["연인"],
    occasions: ["기념일"],
    ages: ["20대", "30대", "40대"],
    reason: "날짜나 문구를 새겨 주문 제작하는 실버 반지예요.",
    detail: "반지 호수를 정확히 확인하세요. 수작업이라 제작 기간이 걸려요.",
    contextNotes: [{ occasion: "기념일", text: "기념일 날짜나 문구를 새겨 남길 수 있어요." }],
    searchSite: "idus",
    findAt: FIND_CUSTOM,
  },
  // ───────── 2026-11-30 추가: 독서 3~10만원 빈 조합 보강 (확인 상품은 price-compare-products.ts) ─────────
  {
    id: "book-stand",
    name: "독서대",
    emoji: "📖",
    category: "취미",
    subcategory: "도서",
    // 참고 예산: 다나와 '독서대/PC받침대' 분류에서 확인한 거치형 독서대 판매가(18,900~58,006원, 2026-11-30)를 포함하는 범위
    priceMin: 15000,
    priceMax: 80000,
    interests: ["독서"],
    relations: ["친구", "형제자매", "부모님", "선생님"],
    occasions: ["생일", "졸업", "감사"],
    reason: "책을 펼쳐 세워 두고 읽을 수 있게 받쳐 주는 거치대예요.",
    detail: "각도·높이 조절이 되는지, 주로 읽는 책 크기에 맞는지 확인하세요.",
    searchSite: "danawa",
  },
];

/**
 * 사진이 있는 선물 종류 (public/images/gifts/{id}.jpg, 600×450)
 * 모두 선물 종류를 보여주는 예시 이미지이며, 실제 판매 상품 사진이 아니다. 출처: public/images/gifts/CREDITS.md
 */
const GIFTS_WITH_IMAGE = new Set([
  "earbuds", "perfume", "tumbler", "sneakers", "book", "speaker", "diffuser", "keyboard",
  "coffee", "game-card", "massager", "wallet", "cosmetics", "travel-pouch", "cookware", "smartwatch",
  // 패션
  "knit", "coat", "sweatshirt", "pajama", "loafers", "slippers", "crossbody", "backpack",
  "eco-bag", "jewelry", "muffler", "cap", "watch", "engraved-leather", "custom-ring", "shoulder-bag",
  // 뷰티
  "niche-perfume", "skincare-set", "premium-cream", "lip-sun", "body-set", "lip-makeup", "hair-dryer",
  // 리빙
  "candle", "tableware", "kitchen-appliance", "mood-light", "side-table", "bedding", "blanket", "custom-illust",
  // 디지털
  "instant-camera", "charger", "tablet",
  // 무선 마우스: 선물 종류 예시 사진. 확인한 M171 블루의 실제 사진은 상품(products)에만 쓰고, 예산에 맞을 때 카드 대표 사진으로 우선한다
  "wireless-mouse",
  // 건강
  "red-ginseng", "foot-massager", "massage-gun", "yoga-set",
  // 취미
  "board-game", "turntable", "diy-kit", "photo-book", "book-stand",
]);

/**
 * 사진을 교체한 선물은 파일 이름을 바꿔 브라우저·CDN에 남은 예전 사진이 보이지 않게 한다.
 * (기본 파일 이름은 {id}.jpg)
 */
/**
 * 생성형 AI로 만든 선물 종류 예시 이미지 (public/images/gifts/, 600×450 WebP). 출처 기록: public/images/gifts/CREDITS.md
 * 선물 종류를 설명하는 용도로만 쓰고, 특정 브랜드·모델 상품(products)의 사진으로 쓰지 않는다.
 */
const GENERATED_IMAGES: Record<string, { file: string; alt: string }> = {
  "perfume-discovery": {
    file: "perfume-discovery-ai.webp",
    alt: "작은 향수 스프레이 다섯 개가 나란히 담긴 상자와 시향지",
  },
};

const IMAGE_FILES: Record<string, string> = {
  coat: "coat-v2.jpg",
  slippers: "slippers-v2.jpg",
  pajama: "pajama-v2.jpg",
};

// 실제 판매 중인 대표 제품 예시 (가격은 참고용 샘플 값, 확인된 가격 아님)
// 예시라도 선물 종류와 같은 종류의 상품이어야 한다. 2026-11-30 점검에서 아래 예시는 뺐다 (docs/site-review-2026-11-30.md):
// - 디퓨저: 양키캔들 자 캔들 미디엄 → 다나와 분류 '방향제 > 캔들/티라이트'의 병향초 (디퓨저 아님)
// - 기계식 키보드: 로지텍 MX Keys S → 다나와 사양 '펜타그래프' (기계식 아님)
// - 핸드드립 커피 세트: 보덤 샤모르 프렌치프레스 → 프렌치프레스는 드리퍼 방식이 아님
// - 여행용 파우치: 이케아 스타크비크 여행용 파우치 → 2026-11-30 이케아 한국 공식몰 검색에서 결과 0개로, 현재 공식 출처에서 확인하지 못함
//   (판매 종료·다른 이름 등일 수 있어 실재하지 않는다고 단정하지 않음)
// 참고: 기계식 키보드의 로지텍 POP Keys는 로지텍 한국 공식 페이지 제목 "로지텍 POP Keys 무선 기계식 이모티콘 키보드"로
//   기계식임을 확인해 유지 (https://www.logitech.com/ko-kr/shop/p/pop-keys-wireless-mechanical, 2026-11-30)
const PRODUCTS: Record<string, ProductSeed[]> = {
  earbuds: [
    { brand: "Apple", model: "에어팟 4", price: 199000 },
    { brand: "삼성", model: "갤럭시 버즈3", price: 219000 },
    { brand: "소니", model: "WF-C700N", price: 139000 },
  ],
  perfume: [
    { brand: "조 말론 런던", model: "우드 세이지 앤 씨 솔트 코롱 30ml", price: 120000 },
    { brand: "딥티크", model: "도손 오 드 뚜왈렛 50ml", price: 175000 },
    { brand: "논픽션", model: "젠틀 나잇 오 드 퍼퓸 30ml", price: 89000 },
  ],
  tumbler: [
    { brand: "스탠리", model: "퀜처 H2.0 텀블러 887ml", price: 49000 },
    { brand: "써모스", model: "진공 단열 텀블러 500ml", price: 32000 },
    { brand: "락앤락", model: "메트로 머그 475ml", price: 22000 },
  ],
  sneakers: [
    { brand: "나이키", model: "에어 포스 1 '07", price: 139000 },
    { brand: "뉴발란스", model: "530", price: 119000 },
    { brand: "아디다스", model: "삼바 OG", price: 139000 },
  ],
  book: [
    { brand: "김호연", model: "불편한 편의점", price: 14000 },
    { brand: "요한 하리", model: "도둑맞은 집중력", price: 18800 },
    { brand: "김난도 외", model: "트렌드 코리아 2026", price: 20000 },
  ],
  speaker: [
    { brand: "JBL", model: "FLIP 6", price: 149000 },
    { brand: "소니", model: "SRS-XB100", price: 69000 },
    { brand: "JBL", model: "GO 4", price: 55000 },
  ],
  diffuser: [
    { brand: "코코도르", model: "시그니처 디퓨저 200ml", price: 22000 },
    { brand: "탬버린즈", model: "퍼퓸 디퓨저", price: 59000 },
  ],
  keyboard: [
    { brand: "키크론", model: "K2 무선 기계식 키보드", price: 109000 },
    { brand: "로지텍", model: "POP Keys", price: 99000 },
  ],
  coffee: [
    { brand: "하리오", model: "V60 드립 스타터 세트", price: 35000 },
    { brand: "칼리타", model: "웨이브 드리퍼 세트", price: 45000 },
  ],
  "game-card": [
    { brand: "닌텐도", model: "eShop 선불 카드 5만원권", price: 50000, priceRange: { min: 50000, max: 50000 } },
    { brand: "소니", model: "플레이스테이션 스토어 기프트 카드", price: 30000, priceRange: { min: 30000, max: 30000 } },
    { brand: "스팀", model: "기프트 카드 (디지털 코드)", price: 50000, priceRange: { min: 50000, max: 50000 } },
  ],
  massager: [
    { brand: "브레오", model: "iNeck 목 마사지기", price: 159000 },
    { brand: "풀리오", model: "넥앤숄더 마사지기", price: 139000 },
    { brand: "휴테크", model: "무선 어깨 안마기", price: 99000 },
  ],
  wallet: [
    { brand: "폴로 랄프 로렌", model: "레더 카드 케이스", price: 99000 },
    { brand: "닥스", model: "소가죽 카드지갑", price: 89000 },
    { brand: "질스튜어트 뉴욕", model: "카드 홀더", price: 69000 },
  ],
  cosmetics: [
    { brand: "록시땅", model: "시어 버터 핸드크림 30ml", price: 18000 },
    { brand: "이솝", model: "레저렉션 아로마틱 핸드 밤 75ml", price: 43000 },
    { brand: "탬버린즈", model: "퍼퓸 핸드크림 30ml", price: 29000 },
  ],
  "travel-pouch": [
    { brand: "무인양품", model: "트래블 파우치 세트", price: 29000 },
    { brand: "샘소나이트", model: "트래블 오거나이저 파우치", price: 45000 },
  ],
  cookware: [
    { brand: "테팔", model: "인덕션 티타늄 프라이팬 28cm", price: 59000 },
    { brand: "해피콜", model: "IH 다이아몬드 프라이팬 28cm", price: 69000 },
    { brand: "휘슬러", model: "아다만트 프라이팬 28cm", price: 139000 },
  ],
  smartwatch: [
    { brand: "Apple", model: "애플워치 SE", price: 329000 },
    { brand: "삼성", model: "갤럭시 워치7", price: 329000 },
    { brand: "가민", model: "포러너 165", price: 399000 },
  ],
};

/**
 * 선물 아이디어별 속성과 선택 전 확인할 점.
 * - scent: 향이 있는 제품인지 ("향 제품 제외" 필터). 제품마다 다르면 unknown으로 두고 확정하지 않는다.
 * - size: 받는 분의 사이즈를 골라야 하는지 ("사이즈 선택 없는 선물" 필터). 제품마다 다르면 unknown.
 * - checks: 기존 고르는 팁(detail)을 확인 항목으로 정리한 것. 확인되지 않은 특징·효능은 넣지 않는다.
 */
const GIFT_TRAITS: Record<string, { scent: ScentInfo; size: SizeInfo; checks: string[] }> = {
  earbuds: { scent: "no", size: "none", checks: ["받는 분 휴대폰과의 연결 호환성", "노이즈 캔슬링 필요 여부와 착용감"] },
  perfume: { scent: "yes", size: "none", checks: ["좋아하는 향 계열 (모르면 시트러스·머스크 계열이나 미니 세트)"] },
  tumbler: { scent: "no", size: "none", checks: ["보온·보냉 성능", "세척 편의성"] },
  sneakers: { scent: "no", size: "required", checks: ["평소 신는 신발 사이즈", "교환이 쉬운 판매처인지"] },
  book: { scent: "no", size: "none", checks: ["관심 분야", "이미 읽은 책인지"] },
  speaker: { scent: "no", size: "none", checks: ["야외에서 쓸 경우 방수 기능", "놓을 공간과 어울리는 디자인"] },
  diffuser: { scent: "yes", size: "none", checks: ["향 취향 (은은한 우디·코튼 계열이 무난)", "병 디자인"] },
  keyboard: { scent: "no", size: "none", checks: ["타건 소음 (저소음 축 여부)", "무선 연결 지원 여부"] },
  coffee: { scent: "no", size: "none", checks: ["드리퍼·서버·원두 구성 포함 여부"] },
  "game-card": { scent: "no", size: "none", checks: ["주로 쓰는 게임 플랫폼 (스팀·닌텐도·플레이스테이션 등)"] },
  massager: { scent: "no", size: "none", checks: ["무선 충전식 여부", "온열 기능 여부"] },
  wallet: { scent: "no", size: "none", checks: ["이니셜 각인 서비스 가능 여부"] },
  // 핸드크림은 무향 제품도 유향 제품도 있어 종류 전체를 한쪽으로 판단하지 않는다
  cosmetics: { scent: "unknown", size: "none", checks: ["향 유무와 세기 (향이 있다면 강하지 않은 제품이 무난)", "선물 포장 구성"] },
  "travel-pouch": { scent: "no", size: "none", checks: ["방수 소재 여부", "크기별 구성"] },
  cookware: { scent: "no", size: "none", checks: ["인덕션 사용 가능 여부", "코팅 내구성"] },
  smartwatch: { scent: "no", size: "unknown", checks: ["사용 중인 휴대폰과의 호환성", "필요한 운동 기록 기능"] },
  knit: { scent: "no", size: "required", checks: ["평소 사이즈와 선호 핏 (정핏·오버핏)", "선호 색상 (베이지·그레이 등 기본색이 무난)"] },
  coat: { scent: "no", size: "required", checks: ["어깨 너비와 기장", "교환·환불이 쉬운 판매처인지"] },
  sweatshirt: { scent: "no", size: "required", checks: ["사이즈와 선호 핏", "기모 여부 (입는 계절)"] },
  pajama: { scent: "no", size: "required", checks: ["사이즈", "소재 (면·모달)와 세탁 후 수축 후기"] },
  loafers: { scent: "no", size: "required", checks: ["발 사이즈와 발볼"] },
  slippers: { scent: "no", size: "required", checks: ["발 사이즈", "실내용·실외용 밑창"] },
  "shoulder-bag": { scent: "no", size: "none", checks: ["노트북·서류 수납 가능 크기", "어깨끈 길이 조절 여부"] },
  crossbody: { scent: "no", size: "none", checks: ["휴대폰이 들어가는 크기", "평소 옷과 어울리는 색"] },
  backpack: { scent: "no", size: "none", checks: ["노트북 수납 칸", "가방 무게"] },
  "eco-bag": { scent: "no", size: "none", checks: ["안쪽 주머니와 지퍼 여부"] },
  jewelry: { scent: "no", size: "required", checks: ["반지 호수·목걸이 길이", "금속 알레르기 여부와 소재"] },
  muffler: { scent: "no", size: "none", checks: ["울·캐시미어 혼용 비율", "선호 색·패턴"] },
  cap: { scent: "no", size: "unknown", checks: ["사이즈 조절 가능 여부"] },
  watch: { scent: "no", size: "required", checks: ["손목 둘레", "줄 소재 (가죽·메탈) 취향"] },
  "perfume-discovery": { scent: "yes", size: "none", checks: ["향 취향", "본품 교환권 포함 여부"] },
  "niche-perfume": { scent: "yes", size: "none", checks: ["평소 쓰는 향을 알고 있는지"] },
  "skincare-set": { scent: "unknown", size: "none", checks: ["피부 타입 (건성·지성·민감성)", "향 유무 (향이 적은 제품이 무난)"] },
  "premium-cream": { scent: "unknown", size: "none", checks: ["같은 라인 샘플·미니어처 포함 구성"] },
  "lip-sun": { scent: "unknown", size: "none", checks: ["선크림 백탁 정도", "립밤 향 유무"] },
  "body-set": { scent: "yes", size: "none", checks: ["향 취향 (같은 향으로 맞춘 세트인지)"] },
  "lip-makeup": { scent: "unknown", size: "none", checks: ["평소 쓰는 톤 (웜·쿨)과 색"] },
  "hair-dryer": { scent: "no", size: "none", checks: ["무게와 소음", "노즐 구성"] },
  candle: { scent: "yes", size: "none", checks: ["향 취향 (은은한 향)", "워머의 조명 기능"] },
  tableware: { scent: "no", size: "none", checks: ["식기세척기·전자레인지 사용 가능 여부"] },
  "kitchen-appliance": { scent: "no", size: "none", checks: ["전압 (220V)과 정격 용량", "주방 색감과 어울리는 색"] },
  "mood-light": { scent: "no", size: "none", checks: ["밝기·색온도 조절", "충전식 여부"] },
  "side-table": { scent: "no", size: "unknown", checks: ["놓을 공간의 크기", "집 인테리어 톤"] },
  bedding: { scent: "no", size: "required", checks: ["침대 사이즈 (SS·Q·K)", "소재 (사계절용 면 등)"] },
  blanket: { scent: "no", size: "unknown", checks: ["크기", "세탁기 사용 가능 여부"] },
  "instant-camera": { scent: "no", size: "none", checks: ["전용 필름 가격", "필름을 함께 선물할지"] },
  charger: { scent: "no", size: "none", checks: ["받는 분 휴대폰의 무선 충전 지원 여부"] },
  "wireless-mouse": { scent: "no", size: "none", checks: ["연결 방식 (USB 수신기·블루투스)", "손 크기와 쥐는 방식"] },
  tablet: { scent: "no", size: "none", checks: ["주 용도 (필기·독서·영상)", "화면 크기와 저장 용량"] },
  "red-ginseng": { scent: "no", size: "none", checks: ["복용 중인 약이 있다면 성분", "섭취 형태 (스틱형 등)"] },
  "foot-massager": { scent: "no", size: "unknown", checks: ["발 크기에 맞는지", "온열 기능과 강도 조절"] },
  "massage-gun": { scent: "no", size: "none", checks: ["무게와 소음", "배터리 사용 시간과 헤드 구성"] },
  "yoga-set": { scent: "no", size: "none", checks: ["매트 두께 (6~10mm)", "미끄럼 방지 여부"] },
  "board-game": { scent: "no", size: "none", checks: ["플레이 인원수", "한 판에 걸리는 시간"] },
  turntable: { scent: "no", size: "none", checks: ["스피커 내장 여부", "함께 줄 LP"] },
  "diy-kit": { scent: "no", size: "none", checks: ["난이도", "완성까지 걸리는 시간"] },
  "engraved-leather": { scent: "no", size: "none", checks: ["제작 기간 (날짜 여유)", "각인 문구"] },
  "custom-illust": { scent: "no", size: "none", checks: ["원본 사진 해상도", "수정 횟수와 액자 포함 여부"] },
  "photo-book": { scent: "no", size: "none", checks: ["사진 장수", "표지 문구"] },
  "custom-ring": { scent: "no", size: "required", checks: ["반지 호수", "수작업 제작 기간"] },
  "book-stand": { scent: "no", size: "none", checks: ["각도·높이 조절 여부", "주로 읽는 책 크기에 맞는지"] },
};

/**
 * 선물 단서 연결 (단서 사전: clues.ts). 선물의 쓰임과 단서가 직접 이어질 때만 연결한다.
 * - 집에서 커피를 내려요 → 핸드드립 세트만. 카페에 간다는 것만으로 드리퍼·원두를 쓴다고 보지 않는다.
 * - 카페 가는 걸 좋아해요 → 음료를 담아 다니는 텀블러만. 집에서 커피를 내린다고 보지 않는다.
 * - 아이폰을 써요 → 무선 충전 거치대만. 워치·이어폰을 원한다고 보지 않고, 맥세이프 호환은 확정하지 않는다.
 *   (에어팟을 이미 가진 경우처럼 '이미 가진 물건'은 가점으로 쓰지 않는다: 사전에 없다)
 * - 최근 자취를 시작했어요 → 새 살림에 매일 쓰는 주방 기본 도구 (프라이팬·식기·전기포트/토스터).
 * - 컴퓨터를 오래 써요 → 매일 손이 닿는 키보드·마우스.
 * reason은 단서와 선물의 쓰임을 잇는 한 문장이다 (테스트로 검사).
 */
const GIFT_CLUES: Record<string, GiftClue[]> = {
  coffee: [{ id: "home-coffee", reason: "집에서 커피를 내린다고 하셔서 드립할 때 쓰는 도구를 골랐어요." }],
  tumbler: [{ id: "cafe", reason: "카페에 자주 가신다고 하셔서 음료를 담아 들고 다닐 수 있는 컵을 골랐어요." }],
  charger: [
    {
      id: "iphone",
      reason: "아이폰을 쓴다고 하셔서 휴대폰을 올려 두면 충전되는 거치대를 골랐어요.",
      caution: "무선 충전은 아이폰 8 이후 모델부터 지원해요. 맥세이프 자석 고정은 모델과 제품마다 달라 확인해 주세요.",
    },
  ],
  cookware: [{ id: "new-home", reason: "최근 자취를 시작했다고 하셔서 혼자 요리할 때 매일 쓰는 프라이팬을 골랐어요." }],
  tableware: [{ id: "new-home", reason: "최근 자취를 시작했다고 하셔서 새 집 식탁에서 매일 쓰는 그릇·수저를 골랐어요." }],
  "kitchen-appliance": [
    { id: "new-home", reason: "최근 자취를 시작했다고 하셔서 물을 끓이거나 빵을 굽는 주방 가전을 골랐어요." },
  ],
  keyboard: [{ id: "computer", reason: "컴퓨터를 오래 쓴다고 하셔서 매일 손이 닿는 키보드를 골랐어요." }],
  "wireless-mouse": [{ id: "computer", reason: "컴퓨터를 오래 쓴다고 하셔서 매일 손에 쥐는 마우스를 골랐어요." }],
};

const PRICE_SPREAD = 0.15;

function priceStep(price: number) {
  if (price < 30000) return 1000;
  if (price < 100000) return 5000;
  return 10000;
}

function isVerified(product: Pick<Product, "checkedAt">): boolean {
  return Boolean(product.checkedAt);
}

/** 고유 ID용 문자열. 한글·영문·숫자만 남기고 나머지는 "-"로 바꾼다 */
export function slugify(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

/** 카테고리에 맞는 기본 검색처 (선물 종류에서 searchSite로 바꿀 수 있다) */
function defaultSearchSite(gift: Pick<GiftSeed, "category" | "subcategory">): SearchSiteId {
  switch (gift.category) {
    case "패션":
      return "musinsa";
    case "뷰티":
      return "kakao-gift";
    case "리빙":
      return "ohouse";
    case "취미":
      if (gift.subcategory === "도서") return "kyobo";
      if (gift.subcategory === "공예" || gift.subcategory === "포토") return "idus";
      return "danawa";
    default:
      return "danawa"; // 디지털·건강(기기)
  }
}

function toProduct(seed: ProductSeed, giftId: string, searchSite: SearchSiteId): Product {
  const { price } = seed;
  const step = priceStep(price);
  const base = {
    ...seed,
    id: `${giftId}--${slugify(`${seed.brand} ${seed.model}`)}`,
    kind: "product" as const,
    giftId,
    searchSite,
    imageType: (seed.image ? "product" : "none") as ImageType,
    // 브랜드 + 모델명 + 옵션(색상·용량)
    searchKeyword: seed.searchKeyword ?? [seed.brand, seed.model, seed.color].filter(Boolean).join(" "),
    // 확인한 상품은 확인 가격 그대로, 예시 상품은 ±15% 참고 범위 (화면에는 가격 미확인으로 표시)
    priceRange:
      seed.priceRange ??
      (isVerified(seed)
        ? { min: price, max: price }
        : {
            min: Math.floor((price * (1 - PRICE_SPREAD)) / step) * step,
            max: Math.ceil((price * (1 + PRICE_SPREAD)) / step) * step,
          }),
  };
  return { ...base, linkType: linkTypeOf(base) };
}

/** 색상만 다른 같은 모델은 하나만 남긴다 (먼저 나온 것 우선) */
function dedupeModels(products: Product[]): Product[] {
  const seen = new Set<string>();
  return products.filter((product) => {
    if (seen.has(product.id)) return false;
    seen.add(product.id);
    return true;
  });
}

if (process.env.NODE_ENV !== "production") {
  for (const gift of BASE_GIFTS) {
    if (!(SUBCATEGORIES[gift.category] as readonly string[]).includes(gift.subcategory)) {
      console.warn(`[gifts] "${gift.id}"의 소분류 "${gift.subcategory}"가 ${gift.category}에 없어요.`);
    }
    if (!GIFT_TRAITS[gift.id]) {
      console.warn(`[gifts] "${gift.id}"의 속성(GIFT_TRAITS)이 없어요. 향·사이즈를 unknown으로 둡니다.`);
    }
  }
  for (const item of [...KAKAO_PRODUCTS, ...OFFICIAL_PRODUCTS, ...PRICE_COMPARE_PRODUCTS]) {
    if (!BASE_GIFTS.some((gift) => gift.id === item.giftId)) {
      console.warn(`[kakao-products] 알 수 없는 giftId "${item.giftId}" (${item.brand} ${item.model})`);
    }
  }
}

export const GIFTS: Gift[] = BASE_GIFTS.map((gift) => {
  const traits = GIFT_TRAITS[gift.id] ?? { scent: "unknown", size: "unknown", checks: [] };
  const generated = GENERATED_IMAGES[gift.id];
  const image = generated
    ? `/images/gifts/${generated.file}`
    : GIFTS_WITH_IMAGE.has(gift.id)
      ? `/images/gifts/${IMAGE_FILES[gift.id] ?? `${gift.id}.jpg`}`
      : undefined;
  const searchTerms = gift.searchTerms ?? [gift.name];
  const searchSite = gift.searchSite ?? defaultSearchSite(gift);
  return {
    ...gift,
    kind: "idea",
    popularity: gift.popularity ?? NEW_GIFT_POPULARITY,
    contextNotes: gift.contextNotes ?? [],
    searchTerms,
    searchKeyword: searchTerms[0],
    searchSite,
    image,
    ...(generated ? { imageAlt: generated.alt, imageGenerated: true } : {}),
    // 지금 연결된 사진은 모두 선물 종류를 보여주는 예시 사진 (public/images/gifts/CREDITS.md)
    imageType: image ? "example" : "none",
    scent: traits.scent,
    size: traits.size,
    checkPoints: traits.checks,
    clues: GIFT_CLUES[gift.id] ?? [],
    products: dedupeModels(
      [
        // 직접 확인한 카카오 상품을 먼저 두고, 기존 대표 제품을 뒤에 붙인다
        ...KAKAO_PRODUCTS.filter((item) => item.giftId === gift.id),
        ...OFFICIAL_PRODUCTS.filter((item) => item.giftId === gift.id),
        ...PRICE_COMPARE_PRODUCTS.filter((item) => item.giftId === gift.id),
        ...(PRODUCTS[gift.id] ?? []),
      ].map((seed) => toProduct(seed, gift.id, searchSite)),
    ),
  };
});

export type SavedItem =
  | { id: string; kind: "idea"; gift: Gift }
  | { id: string; kind: "product"; gift: Gift; product: Product };

const SAVED_ITEM_INDEX = new Map<string, SavedItem>();
for (const gift of GIFTS) {
  SAVED_ITEM_INDEX.set(gift.id, { id: gift.id, kind: "idea", gift });
  for (const product of gift.products) {
    SAVED_ITEM_INDEX.set(product.id, { id: product.id, kind: "product", gift, product });
  }
}

/** 찜·비교에 저장한 ID로 선물 아이디어 또는 상품을 찾는다 */
export function findSavedItem(id: string): SavedItem | null {
  return SAVED_ITEM_INDEX.get(id) ?? null;
}

export function isKnownItemId(id: string): boolean {
  return SAVED_ITEM_INDEX.has(id);
}

export type Conditions = {
  relation: Relation | null;
  occasion: Occasion | null;
  budgetId: string | null;
  /** "20만원 초과"에서만 쓰는 선택 입력: 최대 예산(원). 다른 구간에서는 무시한다 */
  maxBudget: number | null;
  age: AgeOption;
  category: CategoryOption;
  interests: Interest[];
  /** 취향을 잘 모르겠어요: 사이즈·향 취향 확인이 필요한 선물의 순위를 낮춘다 */
  unsureTaste: boolean;
  /** 향 제품 제외 */
  excludeScent: boolean;
  /** 사이즈 선택 없는 선물만 */
  excludeSize: boolean;
  /** 받는 분에 대해 아는 사실(선물 단서). 순서만 조정하고 후보는 거르지 않는다. 입력 문장은 담지 않고 단서 ID만 둔다 */
  clues: ClueId[];
};

export const EMPTY_CONDITIONS: Conditions = {
  relation: null,
  occasion: null,
  budgetId: null,
  maxBudget: null,
  age: ANY_AGE,
  category: ANY_CATEGORY,
  interests: [],
  unsureTaste: false,
  excludeScent: false,
  excludeSize: false,
  clues: [],
};

export type AgeFit = "match" | "common" | "miss";

/** fit = 가격(범위) 전체가 예산 안, partial = 일부만 예산 안, none = 예산 밖 */
export type BudgetFit = "fit" | "partial" | "none";

/**
 * 정렬에 쓰는 관련성. interests = 선택 관심사와 일치한 수, rest = 관계·목적·연령대·취향 점수.
 * weighted = 단서를 하나 이상 골랐을 때만 쓰는 가중 점수 (CLUE_WEIGHTS). 단서가 없으면 null이고 기존 정렬을 그대로 쓴다.
 */
export type Relevance = { interests: number; rest: number; weighted: number | null };

/**
 * 단서를 골랐을 때의 가중치 (멘토링 제안을 출발점으로 함): 일치한 단서당 +5, 관심사당 +3, 관계 +2, 목적 +1.
 * 연령대(일치 +2, 공통 +1)와 취향 모름 감점(-6)은 기존 값을 그대로 더한다.
 * 관심사는 이 점수 안에서 한 번만 센다 (기존 관심사 정렬 단계와 함께 쓰지 않아 이중 가산하지 않는다).
 */
export const CLUE_WEIGHTS = { clue: 5, interest: 3, relation: 2, occasion: 1 } as const;

export type Recommendation = {
  gift: Gift;
  /** 정렬 참고용 합산 점수 (실제 정렬은 budgetFit → relevance → 인기도 → id 순) */
  score: number;
  relevance: Relevance;
  /** 선물의 기본 소개 한 문장 (선택한 조건과 무관한 선물 데이터의 설명) */
  reason: string;
  /**
   * 이번 조건에서 추천한 이유 (카드 앞면). 실제로 일치한 관계·목적·관심사·연령대와 예산 판정만 쓰고,
   * 관계·목적이 일치할 때만 그 관계·목적의 맞춤 문구(contextNotes)를 붙인다. 선물 소개(reason)와 섞지 않는다.
   */
  fitReasons: string[];
  /** 선택한 조건에 따른 추천 근거. 선물 데이터의 태그로 확인되는 내용만 담는다 */
  evidence: string[];
  /** 선택했지만 이 선물 데이터와 일치하지 않는 관계·목적·연령대 */
  unmatchedConditions: string[];
  /** 예산 판정 근거 설명 (예산을 고르지 않았으면 null) */
  budgetNote: string | null;
  /** 실제로 일치한 조건 (예: ["연인", "기념일", "20대", "관심사 패션"]) */
  matchedConditions: string[];
  matchedInterests: Interest[];
  /** 선택한 예산과의 관계 (예산을 고르지 않았으면 null) */
  budgetFit: BudgetFit | null;
  /** 예산과 겹치는 상품만, 확인 여부·연령대 순으로 정렬한 목록 */
  products: Product[];
  /**
   * 카드 앞면에 보여줄 대표 제품: products 중 실제 사진(image)이 있고 선택한 예산에 전체가 맞는(fit) 첫 상품.
   * 사진·모델명·가격은 모두 이 상품 하나에서 읽는다. 없으면 null (카드는 선물 종류 예시 사진이나 아이콘을 쓴다)
   */
  featuredProduct: Product | null;
  /** 선택한 연령대와의 관계 (상관없음이면 "common") */
  ageFit: AgeFit;
  /** 카드의 대표 구매 연결: 확인된 상품 페이지 → 선물 종류 검색 */
  primaryLink: PurchaseLink;
  /** primaryLink가 가리키는 이름 (상품이면 브랜드·모델, 아니면 선물 종류 이름) */
  primaryLinkName: string;
  /** 선물 종류 검색 링크 (검색어별). 예산이 적용됐는지는 각 링크의 budgetApplied로 알 수 있다 */
  searchLinks: PurchaseLink[];
  /** 향 없음이 근거와 함께 확인된 상품 (선물 종류의 향 여부와 별개) */
  scentFreeProducts: Product[];
  /** 순위를 낮춘 이유나 추가로 확인할 점 */
  cautions: string[];
  /** 고른 단서 중 이 선물에 실제로 연결된 단서 (없으면 빈 배열) */
  matchedClues: ClueId[];
  /** 단서가 실제로 일치했을 때만: 단서와 선물의 쓰임을 잇는 한 문장. 일치하지 않으면 null */
  clueReason: string | null;
};

export type AlternativeId = "wider-budget" | "lower-budget" | "other-category";

/** 낮은 예산 대안에서 고를 수 있는 예산 구간. 버튼을 눌렀을 때만 patch를 적용한다 */
export type LowerBudgetOption = {
  budgetId: string;
  label: string;
  /** 이 구간으로 바꾸면 새로 생기는 후보 수 (현재 예산과 겹치는 후보는 세지 않음) */
  count: number;
  /** count 중 선택한 연령대 추천이 아닌 후보 수 */
  otherAgeCount: number;
  patch: Partial<Conditions>;
};

/** 기본 추천과 분리해서 보여주는, 조건 하나를 바꿔 찾은 대안 */
export type Alternative = {
  /** lower-budget에서만: 구간별 후보 수와 예산 변경 버튼 (가까운 구간부터) */
  budgetOptions?: LowerBudgetOption[];
  id: AlternativeId;
  label: string;
  description: string;
  /** 기본 추천 조건에서 바꾼 것 (예: ["예산 10~20만원 → 20만원 초과"]) */
  changed: string[];
  /** 그대로 유지한 조건 (예: ["관심사 여행", "향 제품 제외"]) */
  kept: string[];
  /** 연령대가 맞지 않는 선물도 포함됐는지 (연령대 조건까지 완화된 결과) */
  relaxesAge: boolean;
  /** 화면에 보여줄 항목 (표시 제한 적용) */
  items: Recommendation[];
  /** 표시 제한 전 실제 후보 수 */
  total: number;
};

export type Diagnostics = {
  /** 선택한 카테고리 안의 선물 아이디어 수 */
  inCategory: number;
  /**
   * 향 제품 제외로 빠진 수. 카테고리·예산·관심사는 맞아서 제외 조건이 없었다면 후보였을 선물만 센다
   * (향 있음 + 향 불확실). 불확실한 것은 scentUnknown에도 따로 센다.
   */
  removedByScent: number;
  /** removedByScent 중 향 여부가 불확실해 ‘향 여부 확인이 필요한 선물’로 따로 모은 수 */
  scentUnknown: number;
  /** 사이즈 선택 필요로 빠진 수 (같은 기준, 향으로 이미 빠진 것은 제외) */
  removedBySize: number;
  /** 제외 조건 적용 후 예산 밖이라 빠진 수 */
  outOfBudget: number;
  /** 카테고리·제외·예산은 통과했지만 선택 관심사와 하나도 맞지 않아 기본 추천에서 뺀 수 */
  removedByInterest: number;
};

/** 실제 추천에 쓰는 예산 범위 (min 초과 ~ max 이하) */
export type BudgetWindow = { min: number; max: number; label: string };

/** 결과가 부족할 때 제안하는 "예산 한 단계 넓히기" */
export type BudgetStep = {
  /** 버튼 문구 */
  action: string;
  /** 넓힌 범위 (현재 예산 범위는 제외) */
  window: BudgetWindow;
  /** 조건에 적용할 변경 */
  patch: Partial<Conditions>;
  /** 예산을 바꾸면 새로 생기는 후보 수 (카테고리·관심사·제외 조건 유지). getRecommendations 결과에만 채운다 */
  newCandidates?: number;
};

export type RecommendationResult = {
  /**
   * 기본 추천: 선택한 카테고리·예산·제외 조건을 통과하고, 관심사를 골랐다면 그중 하나 이상과 일치하며,
   * 연령대가 맞거나 연령 구분이 없는 선물. 예산 안(fit) → 일부만(partial) 순. 관계·목적은 순서에만 반영한다.
   */
  primary: Recommendation[];
  /** 기본 추천의 실제 후보 수 (표시 제한 전) */
  primaryTotal: number;
  /** 기본 추천과 같은 카테고리·예산·관심사·제외 기준을 통과했지만 선택한 연령대 추천이 아닌 선물 */
  otherAges: Recommendation[];
  /** 다른 연령대 후보 수 (표시 제한 전) */
  otherAgesTotal: number;
  /**
   * ‘향 제품 제외’를 켰을 때 향 여부가 불확실해 기본 추천·대안에서 뺀 선물 (나머지 기준은 기본 추천과 같음).
   * 기본 추천 수(primaryTotal)에 넣지 않는다. 연령대가 다른 선물도 포함하며 ageFit으로 구분한다.
   */
  scentCheck: Recommendation[];
  scentCheckTotal: number;
  /** 기본 추천이 부족할 때 조건 하나를 바꿔 찾은 대안 (기본 결과와 중복 없음) */
  alternatives: Alternative[];
  diagnostics: Diagnostics;
  /** 실제로 적용한 예산 (최대 예산 반영) */
  budget: BudgetWindow | null;
  /** 예산을 한 단계 바꾸는 제안. 바꾸면 관심사 등 조건에 맞는 새 후보가 실제로 생길 때만 있다 */
  budgetStep: BudgetStep | null;
  /**
   * 카테고리별 기본 추천 후보 수 (표시 제한 전, 대안·다른 연령대 제외).
   * 선택한 카테고리와 무관하게 나머지 조건(예산·관심사·연령대·제외)으로 전체 데이터에서 센다.
   */
  categoryCounts: Record<Category, number>;
  /**
   * 고른 단서 중 기본 추천·다른 연령대 후보 어디에도 연결된 선물이 없는 단서.
   * 이때도 기존 조건에 맞는 후보는 그대로 보여주고, 단서가 일치했다고 표시하지 않는다.
   */
  unmatchedClues: ClueId[];
};

/** 기본 결과가 이 수보다 적으면 조건 넓히기를 제안한다 */
export const MIN_RESULTS = 4;
const WIDEN_COUNT = 6;

function toTargetAge(age: Age): TargetAge {
  return age === "50대" || age === "60대 이상" ? "50대 이상" : age;
}

function productAges(product: Product, gift: Gift): TargetAge[] | null {
  return product.ages ?? gift.ages?.map(toTargetAge) ?? null;
}

function ageFitOf(gift: Gift, age: TargetAge | null): AgeFit {
  if (!age) return "common";
  if (gift.products.some((product) => product.ages?.includes(age))) return "match";
  if (!gift.ages) return "common";
  return gift.ages.map(toTargetAge).includes(age) ? "match" : "miss";
}

/** 직접 입력한 카카오 선물하기 링크가 올바른 주소일 때만 돌려준다 */
export function getKakaoGiftUrl(product: Pick<Product, "kakaoGiftUrl">): string | null {
  if (!product.kakaoGiftUrl) return null;
  try {
    const url = new URL(product.kakaoGiftUrl);
    return url.protocol === "https:" && url.hostname === "gift.kakao.com" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** 직접 입력한 공식몰 링크가 https 주소일 때만 돌려준다 */
export function getOfficialUrl(product: Pick<Product, "officialUrl">): string | null {
  if (!product.officialUrl) return null;
  try {
    const url = new URL(product.officialUrl);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** 사진 원본·근거 링크가 https 주소일 때만 돌려준다 */
export function getImageSourceUrl(product: Pick<Product, "imageSourceUrl">): string | null {
  if (!product.imageSourceUrl) return null;
  try {
    const url = new URL(product.imageSourceUrl);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function linkTypeOf(product: Pick<Product, "kakaoGiftUrl" | "officialUrl" | "priceCompareUrl">): LinkType {
  if (getKakaoGiftUrl(product) || getOfficialUrl(product)) return "seller";
  if (product.priceCompareUrl) return "price-compare";
  return "search";
}

export function isVerifiedProduct(product: Product): boolean {
  return isVerified(product);
}

export function formatWon(value: number): string {
  if (value >= 10000) {
    return `${value / 10000}만원`;
  }
  return `${value.toLocaleString("ko-KR")}원`;
}

export function formatPriceRange({ min, max }: PriceRange): string {
  if (min === max) return formatWon(min);
  if (min >= 10000) return `${min / 10000}~${max / 10000}만원`;
  return `${formatWon(min)} ~ ${formatWon(max)}`;
}

export function formatPrice(gift: Gift): string {
  return formatPriceRange({ min: gift.priceMin, max: gift.priceMax });
}

export type PurchaseLink = {
  /** seller = 확인한 판매 페이지, price-compare = 같은 모델의 가격 비교 페이지, search = 검색 결과 (상품 확정 아님) */
  type: LinkType;
  url: string;
  label: string;
  /** 연결되는 사이트 이름 */
  site: string;
  /** 검색 링크의 검색어 */
  query?: string;
  /** 외부 검색 결과에 예산(가격 필터)이 실제로 적용됐는지. 가격 필터가 확인된 검색처에서만 true */
  budgetApplied: boolean;
  /** 제휴(수수료) 링크 여부. 지금 데이터에는 제휴 링크가 없다. 제휴 여부는 추천 순서에 쓰지 않는다 */
  affiliate: boolean;
};

/** 검색 결과 링크 (최저가·구매 확정 링크가 아님). 가격 필터가 확인된 검색처에만 예산을 넘긴다 */
export function getSearchLink(
  siteId: SearchSiteId,
  query: string,
  label: string,
  budget: PriceWindow | null = null,
): PurchaseLink {
  const site = SEARCH_SITES[siteId];
  const { url, budgetApplied } = buildSearchUrl(site, query, budget);
  return { type: "search", url, label, site: site.name, query, budgetApplied, affiliate: false };
}

/** 검색 결과 주소만 필요할 때 (선물 종류·상품의 대표 검색어, 예산 없음) */
export function getSearchUrl(target: Pick<Product | Gift, "searchKeyword" | "searchSite">): string {
  return getSearchLink(target.searchSite, target.searchKeyword, "").url;
}

function siteNameOf(url: string): string {
  const host = new URL(url).hostname;
  if (host === "gift.kakao.com") return "카카오 선물하기";
  if (host.endsWith("danawa.com")) return "다나와";
  return host.replace(/^www\./, "");
}

/**
 * 상품의 구매 연결 링크. 판매 페이지 → 같은 모델의 가격 비교 페이지 → 검색 결과 순.
 * 검색 결과는 "이 상품 검색하기"로만 표시하고, 검색어는 브랜드 + 모델명 + 옵션이다.
 */
export function getProductLinks(product: Product, budget: PriceWindow | null = null): PurchaseLink[] {
  const links: PurchaseLink[] = [];
  const seller = getKakaoGiftUrl(product);
  if (seller) links.push({ type: "seller", url: seller, label: "판매 페이지 보기", site: "카카오 선물하기", budgetApplied: false, affiliate: false });
  const official = getOfficialUrl(product);
  if (official) links.push({ type: "seller", url: official, label: "공식몰 상품 페이지", site: siteNameOf(official), budgetApplied: false, affiliate: false });
  if (product.priceCompareUrl) {
    links.push({ type: "price-compare", url: product.priceCompareUrl, label: "이 모델 가격 비교", site: siteNameOf(product.priceCompareUrl), budgetApplied: false, affiliate: false });
  }
  links.push(getSearchLink(product.searchSite, product.searchKeyword, "이 상품 검색하기", budget));
  return links;
}

/** 선물 종류의 검색 링크: 검색어마다 하나씩 (예: 선크림, 립밤). 예산은 가격 필터가 확인된 검색처에만 넘긴다 */
export function getIdeaLinks(gift: Gift, budget: PriceWindow | null = null): PurchaseLink[] {
  return gift.searchTerms.map((term) => getSearchLink(gift.searchSite, term, `‘${term}’ 검색`, budget));
}

/** 선물 아이디어의 대표 연결 링크: 첫 검색어의 검색 결과 (찜·비교에서 사용) */
export function getIdeaLink(gift: Gift): PurchaseLink {
  return { ...getIdeaLinks(gift)[0], label: "이 종류 상품 찾기" };
}

/**
 * 카드의 대표 구매 연결. 정확한 상품을 확인한 경우(판매 페이지·같은 모델 가격 비교) 그 페이지를 먼저 쓰고,
 * 없으면 선물 종류 검색으로 연결한다. products는 예산과 겹치는 상품만, 확인된 상품이 앞에 오도록 정렬된 목록이다.
 */
export function getPrimaryLink(
  gift: Gift,
  products: Product[],
  budget: PriceWindow | null,
): { link: PurchaseLink; name: string; product: Product | null } {
  for (const product of products) {
    if (!isVerified(product)) continue;
    const exact = getProductLinks(product, budget).find((l) => l.type !== "search");
    if (exact) {
      return { link: exact, name: [product.brand, product.model, product.color].filter(Boolean).join(" "), product };
    }
  }
  const search = getIdeaLinks(gift, budget)[0];
  return { link: { ...search, label: `${search.site}에서 찾기` }, name: gift.name, product: null };
}

type PriceWindow = { min: number; max: number; label?: string };

/** 실제(단일) 가격이 예산 구간에 드는지: min 초과 ~ max 이하. 정확히 200,000원은 "10~20만원"이다 */
export function priceInBudget(price: number, budget: PriceWindow): boolean {
  return price > budget.min && price <= budget.max;
}

/**
 * 참고 가격 범위와 예산의 관계. 범위는 그 안의 모든 가격이 가능한 것으로 본다.
 * - fit: 범위 안의 모든 가격이 예산 안 (하한은 포함하지 않으므로 범위 최저가 > 예산 하한)
 *   예) 20~60만원 범위는 정확히 20만원이 "20만원 초과"에 들지 않으므로 fit이 아니다.
 * - partial: 예산과 겹치는 구간의 길이가 0보다 큼
 * - none: 겹치지 않거나 경계 한 점만 닿음 (예: 20~60만원 범위와 "10~20만원")
 * - 범위의 최저·최고가가 같으면 단일 가격으로 보고 priceInBudget 규칙을 따른다.
 */
export function rangeBudgetFit(range: PriceRange, budget: PriceWindow): BudgetFit {
  if (range.min === range.max) return priceInBudget(range.min, budget) ? "fit" : "none";
  if (range.min > budget.min && range.max <= budget.max) return "fit";
  const low = Math.max(range.min, budget.min);
  const high = Math.min(range.max, budget.max);
  return high > low ? "partial" : "none";
}

/** 상품의 예산 판정: 확인된 상품은 확인 가격(단일 가격), 예시 상품은 참고 가격 범위로 판정한다 */
export function productBudgetFit(product: Product, budget: PriceWindow): BudgetFit {
  if (isVerified(product)) return priceInBudget(product.price, budget) ? "fit" : "none";
  return rangeBudgetFit(product.priceRange, budget);
}

export function giftBudgetFit(gift: Gift, budget: PriceWindow): BudgetFit {
  return rangeBudgetFit({ min: gift.priceMin, max: gift.priceMax }, budget);
}

/** 참고 범위 중 예산과 겹치는 구간 문구 (예: "20만원 초과~30만원") */
function overlapText(range: PriceRange, budget: PriceWindow): string {
  const low = Math.max(range.min, budget.min);
  const high = Math.min(range.max, budget.max);
  const lowText = low === budget.min ? `${formatWon(low)} 초과` : formatWon(low);
  return `${lowText}~${formatWon(high)}`;
}

/** 예산 판정 설명. 배지(fit/partial)와 같은 판정에서 나온다 */
/** budgetWord: 대안처럼 사용자가 고르지 않은 예산으로 판정할 때는 "바꾼 예산" 등으로 바꿔 쓴다 */
export function budgetNoteFor(gift: Gift, budget: BudgetWindow, budgetWord = "선택한 예산"): string | null {
  const range = { min: gift.priceMin, max: gift.priceMax };
  const fit = rangeBudgetFit(range, budget);
  const giftRange = formatPrice(gift);
  if (fit === "fit") {
    return `참고 예산(${giftRange}) 전체가 ${budgetWord}(${budget.label}) 안에 있어요. 실제 가격은 제품마다 달라요.`;
  }
  if (fit === "partial") {
    return `참고 예산(${giftRange}) 중 ${overlapText(range, budget)} 구간만 ${budgetWord}(${budget.label})에 들어가요. 예산에 맞는 제품인지 가격을 확인해 주세요.`;
  }
  return null;
}

/** "20만원 초과" 구간의 최대 예산 입력 (만원 단위) */
export const MAX_BUDGET_BUDGET_ID = "over-20";
const MAX_BUDGET_LIMIT_MAN = 10000;

/**
 * 최대 예산 입력값(만원 단위 문자열)을 검사한다.
 * 빈 값은 "상한 없음"(value null), 20만원 이하·숫자가 아닌 값은 오류.
 */
export function parseMaxBudget(input: string): { value: number | null; error: string | null } {
  const text = input.trim().replace(/,/g, "");
  if (text === "") return { value: null, error: null };
  if (!/^\d+$/.test(text)) return { value: null, error: "숫자(만원 단위)만 입력해주세요." };
  const man = Number(text);
  const floor = BUDGETS.find((b) => b.id === MAX_BUDGET_BUDGET_ID)!.min / 10000;
  if (man <= floor) return { value: null, error: `${floor}만원보다 큰 금액을 입력해주세요.` };
  if (man > MAX_BUDGET_LIMIT_MAN) return { value: null, error: `${MAX_BUDGET_LIMIT_MAN.toLocaleString("ko-KR")}만원 이하로 입력해주세요.` };
  return { value: man * 10000, error: null };
}

/** 조건에서 실제로 쓸 예산 범위. 최대 예산은 "20만원 초과"를 골랐을 때만 반영한다 */
export function resolveBudget(conditions: Pick<Conditions, "budgetId" | "maxBudget">): BudgetWindow | null {
  const budget = BUDGETS.find((b) => b.id === conditions.budgetId);
  if (!budget) return null;
  const max = conditions.maxBudget;
  if (budget.id === MAX_BUDGET_BUDGET_ID && max !== null && Number.isFinite(max) && max > budget.min) {
    return { min: budget.min, max, label: `${formatWon(budget.min)} 초과~${formatWon(max)} 이하` };
  }
  return { min: budget.min, max: budget.max, label: budget.label };
}

function inCategory(gift: Gift, category: Category | null): boolean {
  return !category || gift.category === category;
}

/**
 * 관심사 조건: 고른 관심사가 없으면 제한하지 않고, 여러 개면 그중 하나 이상(OR)과 일치해야 한다.
 * 일치 여부는 선물 데이터의 interests 태그로만 판단한다.
 */
export function matchesInterests(gift: Gift, interests: readonly Interest[]): boolean {
  return interests.length === 0 || gift.interests.some((interest) => interests.includes(interest));
}

/**
 * 제외 조건을 통과하는지.
 * - 향 제품 제외: 향 있음(yes)과 향 불확실(unknown)을 모두 뺀다. 향 없음(no)이 확인된 선물만 통과한다.
 *   불확실한 선물은 기본 추천·대안에 넣지 않고 ‘향 여부 확인이 필요한 선물’(scentCheck)로 따로 보여준다.
 * - 사이즈 선택 없는 선물: 사이즈가 필요한(required) 선물만 뺀다. 불확실(unknown)은 남기고 ‘확인 필요’로 알린다.
 */
export function passesExclusions(gift: Gift, conditions: Pick<Conditions, "excludeScent" | "excludeSize">): boolean {
  if (conditions.excludeScent && gift.scent !== "no") return false;
  if (conditions.excludeSize && gift.size === "required") return false;
  return true;
}

/** 향 여부만 불확실해서 빠진 선물인지 (사이즈 제외 조건은 통과) */
function needsScentCheck(gift: Gift, conditions: Pick<Conditions, "excludeScent" | "excludeSize">): boolean {
  return conditions.excludeScent && gift.scent === "unknown" && !(conditions.excludeSize && gift.size === "required");
}

/** 향 없음이 근거와 함께 확인된 상품만 (선물 종류의 향 여부는 바꾸지 않는다) */
export function confirmedScentFreeProducts(products: Product[]): Product[] {
  return products.filter((product) => product.scent === "no" && Boolean(product.scentSource));
}

/** 사이즈나 향 취향을 알아야 고를 수 있는 선물 */
export function needsTaste(gift: Gift): boolean {
  return gift.scent === "yes" || gift.size === "required";
}

const UNSURE_TASTE_PENALTY = 6;

/** 관심사 문구. 하나면 "여행 관심사", 여러 개면 "여행·게임 중 하나 이상의 관심사" */
export function interestPhrase(interests: readonly Interest[]): string {
  return interests.length === 1 ? `${interests[0]} 관심사` : `${interests.join("·")} 중 하나 이상의 관심사`;
}

function scoreGift(gift: Gift, conditions: Conditions, budget: BudgetWindow | null, budgetWord?: string): Recommendation {
  const targetAge = conditions.age === ANY_AGE ? null : conditions.age;
  const matchedInterests = gift.interests.filter((i) => conditions.interests.includes(i));
  const relationOk = conditions.relation ? gift.relations.includes(conditions.relation) : false;
  const occasionOk = conditions.occasion ? gift.occasions.includes(conditions.occasion) : false;
  const ageFit = ageFitOf(gift, targetAge);
  const budgetFit = budget ? giftBudgetFit(gift, budget) : null;
  const tastePenalty = conditions.unsureTaste && needsTaste(gift);

  const rest =
    (relationOk ? 2 : 0) +
    (occasionOk ? 2 : 0) +
    (targetAge ? (ageFit === "match" ? 2 : ageFit === "common" ? 1 : 0) : 0) -
    (tastePenalty ? UNSURE_TASTE_PENALTY : 0);
  // 단서: 고른 단서 중 이 선물에 근거와 함께 연결된 것만. 단서를 고르지 않았으면 가중 점수를 쓰지 않는다
  const giftClues = gift.clues.filter((clue) => conditions.clues.includes(clue.id));
  const matchedClues = giftClues.map((clue) => clue.id);
  const weighted =
    conditions.clues.length > 0
      ? matchedClues.length * CLUE_WEIGHTS.clue +
        matchedInterests.length * CLUE_WEIGHTS.interest +
        (relationOk ? CLUE_WEIGHTS.relation : 0) +
        (occasionOk ? CLUE_WEIGHTS.occasion : 0) +
        (targetAge ? (ageFit === "match" ? 2 : ageFit === "common" ? 1 : 0) : 0) -
        (tastePenalty ? UNSURE_TASTE_PENALTY : 0)
      : null;
  const relevance: Relevance = { interests: matchedInterests.length, rest, weighted };

  const matchedConditions = [
    relationOk && conditions.relation,
    occasionOk && conditions.occasion,
    targetAge && ageFit === "match" && targetAge,
    ...matchedInterests.map((interest) => `관심사 ${interest}`),
  ].filter((value): value is string => Boolean(value));

  // 추천 근거: 선물 데이터의 태그(관심사·관계·목적·연령)로 확인되는 것만 쓴다
  const evidence: string[] = [];
  if (matchedInterests.length > 0) {
    evidence.push(`관심사 ${matchedInterests.join("·")}: 이 선물의 관심사 태그(${gift.interests.join("·")})와 일치해요.`);
  }
  if (relationOk) evidence.push(`관계: ${conditions.relation}에게 추천하는 선물로 분류돼 있어요.`);
  if (occasionOk) evidence.push(`목적: ${conditions.occasion} 선물로 분류돼 있어요.`);
  if (targetAge && ageFit === "match") evidence.push(`연령대: ${targetAge} 추천 선물로 분류돼 있어요.`);
  if (targetAge && ageFit === "common") evidence.push("연령대: 연령 구분 없이 추천하는 공통 선물이에요.");
  for (const id of matchedClues) evidence.push(`단서 ‘${CLUE_INDEX[id].label}’: 이 선물에 연결된 단서예요.`);

  const unmatchedConditions = [
    conditions.relation && !relationOk && `관계 ${conditions.relation}`,
    conditions.occasion && !occasionOk && `목적 ${conditions.occasion}`,
    targetAge && ageFit === "miss" && `연령대 ${targetAge}`,
  ].filter((value): value is string => Boolean(value));

  const cautions: string[] = [];
  if (tastePenalty) {
    cautions.push(
      gift.size === "required"
        ? "사이즈를 알아야 고를 수 있어 순위를 낮췄어요."
        : "향 취향을 알아야 고를 수 있어 순위를 낮췄어요.",
    );
  }
  if (conditions.excludeScent && gift.scent === "unknown") cautions.push("향이 있는지는 제품마다 달라요. 무향인지 구매 전 확인해 주세요.");
  if (conditions.excludeSize && gift.size === "unknown") cautions.push("사이즈 선택이 필요한지는 제품마다 달라요.");
  for (const clue of giftClues) if (clue.caution) cautions.push(clue.caution);

  const productRank = (product: Product) => {
    const ages = productAges(product, gift);
    return (
      (isVerified(product) ? 8 : 0) +
      (budget && productBudgetFit(product, budget) === "fit" ? 4 : 0) +
      (targetAge && ages?.includes(targetAge) ? 2 : 0) +
      (getKakaoGiftUrl(product) ? 1 : 0)
    );
  };
  const products = gift.products
    .filter((product) => !budget || productBudgetFit(product, budget) !== "none")
    .sort((a, b) => productRank(b) - productRank(a));
  const featuredProduct =
    products.find((product) => product.image && (!budget || productBudgetFit(product, budget) === "fit")) ?? null;

  // 이번 조건에서 추천한 이유: 실제로 일치한 것만, 맞춤 문구는 그 관계·목적이 일치할 때만
  const noteFor = (match: (note: ContextNote) => boolean) => gift.contextNotes.find(match)?.text;
  const fitReasons: string[] = [];
  if (relationOk) {
    const note = noteFor((n) => n.relation === conditions.relation && !n.occasion);
    fitReasons.push(`${conditions.relation}에게 추천하는 선물로 분류돼 있어요.${note ? ` ${note}` : ""}`);
  }
  if (occasionOk) {
    const note = noteFor((n) => n.occasion === conditions.occasion && !n.relation);
    fitReasons.push(`${conditions.occasion} 선물로 분류돼 있어요.${note ? ` ${note}` : ""}`);
  }
  if (matchedInterests.length > 0) fitReasons.push(`관심사 ${matchedInterests.join("·")}와 관련된 선물이에요.`);
  if (targetAge && ageFit === "match") fitReasons.push(`${targetAge} 추천 선물로 분류돼 있어요.`);
  const word = budgetWord ?? "선택한 예산";
  if (budgetFit === "fit") fitReasons.push(`참고 예산 전체가 ${word} 안에 있어요.`);
  else if (budgetFit === "partial") fitReasons.push(`참고 예산 일부가 ${word}과 겹쳐요.`);

  // 카드 앞면에 대표 제품(사진·모델·가격)을 보여주면 구매 버튼도 같은 상품으로 연결한다.
  // (예: 3만원 이하 무선 마우스는 M171 블루 사진을 보여주므로 버튼도 M171 페이지. 같은 예산의 M185로 보내지 않는다)
  const primary = featuredProduct
    ? getPrimaryLink(gift, [featuredProduct, ...products.filter((product) => product !== featuredProduct)], budget)
    : getPrimaryLink(gift, products, budget);

  return {
    gift,
    score: relevance.interests * 100 + relevance.rest + gift.popularity / 100,
    relevance,
    reason: gift.reason,
    fitReasons,
    evidence,
    unmatchedConditions,
    budgetNote: budget ? budgetNoteFor(gift, budget, budgetWord) : null,
    matchedConditions,
    matchedInterests,
    budgetFit,
    products,
    featuredProduct,
    ageFit,
    primaryLink: primary.link,
    primaryLinkName: primary.name,
    searchLinks: getIdeaLinks(gift, budget),
    scentFreeProducts: confirmedScentFreeProducts(products),
    cautions,
    matchedClues,
    // 여러 단서가 일치해도 카드에는 한 문장만 (고른 단서의 사전 순서상 첫 단서)
    clueReason: giftClues[0]?.reason ?? null,
  };
}

/** 소분류마다 하나씩 먼저 두고, 남은 항목은 원래 순서대로 뒤에 둔다 (같은 관련성 그룹 안에서만 쓴다) */
function diversify(items: Recommendation[]): Recommendation[] {
  const seen = new Set<string>();
  const firsts: Recommendation[] = [];
  const rest: Recommendation[] = [];
  for (const item of items) {
    const key = `${item.gift.category}/${item.gift.subcategory}`;
    if (seen.has(key)) {
      rest.push(item);
    } else {
      seen.add(key);
      firsts.push(item);
    }
  }
  return [...firsts, ...rest];
}

/**
 * 정렬 단계 (앞 단계가 우선):
 * 1) (대안에서만) 연령대가 맞거나 공통인 선물 → 연령대가 다른 선물 (따로 구분해 뒤에 둔다)
 * 2) 예산 전체 적합(fit) → 일부만 적합(partial)
 * 3) 관심사 일치 개수 많은 순
 * 4) 관계·목적·연령대·취향 점수 높은 순
 *    (단서를 하나 이상 골랐으면 3·4 대신 가중 점수 높은 순: 단서 +5, 관심사 +3, 관계 +2, 목적 +1, 연령대·취향은 기존 값.
 *     단서를 고르지 않으면 기존 3·4를 그대로 써서 결과가 바뀌지 않는다)
 * 위 단계가 모두 같은 "동등한 관련성 그룹" 안에서만 인기도 → id 순으로 놓고 소분류를 섞는다.
 * id까지 비교하므로 같은 입력이면 항상 같은 순서가 나온다.
 */
function tierOf(item: Recommendation, separateAgeMiss: boolean): number[] {
  const head = [separateAgeMiss && item.ageFit === "miss" ? 1 : 0, item.budgetFit === "partial" ? 1 : 0];
  // 단서를 골랐으면 같은 예산 적합도 안에서 가중 점수(단서·관심사·관계·목적·연령대·취향)로 정렬한다.
  // 관심사는 가중 점수 안에서만 세고 별도 단계로 다시 비교하지 않는다.
  if (item.relevance.weighted !== null) return [...head, -item.relevance.weighted];
  return [...head, -item.relevance.interests, -item.relevance.rest];
}

function compareTier(a: number[], b: number[]): number {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
  return 0;
}

export function orderRecommendations(items: Recommendation[], separateAgeMiss = false): Recommendation[] {
  const sorted = [...items].sort(
    (a, b) =>
      compareTier(tierOf(a, separateAgeMiss), tierOf(b, separateAgeMiss)) ||
      b.gift.popularity - a.gift.popularity ||
      (a.gift.id < b.gift.id ? -1 : a.gift.id > b.gift.id ? 1 : 0),
  );
  const out: Recommendation[] = [];
  let group: Recommendation[] = [];
  for (const item of sorted) {
    if (group.length > 0 && compareTier(tierOf(group[0], separateAgeMiss), tierOf(item, separateAgeMiss)) !== 0) {
      out.push(...diversify(group));
      group = [];
    }
    group.push(item);
  }
  out.push(...diversify(group));
  return out;
}

/**
 * 예산을 한 단계 넓히는 제안.
 * - "20만원 초과"에 최대 예산을 넣었다면: 최대 예산을 지운다 (최대 예산 초과 범위)
 * - 그 외: 바로 위 구간으로 바꾼다. 마지막 구간이면 없음
 */
export function getBudgetStep(conditions: Pick<Conditions, "budgetId" | "maxBudget">): BudgetStep | null {
  const current = resolveBudget(conditions);
  if (!current) return null;
  if (conditions.budgetId === MAX_BUDGET_BUDGET_ID && current.max !== Number.POSITIVE_INFINITY) {
    return {
      action: "최대 예산 없이 보기",
      window: { min: current.max, max: Number.POSITIVE_INFINITY, label: `${formatWon(current.max)} 초과` },
      patch: { maxBudget: null },
    };
  }
  const index = BUDGETS.findIndex((b) => b.id === conditions.budgetId);
  const next = index >= 0 && index < BUDGETS.length - 1 ? BUDGETS[index + 1] : null;
  if (!next) return null;
  return {
    action: `예산을 ${withRo(next.label)} 바꾸기`,
    window: { min: next.min, max: next.max, label: next.label },
    patch: { budgetId: next.id, maxBudget: null },
  };
}

function exclusionLabels(conditions: Conditions): string[] {
  return [conditions.excludeScent && "향 제품 제외", conditions.excludeSize && "사이즈 선택 없는 선물"].filter(
    (value): value is string => Boolean(value),
  );
}

/**
 * 1) 카테고리·제외 조건으로 거르고, 예산과 겹치지 않는 후보(경계 한 점만 닿는 경우 포함)는 뺀다.
 * 2) 관심사를 골랐다면 그중 하나 이상과 일치하는 선물만 남긴다 (OR). 고르지 않았으면 제한하지 않는다.
 *    "취향을 잘 모르겠어요"는 순서만 바꾸고 카테고리·관심사 조건은 그대로 둔다.
 * 3) 걸러낸 뒤 정렬한다: 예산 fit → partial, 그 안에서 관심사 일치 수 → 관계·목적·연령대 점수. (orderRecommendations)
 * 4) 연령대가 맞지 않는 후보는 "다른 연령대"로 따로 둔다.
 * 5) 기본 추천이 MIN_RESULTS보다 적으면 조건 하나만 바꾼 대안(예산 상향·예산 하향·다른 카테고리)을 별도로 만든다.
 *    대안도 관심사·제외 조건은 유지한다. 관심사와 무관한 선물로 기본 추천을 채우지 않는다.
 */
export function getRecommendations(conditions: Conditions, count = 6): RecommendationResult {
  const budget = resolveBudget(conditions);
  const category = conditions.category === ANY_CATEGORY ? null : conditions.category;
  const interests = conditions.interests;
  const targetAge = conditions.age === ANY_AGE ? null : conditions.age;

  const categoryPool = GIFTS.filter((gift) => inCategory(gift, category));
  // 제외 조건으로 빠진 수: 카테고리·예산·관심사는 맞아 제외 조건이 없었다면 후보였을 선물만 센다
  const relevant = categoryPool.filter(
    (gift) => (!budget || giftBudgetFit(gift, budget) !== "none") && matchesInterests(gift, interests),
  );
  const scentOut = (g: Gift) => conditions.excludeScent && g.scent !== "no";
  const removedByScent = relevant.filter(scentOut).length;
  const scentUnknown = relevant.filter((g) => needsScentCheck(g, conditions)).length;
  const removedBySize = conditions.excludeSize ? relevant.filter((g) => g.size === "required" && !scentOut(g)).length : 0;
  const filtered = categoryPool.filter((gift) => passesExclusions(gift, conditions));
  const inBudget = filtered.filter((gift) => !budget || giftBudgetFit(gift, budget) !== "none");
  const pool = inBudget.filter((gift) => matchesInterests(gift, interests));

  const ranked = pool.map((gift) => scoreGift(gift, conditions, budget));
  const primaryAll = orderRecommendations(ranked.filter((item) => item.ageFit !== "miss"));
  const otherAgesAll = orderRecommendations(ranked.filter((item) => item.ageFit === "miss"));
  const primary = primaryAll.slice(0, count);
  const otherAges = otherAgesAll.slice(0, Math.max(count - primary.length, 0));
  // 향 여부 확인이 필요한 선물: 향만 불확실하고 나머지 기준(카테고리·예산·관심사·사이즈 제외)은 기본 추천과 같음
  const scentCheckAll = orderRecommendations(
    relevant.filter((gift) => needsScentCheck(gift, conditions)).map((gift) => scoreGift(gift, conditions, budget)),
    true,
  );

  // 예산 변경 제안: 바꾼 예산에서 (카테고리·관심사·제외 조건을 유지한 채) 새 후보가 실제로 생길 때만
  const step = getBudgetStep(conditions);
  const widePool =
    budget && step
      ? filtered.filter(
          (gift) =>
            matchesInterests(gift, interests) &&
            giftBudgetFit(gift, budget) === "none" &&
            giftBudgetFit(gift, step.window) !== "none",
        )
      : [];
  const budgetStep: BudgetStep | null = step && widePool.length > 0 ? { ...step, newCandidates: widePool.length } : null;

  const alternatives: Alternative[] = [];
  if (primaryAll.length < MIN_RESULTS) {
    const shown = new Set(ranked.map((item) => item.gift.id));
    const interestKept = interests.length > 0 ? [`관심사 ${interests.join("·")} (하나 이상 일치)`] : [];
    const ageNote = (items: Recommendation[]) => Boolean(targetAge) && items.some((item) => item.ageFit === "miss");
    const ageText = (relaxesAge: boolean) =>
      relaxesAge ? ` 일부는 추천 데이터에 ${targetAge} 추천 연령으로 등록되지 않은 선물이에요(연령대 조건도 완화).` : "";
    const ageChanged = (relaxesAge: boolean) => (relaxesAge ? [`연령대 ${targetAge} 데이터 미일치 선물 포함`] : []);
    const categoryKept = category ? [`카테고리 ${category}`] : [];

    if (budget && budgetStep) {
      const wide = budgetStep.window;
      const all = orderRecommendations(
        widePool.filter((gift) => !shown.has(gift.id)).map((gift) => scoreGift(gift, conditions, wide, "바꾼 예산")),
        true,
      );
      const items = all.slice(0, WIDEN_COUNT);
      if (items.length > 0) {
        const relaxesAge = ageNote(items);
        alternatives.push({
          id: "wider-budget",
          label: `예산을 바꾸면 (${wide.label})`,
          description: `선택한 예산(${budget.label})을 넘는 선물이에요. 예산만 ${withRo(wide.label)} 바꾸고 나머지 조건은 유지했어요.${ageText(relaxesAge)}`,
          changed: [`예산 ${budget.label} → ${wide.label}`, ...ageChanged(relaxesAge)],
          kept: [...categoryKept, ...interestKept, ...exclusionLabels(conditions)],
          relaxesAge,
          items,
          total: all.length,
        });
      }
    }

    // 더 낮은 예산: 현재 예산과 겹치지 않고 아래 구간과 겹치는 후보. 여러 구간에 걸친 선물은 가장 가까운 구간에 한 번만 넣는다
    if (budget) {
      const index = BUDGETS.findIndex((b) => b.id === conditions.budgetId);
      const lowerBudgets = BUDGETS.slice(0, Math.max(index, 0)).reverse();
      const base = filtered.filter(
        (gift) => matchesInterests(gift, interests) && giftBudgetFit(gift, budget) === "none" && !shown.has(gift.id),
      );
      const assigned = new Map<string, Budget>();
      const budgetOptions: LowerBudgetOption[] = [];
      for (const lower of lowerBudgets) {
        const candidates = base.filter((gift) => giftBudgetFit(gift, lower) !== "none");
        if (candidates.length === 0) continue;
        budgetOptions.push({
          budgetId: lower.id,
          label: lower.label,
          count: candidates.length,
          otherAgeCount: candidates.filter((gift) => ageFitOf(gift, targetAge) === "miss").length,
          patch: { budgetId: lower.id, maxBudget: null },
        });
        for (const gift of candidates) if (!assigned.has(gift.id)) assigned.set(gift.id, lower);
      }
      const all = orderRecommendations(
        base
          .filter((gift) => assigned.has(gift.id))
          .map((gift) => {
            const lower = assigned.get(gift.id)!;
            return scoreGift(gift, conditions, { min: lower.min, max: lower.max, label: lower.label }, "바꾼 예산");
          }),
        true,
      );
      const items = all.slice(0, WIDEN_COUNT);
      if (items.length > 0) {
        const relaxesAge = ageNote(items);
        alternatives.push({
          id: "lower-budget",
          label: "더 낮은 예산에서 찾은 선물",
          description: `선택한 예산(${budget.label})보다 참고 예산이 낮은 선물이에요. 예산만 낮췄고 나머지 조건은 유지했어요. 아래 버튼을 눌러야 예산이 바뀌어요.${ageText(relaxesAge)}`,
          changed: [`예산 ${budget.label} → 더 낮은 예산`, ...ageChanged(relaxesAge)],
          kept: [...categoryKept, ...interestKept, ...exclusionLabels(conditions)],
          relaxesAge,
          items,
          total: all.length,
          budgetOptions,
        });
      }
    }

    if (category) {
      const otherPool = GIFTS.filter(
        (gift) =>
          gift.category !== category &&
          passesExclusions(gift, conditions) &&
          (!budget || giftBudgetFit(gift, budget) !== "none") &&
          matchesInterests(gift, interests) &&
          !shown.has(gift.id),
      );
      const all = orderRecommendations(
        otherPool.map((gift) => scoreGift(gift, conditions, budget)),
        true,
      );
      const items = all.slice(0, WIDEN_COUNT);
      if (items.length > 0) {
        const relaxesAge = ageNote(items);
        alternatives.push({
          id: "other-category",
          label: "다른 카테고리에서 보기",
          description: `카테고리만 ${category}에서 다른 카테고리로 바꿔 찾은 선물이에요.${ageText(relaxesAge)}`,
          changed: [`카테고리 ${category} → 다른 카테고리`, ...ageChanged(relaxesAge)],
          kept: [...(budget ? [`예산 ${budget.label}`] : []), ...interestKept, ...exclusionLabels(conditions)],
          relaxesAge,
          items,
          total: all.length,
        });
      }
    }
  }

  // 카테고리별 기본 추천 후보 수: 선택한 카테고리와 무관하게 같은 기준(예산·관심사·연령대·제외)으로 센다
  const countPool = GIFTS.filter(
    (gift) =>
      passesExclusions(gift, conditions) &&
      (!budget || giftBudgetFit(gift, budget) !== "none") &&
      matchesInterests(gift, interests) &&
      ageFitOf(gift, targetAge) !== "miss",
  );
  const categoryCounts = Object.fromEntries(
    CATEGORIES.map((c) => [c, countPool.filter((gift) => gift.category === c).length]),
  ) as Record<Category, number>;

  return {
    primary,
    primaryTotal: primaryAll.length,
    otherAges,
    otherAgesTotal: otherAgesAll.length,
    scentCheck: scentCheckAll.slice(0, count),
    scentCheckTotal: scentCheckAll.length,
    alternatives,
    budget,
    budgetStep,
    categoryCounts,
    unmatchedClues: conditions.clues.filter((id) => !ranked.some((item) => item.matchedClues.includes(id))),
    diagnostics: {
      inCategory: categoryPool.length,
      removedByScent,
      scentUnknown,
      removedBySize,
      outOfBudget: filtered.length - inBudget.length,
      removedByInterest: inBudget.length - pool.length,
    },
  };
}

/** 찜·비교에서 쓰는, 현재 검색 조건 기준의 설명 */
export type ConditionCheck = {
  /** 이 조건에서 계산한 추천 정보 (추천 이유·예산 판정·구매 연결) */
  recommendation: Recommendation;
  /** 현재 조건에서 기본 추천에 들지 못하는 이유 (없으면 빈 배열) */
  mismatches: string[];
};

/**
 * 찜한 선물을 현재 검색 조건(결과 카테고리 필터 포함)에 비춰 설명한다. 기본 추천과 같은 규칙을 쓴다.
 * 맞는 점은 recommendation.fitReasons, 기본 추천에서 빠지는 이유는 mismatches에 담는다.
 */
export function checkAgainstConditions(gift: Gift, conditions: Conditions): ConditionCheck {
  const budget = resolveBudget(conditions);
  const category = conditions.category === ANY_CATEGORY ? null : conditions.category;
  const targetAge = conditions.age === ANY_AGE ? null : conditions.age;
  const mismatches: string[] = [];
  if (category && gift.category !== category) mismatches.push(`카테고리가 ${category}가 아니에요.`);
  if (budget && giftBudgetFit(gift, budget) === "none") mismatches.push(`참고 예산(${formatPrice(gift)})이 선택한 예산(${budget.label}) 밖이에요.`);
  if (!matchesInterests(gift, conditions.interests)) mismatches.push(`선택한 관심사(${conditions.interests.join("·")})와 일치하지 않아요.`);
  if (conditions.excludeScent && gift.scent === "yes") mismatches.push("향이 있는 선물이라 ‘향 제품 제외’에 해당해요.");
  if (conditions.excludeScent && gift.scent === "unknown") mismatches.push("향 여부가 확인되지 않아 ‘향 제품 제외’ 중에는 기본 추천에서 빠져요.");
  if (conditions.excludeSize && gift.size === "required") mismatches.push("사이즈 선택이 필요해 ‘사이즈 선택 없는 선물’에 해당해요.");
  if (targetAge && ageFitOf(gift, targetAge) === "miss") mismatches.push(`${targetAge} 추천 연령으로 등록되지 않은 선물이에요.`);
  const recommendation = scoreGift(gift, conditions, budget);
  return { recommendation, mismatches };
}

export type Shortage = {
  headline: string;
  reasons: string[];
};

/**
 * 기본 추천이 부족할 때의 안내 문구. 실제로 지킨 조건(카테고리·예산·관심사·연령대·제외)만 언급하고,
 * 관계·목적처럼 순서에만 반영한 조건을 "맞는다"고 말하지 않는다.
 * 후보가 없을 때는 그런 선물이 없다고 단정하지 않고 "현재 등록된 선물" 범위의 한계로 설명한다. 부족하지 않으면 null.
 */
export function describeShortage(conditions: Conditions, result: RecommendationResult): Shortage | null {
  if (result.primaryTotal >= MIN_RESULTS) return null;
  const { diagnostics: d, budget } = result;
  const category = conditions.category === ANY_CATEGORY ? null : conditions.category;
  const targetAge = conditions.age === ANY_AGE ? null : conditions.age;
  const interests = conditions.interests;
  const hard = [
    category && "카테고리",
    budget && "예산",
    interests.length > 0 && "관심사",
    targetAge && "연령대",
    (conditions.excludeScent || conditions.excludeSize) && "제외",
  ].filter((value): value is string => Boolean(value));
  const hardText = hard.length > 0 ? `${hard.join("·")} 조건` : "선택한 조건";
  const total = result.primaryTotal + result.otherAgesTotal;

  let headline: string;
  if (total === 0 && interests.length > 0 && d.removedByInterest > 0) {
    const scope = [budget && `${budget.label} 예산`, category && `${category} 카테고리`].filter(Boolean).join("·");
    headline = `현재 등록된 선물 중 ${scope ? `${scope}에서 ` : ""}${interestPhrase(interests)}에 맞는 아이디어가 없어요.`;
  } else if (total === 0) {
    headline = `현재 등록된 선물 중 ${hardText}에 맞는 아이디어가 없어요.`;
  } else if (result.primaryTotal === 0) {
    headline = `현재 등록된 선물 중 ${targetAge} 추천 연령으로 등록된 아이디어가 없어서, 같은 기준의 다른 연령대 선물만 보여드려요.`;
  } else {
    headline = `현재 등록된 선물 중 ${hardText}에 맞는 기본 추천은 ${result.primaryTotal}개예요.`;
  }

  const scentKnown = d.removedByScent - d.scentUnknown;
  const reasons = [
    scentKnown > 0 && `‘향 제품 제외’로 향이 있는 선물 ${scentKnown}개가 빠졌어요.`,
    d.scentUnknown > 0 && `향 여부를 확인하지 못한 ${d.scentUnknown}개는 아래 ‘향 여부 확인이 필요한 선물’에 따로 모았어요.`,
    d.removedBySize > 0 && `‘사이즈 선택 없는 선물’로 ${d.removedBySize}개가 빠졌어요.`,
    d.outOfBudget > 0 &&
      budget &&
      `${category ? `${category} 카테고리에서 ` : ""}${d.outOfBudget}개는 참고 예산이 ${budget.label} 밖이에요.`,
    d.removedByInterest > 0 &&
      `예산 안 후보 중 ${d.removedByInterest}개는 추천 데이터의 관심사 태그가 선택한 관심사(${interests.join("·")})와 일치하지 않아 기본 추천에서 뺐어요.`,
  ].filter((value): value is string => Boolean(value));

  return { headline, reasons };
}

/**
 * 결과 상단의 ‘선택할 때 참고하세요’ 안내 (최대 2문장, 카드마다 반복하지 않음).
 * 금액 통계·건강 효과·사회적 관행을 단정하지 않고, 확인할 점만 안내한다.
 * 1) 관계별 안내 2) 결과에 사이즈가 필요한 선물이 있으면 사이즈 안내 3) 향 제품이 있으면 향 안내 순으로 고른다.
 */
const RELATION_TIPS: Partial<Record<Relation, string>> = {
  직장동료: "받는 분이 부담스럽지 않은 가격대인지, 어떻게 전달할지도 함께 생각해 보세요.",
  부모님: "평소 필요하다고 하셨던 물건인지, 쓰기 편한지, 취향에 맞는지 먼저 확인해 보세요.",
  선생님: "학교·기관마다 선물 관련 규정이 있을 수 있으니 미리 확인해 보세요.",
};

export function getSelectionTips(conditions: Conditions, result: RecommendationResult): string[] {
  const tips: string[] = [];
  const relationTip = conditions.relation ? RELATION_TIPS[conditions.relation] : undefined;
  if (relationTip) tips.push(relationTip);
  const shown = [...result.primary, ...result.otherAges];
  if (shown.some((item) => item.gift.size === "required")) {
    tips.push("옷·신발·반지처럼 사이즈가 필요한 선물은 사이즈와 교환 가능 여부를 확인하세요.");
  }
  if (!conditions.excludeScent && shown.some((item) => item.gift.scent !== "no")) {
    tips.push("향이 있을 수 있는 선물은 향 취향을 모르면 신중하게 고르세요. ‘향 제품 제외’로 뺄 수 있어요.");
  }
  if (tips.length === 0) tips.push("받는 분이 이미 가지고 있는 물건인지 확인해 보세요.");
  return tips.slice(0, 2);
}

/**
 * 처음 둘러보기 좋은 기본 선물 아이디어 (판매량·인기 순위가 아님).
 * popularity는 사이트에서 정한 기본 정렬 가중치다.
 */
export const FEATURED_GIFTS: Gift[] = [...GIFTS]
  .sort((a, b) => b.popularity - a.popularity)
  .slice(0, 4);
