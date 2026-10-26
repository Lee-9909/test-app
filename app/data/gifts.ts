export const AGES = ["10대", "20대", "30대", "40대", "50대", "60대 이상"] as const;
export const RELATIONS = ["친구", "연인", "부모님", "형제자매", "직장동료", "선생님"] as const;
export const INTERESTS = ["패션", "게임", "운동", "음악", "IT", "독서", "여행", "요리", "뷰티"] as const;
export const OCCASIONS = ["생일", "기념일", "감사", "졸업", "집들이", "크리스마스"] as const;

export type Age = (typeof AGES)[number];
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
  category: string;
  priceMin: number;
  priceMax: number;
  interests: Interest[];
  relations: Relation[];
  occasions: Occasion[];
  ages: Age[];
  reason: string;
  detail: string;
  popularity: number;
  image: string;
  products: Product[];
};

export type PriceRange = {
  min: number;
  max: number;
};

export type Product = {
  brand: string;
  model: string;
  /** 가격비교 사이트에서 검색할 때 쓰는 키워드 */
  searchKeyword: string;
  /** 예상 가격대 (실시간 가격이 아닌 참고용) */
  priceRange: PriceRange;
  /** 가격비교 사이트의 상품 페이지 주소. 없으면 searchKeyword로 검색 결과를 연다 */
  priceCompareUrl?: string;
};

