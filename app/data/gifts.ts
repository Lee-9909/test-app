import { KAKAO_PRODUCTS } from "./kakao-products";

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

export type Budget = {
  id: string;
  label: string;
  min: number;
  max: number;
};

export const BUDGETS: Budget[] = [
  { id: "under-3", label: "3만원 이하", min: 0, max: 30000 },
  { id: "3-5", label: "3~5만원", min: 30000, max: 50000 },
  { id: "5-10", label: "5~10만원", min: 50000, max: 100000 },
  { id: "10-20", label: "10~20만원", min: 100000, max: 200000 },
  { id: "over-20", label: "20만원 이상", min: 200000, max: Number.POSITIVE_INFINITY },
];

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

export type Gift = {
  id: string;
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
  reason: string;
  detail: string;
  popularity: number;
  /** 대표 사진. 없으면 이모지 카드로 표시 */
  image?: string;
  /** 가격 비교 검색어 (대표 제품이 없을 때 사용) */
  searchKeyword: string;
  /** 이름·문구 각인이나 주문 제작이 가능한 선물 (카테고리가 아니라 태그로만 표시) */
  custom?: boolean;
  /** 비슷한 상품을 찾아볼 만한 곳 (참고용 안내, 링크 아님) */
  findAt?: string;
  products: Product[];
};

export type PriceRange = {
  min: number;
  max: number;
};

export type Product = {
  brand: string;
  model: string;
  /** 색상 (색상만 다른 같은 모델은 한 종류로 센다) */
  color?: string;
  /** 대표 가격. 확인한 상품이면 확인 당시 가격, 아니면 참고용 예시 값 */
  price: number;
  /** 가격비교 사이트에서 검색할 때 쓰는 키워드 */
  searchKeyword: string;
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
  /** 직접 확인한 날짜 (YYYY-MM-DD). 있으면 확인된 상품, 없으면 예시 상품 */
  checkedAt?: string;
  /** 직접 확인한 카카오 선물하기 상품 링크 (https://gift.kakao.com/...) */
  kakaoGiftUrl?: string;
};

// 대표 가격만 적어두면 가격대·검색 키워드는 자동으로 만들어진다
export type ProductSeed = Omit<Product, "searchKeyword" | "priceRange"> &
  Partial<Pick<Product, "searchKeyword" | "priceRange">>;

/** 카카오 선물하기에서 직접 확인한 상품 (kakao-products.ts에 입력) */
export type KakaoProductSeed = ProductSeed & {
  /** 연결할 선물 종류의 id (gifts.ts의 BASE_GIFTS 참고, 예: "tumbler") */
  giftId: string;
  kakaoGiftUrl: string;
  checkedAt: string;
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

type GiftSeed = Omit<Gift, "image" | "products" | "popularity" | "searchKeyword"> & {
  popularity?: number;
  searchKeyword?: string;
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
    interests: ["음악", "IT", "운동"],
    relations: ["연인", "친구", "형제자매"],
    occasions: ["생일", "기념일", "졸업", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "매일 들고 다니며 쓰는 물건이라 받을 때마다 선물한 사람이 떠올라요.",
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
    interests: ["뷰티", "패션"],
    relations: ["연인", "친구"],
    occasions: ["생일", "기념일", "크리스마스"],
    ages: ["20대", "30대", "40대"],
    reason: "나만의 향을 선물하는 건 특별한 날을 오래 기억하게 해줘요.",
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
    interests: ["운동", "여행", "요리"],
    relations: ["직장동료", "친구", "선생님", "형제자매"],
    occasions: ["감사", "생일", "졸업"],
    ages: ["10대", "20대", "30대", "40대", "50대"],
    reason: "부담 없는 가격에 실용성이 높아 누구에게나 무난한 선물이에요.",
    detail: "보온·보냉 성능과 세척 편의성을 확인하세요. 이니셜 각인을 넣으면 더 특별해져요.",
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
    interests: ["운동", "패션", "여행"],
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
    interests: ["독서", "여행", "요리"],
    relations: ["선생님", "친구", "직장동료", "부모님"],
    occasions: ["감사", "졸업", "생일"],
    ages: ["10대", "20대", "30대", "40대", "50대", "60대 이상"],
    reason: "짧은 손편지를 함께 넣으면 가격 이상의 마음이 전해져요.",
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
    interests: ["뷰티", "요리"],
    relations: ["직장동료", "친구", "부모님", "선생님"],
    occasions: ["집들이", "감사", "크리스마스"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "공간을 기분 좋은 향으로 채워 주는, 집들이 선물의 정석이에요.",
    detail: "은은한 우디·코튼 계열이 호불호가 적어요. 고급스러운 병 디자인을 고르면 좋아요.",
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
    interests: ["IT", "게임"],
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
    interests: ["요리", "독서"],
    relations: ["부모님", "직장동료", "선생님", "친구"],
    occasions: ["집들이", "감사", "생일"],
    ages: ["20대", "30대", "40대", "50대", "60대 이상"],
    reason: "여유로운 커피 한 잔의 시간을 선물할 수 있어요.",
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
    interests: ["게임", "IT"],
    relations: ["친구", "형제자매"],
    occasions: ["생일", "졸업", "크리스마스"],
    ages: ["10대", "20대"],
    reason: "원하는 게임을 직접 고를 수 있어 실패 없는 선물이에요.",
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
    interests: ["운동", "여행"],
    relations: ["부모님", "선생님"],
    occasions: ["감사", "생일", "기념일"],
    ages: ["40대", "50대", "60대 이상"],
    reason: "늘 고생하시는 분께 건강과 휴식을 함께 선물할 수 있어요.",
    detail: "무선 충전식이 사용하기 편해요. 온열 기능이 있으면 만족도가 더 높아요.",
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
    detail: "사회 초년생 졸업 선물로 특히 인기가 많아요. 이니셜 각인 서비스를 활용해 보세요.",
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
    reason: "가볍게 마음을 전하기 좋고, 누구나 부담 없이 쓸 수 있어요.",
    detail: "향이 강하지 않은 제품이 무난해요. 예쁜 포장 세트를 고르면 선물 느낌이 살아나요.",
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
    interests: ["여행", "패션", "뷰티"],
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
    reason: "건강 관리와 알림 확인을 한 번에 할 수 있는 특별한 선물이에요.",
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
    reason: "한 벌로 겨울 내내 입을 수 있어 특별한 날에 마음먹고 하기 좋은 선물이에요.",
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
    interests: ["패션", "운동"],
    relations: ["친구", "형제자매", "연인"],
    occasions: ["생일", "졸업", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "편하게 자주 입는 옷이라 실용적이고, 좋아하는 브랜드면 만족도가 높아요.",
    detail: "넉넉한 핏을 좋아하는지 확인하세요. 기모 여부에 따라 입는 계절이 달라져요.",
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
    reason: "함께하는 시간을 떠올리게 하는 커플 아이템이에요.",
    detail: "면·모달 소재가 편해요. 세탁 후 줄어드는지 후기를 확인해 보세요.",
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
    reason: "매일 들고 다니는 가방이라 특별한 날의 선물로 오래 기억돼요.",
    detail: "노트북·서류가 들어가는지, 어깨끈 길이를 조절할 수 있는지 확인해 보세요.",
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
    interests: ["패션", "여행"],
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
    interests: ["패션", "여행"],
    relations: ["친구", "형제자매", "연인"],
    occasions: ["졸업", "생일"],
    ages: ["10대", "20대", "30대"],
    reason: "등하교·출퇴근에 매일 쓰는 가방이라 새 출발 선물로 잘 어울려요.",
    detail: "노트북 수납 칸과 무게를 확인하세요.",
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
    interests: ["패션", "독서"],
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
    interests: ["패션", "뷰티"],
    relations: ["연인"],
    occasions: ["기념일", "생일", "크리스마스"],
    ages: ["20대", "30대"],
    reason: "늘 몸에 지니는 액세서리라 기념일 선물로 의미가 커요.",
    detail: "반지는 호수를, 목걸이는 길이를 확인하세요. 금속 알레르기가 있으면 소재를 꼭 살펴보세요.",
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
    interests: ["패션", "운동"],
    relations: ["친구", "형제자매"],
    occasions: ["생일", "크리스마스"],
    ages: ["10대", "20대", "30대"],
    reason: "평소 스타일에 쉽게 더할 수 있는 부담 없는 패션 아이템이에요.",
    detail: "사이즈 조절 가능 여부를 확인하세요.",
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
    reason: "졸업·취업처럼 새 출발을 축하할 때 의미 있는 선물이에요.",
    detail: "손목 둘레와 줄 소재(가죽·메탈)를 확인하세요. 각인 서비스가 있으면 더 특별해요.",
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
    interests: ["뷰티", "패션"],
    relations: ["연인"],
    occasions: ["기념일", "생일"],
    ages: ["20대", "30대", "40대"],
    reason: "특별한 날 마음먹고 하는 향수 선물로, 오래 쓰는 큰 용량이에요.",
    detail: "평소 쓰는 향을 알고 있을 때 고르면 실패가 적어요.",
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
    reason: "평소 직접 사기엔 망설여지는 고급 크림을 선물로 드리기 좋아요.",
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
    interests: ["뷰티", "운동"],
    relations: ["친구", "직장동료", "형제자매"],
    occasions: ["생일", "감사"],
    ages: ["10대", "20대", "30대"],
    reason: "매일 바르는 필수품이라 가볍게 주고받기 좋아요.",
    detail: "백탁이 적은 제품, 무향 립밤이 무난해요.",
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
    interests: ["뷰티", "패션"],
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
    interests: ["뷰티", "IT"],
    relations: ["연인", "부모님", "형제자매"],
    occasions: ["생일", "기념일", "크리스마스"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "매일 쓰는 드라이어를 바꾸면 머리 말리는 시간이 확 줄어요.",
    detail: "무게와 소음, 함께 들어 있는 노즐 구성을 확인하세요.",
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
    interests: ["뷰티"],
    relations: ["친구", "직장동료", "연인"],
    occasions: ["집들이", "크리스마스", "감사"],
    ages: ["20대", "30대", "40대"],
    reason: "불을 붙이지 않는 캔들 워머와 함께면 안전하게 향을 즐길 수 있어요.",
    detail: "은은한 향과 무드 조명 기능이 있는 워머를 고르면 인테리어 효과도 있어요.",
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
    reason: "새 집의 식탁을 채워 주는, 오래 쓰는 집들이 선물이에요.",
    detail: "식기세척기·전자레인지 사용 가능 여부를 확인하세요.",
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
    reason: "주방에 두기만 해도 분위기가 살아나는, 새 집에 어울리는 소형 가전이에요.",
    detail: "전압(220V)과 정격 용량을 확인하고, 주방 색감에 맞는 색을 고르세요.",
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
    interests: ["IT", "독서"],
    relations: ["친구", "연인", "형제자매"],
    occasions: ["집들이", "생일", "크리스마스"],
    ages: ["10대", "20대", "30대", "40대"],
    reason: "방 분위기를 바로 바꿔 주는, 자취방·새 집에 잘 어울리는 선물이에요.",
    detail: "밝기·색온도 조절과 충전식 여부를 확인하세요.",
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
    interests: ["독서"],
    relations: ["부모님", "형제자매", "친구"],
    occasions: ["집들이"],
    ages: ["30대", "40대", "50대"],
    reason: "거실이나 침대 옆에 두고 오래 쓰는 가구라 집들이 선물로 존재감이 있어요.",
    detail: "놓을 공간의 크기와 집 인테리어 톤을 먼저 물어보세요.",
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
    reason: "매일 밤 쓰는 침구를 바꾸면 잠자리 만족도가 크게 달라져요.",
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
    interests: ["여행", "IT"],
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
    interests: ["운동"],
    relations: ["부모님", "선생님", "직장동료"],
    occasions: ["감사", "생일"],
    ages: ["40대", "50대", "60대 이상"],
    reason: "건강을 챙겨 드리고 싶은 마음을 전하기 좋은 감사 선물이에요.",
    detail: "복용 중인 약이 있다면 성분을 확인하세요. 스틱형이 먹기 편해요.",
  },
  {
    id: "foot-massager",
    name: "발 마사지기",
    emoji: "🦶",
    category: "건강",
    subcategory: "마사지",
    priceMin: 100000,
    priceMax: 300000,
    interests: ["운동"],
    relations: ["부모님"],
    occasions: ["감사", "생일"],
    ages: ["50대", "60대 이상"],
    reason: "오래 서 계시거나 많이 걸으시는 분의 피로를 풀어 드려요.",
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
    reason: "운동 후 뭉친 근육을 풀어 주어 운동을 즐기는 분께 실용적이에요.",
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
    interests: ["여행"],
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
    reason: "날짜나 문구를 새긴 반지로 기념일을 오래 간직할 수 있어요.",
    detail: "반지 호수를 정확히 확인하세요. 수작업이라 제작 기간이 걸려요.",
    findAt: FIND_CUSTOM,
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
  "knit", "coat", "sweatshirt", "pajama", "loafers", "slippers", "shoulder-bag", "crossbody", "backpack",
  "eco-bag", "jewelry", "muffler", "cap", "watch", "engraved-leather", "custom-ring",
  // 뷰티
  "niche-perfume", "skincare-set", "premium-cream", "lip-sun", "body-set", "lip-makeup", "hair-dryer",
  // 리빙
  "candle", "tableware", "kitchen-appliance", "mood-light", "side-table", "bedding", "blanket", "custom-illust",
  // 디지털
  "instant-camera", "charger", "tablet",
  // 건강
  "red-ginseng", "foot-massager", "massage-gun", "yoga-set",
  // 취미
  "board-game", "turntable", "diy-kit", "photo-book",
]);

// 실제 판매 중인 대표 제품 예시 (가격은 참고용 샘플 값, 확인된 가격 아님)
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
    { brand: "양키캔들", model: "자 캔들 미디엄", price: 39000 },
    { brand: "탬버린즈", model: "퍼퓸 디퓨저", price: 59000 },
  ],
  keyboard: [
    { brand: "로지텍", model: "MX Keys S", price: 149000 },
    { brand: "키크론", model: "K2 무선 기계식 키보드", price: 109000 },
    { brand: "로지텍", model: "POP Keys", price: 99000 },
  ],
  coffee: [
    { brand: "하리오", model: "V60 드립 스타터 세트", price: 35000 },
    { brand: "칼리타", model: "웨이브 드리퍼 세트", price: 45000 },
    { brand: "보덤", model: "샤모르 프렌치프레스 1L", price: 55000 },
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
    { brand: "이케아", model: "스타크비크 여행용 파우치", price: 15000 },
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

const PRICE_SPREAD = 0.15;

function priceStep(price: number) {
  if (price < 30000) return 1000;
  if (price < 100000) return 5000;
  return 10000;
}

function isVerified(product: Pick<Product, "checkedAt">): boolean {
  return Boolean(product.checkedAt);
}

function toProduct(seed: ProductSeed): Product {
  const { price } = seed;
  const step = priceStep(price);
  return {
    ...seed,
    searchKeyword: seed.searchKeyword ?? `${seed.brand} ${seed.model}`,
    // 확인한 상품은 확인 가격 그대로, 예시 상품은 ±15% 참고 범위
    priceRange:
      seed.priceRange ??
      (isVerified(seed)
        ? { min: price, max: price }
        : {
            min: Math.floor((price * (1 - PRICE_SPREAD)) / step) * step,
            max: Math.ceil((price * (1 + PRICE_SPREAD)) / step) * step,
          }),
  };
}

/** 색상만 다른 같은 모델은 하나만 남긴다 (먼저 나온 것 우선) */
function dedupeModels(products: Product[]): Product[] {
  const seen = new Set<string>();
  return products.filter((product) => {
    const key = `${product.brand}|${product.model}`.replace(/\s+/g, "").toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

if (process.env.NODE_ENV !== "production") {
  for (const gift of BASE_GIFTS) {
    if (!(SUBCATEGORIES[gift.category] as readonly string[]).includes(gift.subcategory)) {
      console.warn(`[gifts] "${gift.id}"의 소분류 "${gift.subcategory}"가 ${gift.category}에 없어요.`);
    }
  }
  for (const item of KAKAO_PRODUCTS) {
    if (!BASE_GIFTS.some((gift) => gift.id === item.giftId)) {
      console.warn(`[kakao-products] 알 수 없는 giftId "${item.giftId}" (${item.brand} ${item.model})`);
    }
  }
}

export const GIFTS: Gift[] = BASE_GIFTS.map((gift) => ({
  ...gift,
  popularity: gift.popularity ?? NEW_GIFT_POPULARITY,
  searchKeyword: gift.searchKeyword ?? gift.name,
  image: GIFTS_WITH_IMAGE.has(gift.id) ? `/images/gifts/${gift.id}.jpg` : undefined,
  products: dedupeModels(
    [
      // 직접 확인한 카카오 상품을 먼저 두고, 기존 대표 제품을 뒤에 붙인다
      ...KAKAO_PRODUCTS.filter((item) => item.giftId === gift.id),
      ...(PRODUCTS[gift.id] ?? []),
    ].map(toProduct),
  ),
}));

export type Conditions = {
  age: AgeOption;
  category: CategoryOption;
  relation: Relation | null;
  interests: Interest[];
  budgetId: string | null;
  occasion: Occasion | null;
};

export type AgeFit = "match" | "common" | "miss";

export type Recommendation = {
  gift: Gift;
  score: number;
  reason: string;
  matchedInterests: Interest[];
  /** 예산 안에 드는 제품만, 연령대·확인 여부 순으로 정렬한 목록 */
  products: Product[];
  /** 선택한 연령대와의 관계 (상관없음이면 "common") */
  ageFit: AgeFit;
};

export type Widening = {
  id: "other-category" | "wider-budget";
  /** 제안 버튼 문구 (예: "같은 예산에서 다른 카테고리 보기") */
  label: string;
  description: string;
  items: Recommendation[];
};

export type RecommendationResult = {
  /** 선택한 카테고리·예산 안에서 연령대까지 맞춘 추천 (기본 결과) */
  matched: Recommendation[];
  /** 같은 카테고리·예산이지만 연령대가 다른 추천 */
  others: Recommendation[];
  /** 후보가 부족할 때 조건을 넓혀서 찾은 추천 (기본 결과와 별도) */
  widenings: Widening[];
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
export function getKakaoGiftUrl(product: Product): string | null {
  if (!product.kakaoGiftUrl) return null;
  try {
    const url = new URL(product.kakaoGiftUrl);
    return url.protocol === "https:" && url.hostname === "gift.kakao.com" ? url.toString() : null;
  } catch {
    return null;
  }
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

const PRICE_COMPARE_SEARCH_URL = "https://search.danawa.com/dsearch.php?query=";

export function getPriceCompareUrl(target: Product | Gift): string {
  if ("priceCompareUrl" in target && target.priceCompareUrl) return target.priceCompareUrl;
  return `${PRICE_COMPARE_SEARCH_URL}${encodeURIComponent(target.searchKeyword)}`;
}

export function formatPrice(gift: Gift): string {
  return `${formatWon(gift.priceMin)} ~ ${formatWon(gift.priceMax)}`;
}

type PriceWindow = { min: number; max: number };

/** 경계값 포함: "20만원 이상"이면 200,000원부터 들어간다 */
function overlaps(range: PriceRange, budget: PriceWindow): boolean {
  return range.min <= budget.max && range.max >= budget.min;
}

function giftFitsBudget(gift: Gift, budget: PriceWindow): boolean {
  return overlaps({ min: gift.priceMin, max: gift.priceMax }, budget);
}

function inCategory(gift: Gift, category: Category | null): boolean {
  return !category || gift.category === category;
}

function rankGifts(pool: Gift[], conditions: Conditions, budget: PriceWindow | null, budgetLabel?: string): Recommendation[] {
  const targetAge = conditions.age === ANY_AGE ? null : conditions.age;

  const scored = pool.map((gift) => {
    const matchedInterests = gift.interests.filter((i) => conditions.interests.includes(i));
    const relationOk = conditions.relation ? gift.relations.includes(conditions.relation) : false;
    const occasionOk = conditions.occasion ? gift.occasions.includes(conditions.occasion) : false;
    const ageFit = ageFitOf(gift, targetAge);
    // 참고 예산의 가운데 값이 예산 안에 있으면 예산 경계에 걸친 선물보다 앞에 둔다
    const middle = (gift.priceMin + gift.priceMax) / 2;
    const budgetCore = budget ? middle >= budget.min && middle <= budget.max : false;

    const score =
      matchedInterests.length * 3 +
      (relationOk ? 2 : 0) +
      (occasionOk ? 2 : 0) +
      (targetAge ? (ageFit === "match" ? 2 : ageFit === "common" ? 1 : 0) : 0) +
      (budgetCore ? 2 : 0) +
      gift.popularity / 100;

    const parts: string[] = [];
    if (matchedInterests.length > 0) {
      parts.push(`${matchedInterests.join("·")}에 관심이 있는 분께 잘 맞아요.`);
    }
    if (relationOk && occasionOk) {
      parts.push(`${conditions.relation}에게 주는 ${conditions.occasion} 선물로 잘 어울려요.`);
    } else if (relationOk) {
      parts.push(`${conditions.relation}에게 선물하기 좋아요.`);
    } else if (occasionOk) {
      parts.push(`${conditions.occasion} 선물로 잘 어울려요.`);
    }
    if (ageFit === "match" && targetAge) {
      parts.push(`${targetAge}에게 잘 어울리는 선물이에요.`);
    }
    if (budget && budgetLabel) {
      parts.push(
        budgetCore
          ? `예산(${budgetLabel}) 안에서 고를 수 있어요.`
          : `참고 예산이 ${budgetLabel} 범위에 걸쳐 있어요.`,
      );
    }
    parts.push(gift.reason);

    const productRank = (product: Product) => {
      const ages = productAges(product, gift);
      return (
        (targetAge && ages?.includes(targetAge) ? 4 : 0) +
        (isVerified(product) ? 2 : 0) +
        (getKakaoGiftUrl(product) ? 1 : 0)
      );
    };
    const products = gift.products
      .filter((product) => !budget || overlaps(product.priceRange, budget))
      .sort((a, b) => productRank(b) - productRank(a));

    return { gift, score, reason: parts.join(" "), matchedInterests, products, ageFit };
  });

  return scored.sort((a, b) => b.score - a.score);
}

/** 소분류마다 가장 잘 맞는 하나씩 먼저 두고, 남은 자리는 추천 순서대로 채운다 */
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

/** 연령대가 맞는(또는 공통) 후보를 먼저, 맞지 않는 후보를 뒤에 둔다 */
function preferAgeFit(items: Recommendation[]): Recommendation[] {
  return [...items.filter((i) => i.ageFit !== "miss"), ...items.filter((i) => i.ageFit === "miss")];
}

function widerBudget(budget: Budget): PriceWindow & { label: string } {
  const index = BUDGETS.findIndex((b) => b.id === budget.id);
  const min = BUDGETS[Math.max(index - 1, 0)].min;
  const max = BUDGETS[Math.min(index + 1, BUDGETS.length - 1)].max;
  const label =
    max === Number.POSITIVE_INFINITY
      ? `${formatWon(min)} 이상`
      : min === 0
        ? `${formatWon(max)} 이하`
        : `${formatWon(min)}~${formatWon(max)}`;
  return { min, max, label };
}

/**
 * 1) 선택한 카테고리와 예산으로 먼저 거른다 (경계값 포함).
 * 2) 그 안에서 연령대·관계·상황·취향 점수로 정렬하고, 소분류가 골고루 보이도록 섞는다.
 *    연령대 태그가 없는 선물은 모든 연령의 공통 후보로 쓴다.
 * 3) 연령대가 맞지 않는 후보는 "다른 추천"으로 따로 둔다.
 * 4) 기본 결과가 MIN_RESULTS보다 적으면 조건을 넓힌 결과를 별도로 제안한다.
 */
export function getRecommendations(conditions: Conditions, count = 6): RecommendationResult {
  const budget = BUDGETS.find((b) => b.id === conditions.budgetId) ?? null;
  const category = conditions.category === ANY_CATEGORY ? null : conditions.category;

  const pool = GIFTS.filter((gift) => inCategory(gift, category) && (!budget || giftFitsBudget(gift, budget)));
  const ranked = rankGifts(pool, conditions, budget, budget?.label);

  const matched = diversify(ranked.filter((item) => item.ageFit !== "miss")).slice(0, count);
  const others = diversify(ranked.filter((item) => item.ageFit === "miss")).slice(0, count - matched.length);

  const widenings: Widening[] = [];
  if (matched.length < MIN_RESULTS) {
    const shown = new Set([...matched, ...others].map((item) => item.gift.id));

    if (category && budget) {
      const otherPool = GIFTS.filter(
        (gift) => gift.category !== category && giftFitsBudget(gift, budget) && !shown.has(gift.id),
      );
      const items = diversify(preferAgeFit(rankGifts(otherPool, conditions, budget, budget.label))).slice(0, WIDEN_COUNT);
      if (items.length > 0) {
        widenings.push({
          id: "other-category",
          label: "같은 예산에서 다른 카테고리 보기",
          description: `예산(${budget.label})은 그대로 두고 ${category} 말고 다른 카테고리에서 찾은 선물이에요.`,
          items,
        });
      }
    }

    if (budget) {
      const wide = widerBudget(budget);
      const widePool = GIFTS.filter(
        (gift) => inCategory(gift, category) && giftFitsBudget(gift, wide) && !shown.has(gift.id),
      );
      const items = diversify(preferAgeFit(rankGifts(widePool, conditions, wide, wide.label))).slice(0, WIDEN_COUNT);
      if (items.length > 0) {
        widenings.push({
          id: "wider-budget",
          label: `${category ? `${category}에서 ` : ""}예산 범위 넓히기`,
          description: `${category ? `${category} 카테고리에서 ` : ""}예산을 ${wide.label}(으)로 넓혀서 찾은 선물이에요.`,
          items,
        });
      }
    }
  }

  return { matched, others, widenings };
}

export const POPULAR_GIFTS: Gift[] = [...GIFTS]
  .sort((a, b) => b.popularity - a.popularity)
  .slice(0, 4);