// 대표 가격만 적어두면 예상 가격대·검색 키워드는 자동으로 만들어진다
type ProductSeed = Pick<Product, "brand" | "model"> &
  Partial<Pick<Product, "searchKeyword" | "priceRange" | "priceCompareUrl">> & {
    price: number;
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

const BASE_GIFTS: Omit<Gift, "image" | "products">[] = [
  {
    id: "earbuds",
    name: "무선 이어폰",
    emoji: "🎧",
    category: "디지털 기기",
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
    priceMin: 50000,
    priceMax: 200000,
    interests: ["뷰티", "패션"],
    relations: ["연인", "친구"],
    occasions: ["생일", "기념일", "크리스마스"],
    ages: ["20대", "30대", "40대"],
    reason: "나만의 향을 선물하는 건 특별한 날을 오래 기억하게 해줘요.",
    detail: "취향을 모르면 호불호가 적은 시트러스나 머스크 계열, 또는 미니 향수 세트를 추천해요.",
    popularity: 95,
  },
  {
    id: "tumbler",
    name: "텀블러",
    emoji: "🥤",
    category: "생활용품",
    priceMin: 20000,
    priceMax: 50000,
    interests: ["운동", "여행", "요리"],
    relations: ["직장동료", "친구", "선생님", "형제자매"],
    occasions: ["감사", "생일", "졸업"],
    ages: ["10대", "20대", "30대", "40대", "50대"],
    reason: "부담 없는 가격에 실용성이 높아 누구에게나 무난한 선물이에요.",
    detail: "보온·보냉 성능과 세척 편의성을 확인하세요. 이니셜 각인을 넣으면 더 특별해져요.",
    popularity: 88,
  },
  {
    id: "sneakers",
    name: "운동화",
    emoji: "👟",
    category: "패션",
    priceMin: 80000,
    priceMax: 200000,
    interests: ["운동", "패션", "여행"],
    relations: ["연인", "부모님", "형제자매"],
    occasions: ["생일", "기념일", "졸업"],
    ages: ["10대", "20대", "30대", "40대", "50대", "60대 이상"],
    reason: "활동적인 분께 편하고 스타일리시한 발걸음을 선물할 수 있어요.",
    detail: "사이즈를 미리 확인하는 게 중요해요. 교환이 쉬운 매장에서 구매하면 안심이에요.",
    popularity: 84,
  },
  {
    id: "book",
    name: "책",
    emoji: "📖",
    category: "도서",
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
    category: "디지털 기기",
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
    category: "인테리어",
    priceMin: 20000,
    priceMax: 60000,
    interests: ["뷰티", "요리"],
    relations: ["직장동료", "친구", "부모님", "선생님"],
    occasions: ["집들이", "감사", "크리스마스"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "공간을 기분 좋은 향으로 채워 주는, 집들이 선물의 정석이에요.",
    detail: "은은한 우디·코튼 계열이 호불호가 적어요. 고급스러운 병 디자인을 고르면 좋아요.",
    popularity: 90,
  },
  {
    id: "keyboard",
    name: "기계식 키보드",
    emoji: "⌨️",
    category: "디지털 기기",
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
    category: "커피 용품",
    priceMin: 30000,
    priceMax: 80000,
    interests: ["요리", "독서"],
    relations: ["부모님", "직장동료", "선생님", "친구"],
    occasions: ["집들이", "감사", "생일"],
    ages: ["20대", "30대", "40대", "50대", "60대 이상"],
    reason: "여유로운 커피 한 잔의 시간을 선물할 수 있어요.",
    detail: "드리퍼, 서버, 원두가 함께 든 세트면 바로 시작할 수 있어요.",
    popularity: 86,
  },
  {
    id: "game-card",
    name: "게임 기프트 카드",
    emoji: "🕹️",
    category: "상품권",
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
    category: "패션 잡화",
    priceMin: 40000,
    priceMax: 150000,
    interests: ["패션"],
    relations: ["연인", "부모님", "직장동료", "형제자매"],
    occasions: ["생일", "졸업", "기념일"],
    ages: ["20대", "30대", "40대", "50대"],
    reason: "매일 쓰는 소품이라 오래도록 곁에 남는 선물이에요.",
    detail: "사회 초년생 졸업 선물로 특히 인기가 많아요. 이니셜 각인 서비스를 활용해 보세요.",
    popularity: 80,
  },
  {
    id: "cosmetics",
    name: "핸드크림 세트",
    emoji: "🧴",
    category: "뷰티",
    priceMin: 15000,
    priceMax: 40000,
    interests: ["뷰티"],
    relations: ["직장동료", "선생님", "친구", "부모님"],
    occasions: ["감사", "크리스마스", "생일"],
    ages: ["20대", "30대", "40대", "50대", "60대 이상"],
    reason: "가볍게 마음을 전하기 좋고, 누구나 부담 없이 쓸 수 있어요.",
    detail: "향이 강하지 않은 제품이 무난해요. 예쁜 포장 세트를 고르면 선물 느낌이 살아나요.",
    popularity: 87,
  },
  {
    id: "travel-pouch",
    name: "여행용 파우치 세트",
    emoji: "🧳",
    category: "여행 용품",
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
    category: "주방 용품",
    priceMin: 50000,
    priceMax: 150000,
    interests: ["요리"],
    relations: ["부모님", "형제자매", "친구"],
    occasions: ["집들이", "생일", "감사"],
    ages: ["30대", "40대", "50대", "60대 이상"],
    reason: "요리를 즐기는 분께 매일 쓰는 도구를 한 단계 업그레이드해 드려요.",
    detail: "인덕션 사용 가능 여부를 꼭 확인하세요. 코팅이 튼튼한 제품이 오래 가요.",
    popularity: 74,
  },
  {
    id: "smartwatch",
    name: "스마트워치",
    emoji: "⌚",
    category: "디지털 기기",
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
];

// 실제 판매 중인 대표 제품 예시 (가격은 참고용 샘플 값)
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

function toProduct({ price, ...seed }: ProductSeed): Product {
  const step = priceStep(price);
  return {
    ...seed,
    searchKeyword: seed.searchKeyword ?? `${seed.brand} ${seed.model}`,
    priceRange: seed.priceRange ?? {
      min: Math.floor((price * (1 - PRICE_SPREAD)) / step) * step,
      max: Math.ceil((price * (1 + PRICE_SPREAD)) / step) * step,
    },
  };
}

export const GIFTS: Gift[] = BASE_GIFTS.map((gift) => ({
  ...gift,
  image: `/images/gifts/${gift.id}.jpg`,
  products: (PRODUCTS[gift.id] ?? []).map(toProduct),
}));

export type Conditions = {
  age: Age | null;
  relation: Relation | null;
  interests: Interest[];
  budgetId: string | null;
  occasion: Occasion | null;
};

export type Recommendation = {
  gift: Gift;
  score: number;
  reason: string;
  matchedInterests: Interest[];
  /** 예산 안에 드는 제품이 앞에 오도록 정렬된 제품 목록 */
  products: Product[];
};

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

export function getPriceCompareUrl(product: Product): string {
  return product.priceCompareUrl ?? `${PRICE_COMPARE_SEARCH_URL}${encodeURIComponent(product.searchKeyword)}`;
}

export function formatPrice(gift: Gift): string {
  return `${formatWon(gift.priceMin)} ~ ${formatWon(gift.priceMax)}`;
}

function fitsBudget(gift: Gift, budget: Budget): boolean {
  return gift.priceMin <= budget.max && gift.priceMax >= budget.min;
}

function rangeFitsBudget(range: PriceRange, budget: Budget): boolean {
  return range.min <= budget.max && range.max >= budget.min;
}

export function recommendGifts(conditions: Conditions, count = 6): Recommendation[] {
  const budget = BUDGETS.find((b) => b.id === conditions.budgetId) ?? null;

  const scored = GIFTS.map((gift) => {
    const matchedInterests = gift.interests.filter((i) => conditions.interests.includes(i));
    const budgetOk = budget ? fitsBudget(gift, budget) : false;
    const relationOk = conditions.relation ? gift.relations.includes(conditions.relation) : false;
    const occasionOk = conditions.occasion ? gift.occasions.includes(conditions.occasion) : false;
    const ageOk = conditions.age ? gift.ages.includes(conditions.age) : false;

    const score =
      matchedInterests.length * 3 +
      (budgetOk ? 4 : 0) +
      (relationOk ? 2 : 0) +
      (occasionOk ? 2 : 0) +
      (ageOk ? 1 : 0) +
      gift.popularity / 100;

    const parts: string[] = [];
    if (matchedInterests.length > 0) {
      parts.push(`${matchedInterests.join("·")}에 관심이 있는 분께 잘 맞아요.`);
    }
    if (relationOk && occasionOk) {
      parts.push(`${conditions.relation}에게 주는 ${conditions.occasion} 선물로 많이 선택돼요.`);
    } else if (relationOk) {
      parts.push(`${conditions.relation}에게 선물하기 좋아요.`);
    } else if (occasionOk) {
      parts.push(`${conditions.occasion} 선물로 잘 어울려요.`);
    }
    if (budgetOk && budget) {
      parts.push(`예산(${budget.label}) 안에서 고를 수 있어요.`);
    }
    parts.push(gift.reason);

    const products = budget
      ? [...gift.products].sort(
          (a, b) => Number(rangeFitsBudget(b.priceRange, budget)) - Number(rangeFitsBudget(a.priceRange, budget)),
        )
      : gift.products;

    return { gift, score, reason: parts.join(" "), matchedInterests, products };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, count);
}

export const POPULAR_GIFTS: Gift[] = [...GIFTS]
  .sort((a, b) => b.popularity - a.popularity)
  .slice(0, 4);
