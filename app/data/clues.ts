/**
 * 선물 단서: 사용자가 받는 분에 대해 아는 사실 (예: "집에서 커피를 내려요").
 * 외부 AI를 쓰지 않고 이 작은 사전으로만 인식한다.
 *
 * 원칙
 * - 단서는 추천 순서만 조정한다. 후보를 거르지 않는다 (예산·관심사·제외 조건은 그대로).
 * - 선물 데이터(gifts.ts의 GIFT_CLUES)에는 실제로 근거가 있는 선물만 연결한다.
 * - 뜻을 넓히지 않는다: "카페에 가요"는 "집에서 커피를 내려요"가 아니고, "아이폰을 써요"는 워치·이어폰을 원한다는 뜻이 아니다.
 * - 부정 표현("커피는 안 마셔요", "아이폰 안 써요")은 긍정 단서로 잡지 않는다.
 * - 입력 문장은 브라우저 안에서만 처리하고 서버·분석 도구로 보내지 않는다.
 */

export const CLUE_IDS = ["home-coffee", "cafe", "new-home", "iphone", "computer"] as const;
export type ClueId = (typeof CLUE_IDS)[number];

export type Clue = {
  id: ClueId;
  /** 화면에 보여줄 이름 (빠른 선택 버튼) */
  label: string;
  emoji: string;
  /** 추천 이유 문장 앞부분에 쓰는 표현 (예: "집에서 커피를 내린다고 하셔서") */
  because: string;
  /**
   * 인식할 표현. 띄어쓰기를 없애고 소문자로 바꾼 한 구절(clause)에 대해 검사한다.
   * 다른 단서의 뜻까지 넓히지 않도록 좁게 적는다.
   */
  patterns: RegExp[];
  /** 이 단서에만 해당하는 부정 표현 (공통 부정 표현 외) */
  negations?: RegExp[];
  /** 인식되는 표현 예 (테스트와 화면 안내에 사용) */
  examples: string[];
};

export const CLUES: Clue[] = [
  {
    id: "home-coffee",
    label: "집에서 커피를 내려요",
    emoji: "☕",
    because: "집에서 커피를 내린다고 하셔서",
    patterns: [
      /핸드드립/,
      /드립(커피|백|세트|도구|해|을|으로|용)/,
      /홈카페/,
      /원두(를|도)?(사|갈|직접|구매)/,
      // "커피를 안 내려요"도 표현으로 잡아 부정으로 처리한다
      /커피(를|는|도)?(직접|집에서)?(안|못)?(내려|내리)/,
      /(집|홈)에서.*커피.*(내려|내리|만들)/,
    ],
    examples: ["집에서 커피를 내려요", "핸드드립을 즐겨요", "홈카페를 해요"],
  },
  {
    id: "cafe",
    label: "카페 가는 걸 좋아해요",
    emoji: "🥤",
    because: "카페에 자주 가신다고 하셔서",
    // 홈카페(집에서 내림)와 카페인은 이 단서가 아니다
    patterns: [/(?<!홈)카페(?!인)/, /커피숍|커피전문점|스타벅스|스벅/],
    examples: ["카페 가는 걸 좋아해요", "카페 투어를 다녀요", "스타벅스에 자주 가요"],
  },
  {
    id: "new-home",
    label: "최근 자취를 시작했어요",
    emoji: "🏠",
    because: "최근 자취를 시작했다고 하셔서",
    patterns: [/자취/, /독립(했|해서|해|을|한)/, /혼자(살|산|사)/],
    examples: ["최근 자취를 시작했어요", "독립해서 혼자 살아요"],
  },
  {
    id: "iphone",
    label: "아이폰을 써요",
    emoji: "📱",
    because: "아이폰을 쓴다고 하셔서",
    patterns: [/아이폰|iphone/],
    // "아이폰에서 갤럭시로 바꿨어요"는 지금 아이폰을 쓴다는 뜻이 아니다
    negations: [/아이폰에서.*(바꿨|바꾼|바꿔|갈아)/],
    examples: ["아이폰을 써요", "아이폰 15 써요"],
  },
  {
    id: "computer",
    label: "컴퓨터를 오래 써요",
    emoji: "💻",
    because: "컴퓨터를 오래 쓴다고 하셔서",
    patterns: [/컴퓨터|노트북|데스크톱|데스크탑|(?<![a-z])pc(?![a-z])|피씨|코딩|재택/],
    examples: ["컴퓨터를 오래 써요", "하루 종일 노트북으로 일해요"],
  },
];

export const CLUE_INDEX: Record<ClueId, Clue> = Object.fromEntries(CLUES.map((clue) => [clue.id, clue])) as Record<
  ClueId,
  Clue
>;

export function isClueId(value: string): value is ClueId {
  return (CLUE_IDS as readonly string[]).includes(value);
}

export function clueLabel(id: ClueId): string {
  return CLUE_INDEX[id].label;
}

/**
 * 공통 부정 표현 (띄어쓰기를 없앤 구절 기준).
 * "안 마셔요·안 써요·안 좋아해요·안 가요", "않아요", "못 마셔요", "싫어해요", "별로", "아니에요", "말고", "끊었어요", "관심 없어요"
 */
const NEGATION = /안(마|먹|써|쓰|좋|내려|내리|가|하|해|했|함|키)|않|못(마|먹|써|쓰|하|해|가)|싫|별로|아니|말고|끊|관심없/;

/**
 * 구절 나누기: 부정은 같은 구절 안에서만 적용한다.
 * 예) "커피는 안 마시지만 최근 자취를 시작했어요" → ["커피는 안 마시", " 최근 자취를 시작했어요"]
 */
// "~고 "로도 나누되, "말고 "(아이폰 말고 갤럭시)는 부정이 앞 단어에 붙어 있어야 하므로 나누지 않는다
const CLAUSE_SPLIT = /[.,!?;\n·/]|그리고|하지만|그런데|근데|지만|는데|은데|인데|면서|(?<=[가-힣])(?<!말)고\s/;

export type ClueParseResult = {
  /** 인식한 단서 (중복 없음, 사전 순서) */
  recognized: ClueId[];
  /** 표현은 있었지만 부정 표현이라 반영하지 않은 단서 */
  negated: ClueId[];
  /** 입력이 있었는데 인식한 단서도 부정 단서도 없음 */
  unrecognized: boolean;
};

/** 입력 문장 길이 제한 (짧은 문장만 받는다) */
export const CLUE_TEXT_MAX = 60;

export function parseClueText(text: string): ClueParseResult {
  const input = text.slice(0, CLUE_TEXT_MAX).trim();
  const recognized = new Set<ClueId>();
  const negated = new Set<ClueId>();
  for (const raw of input.split(CLAUSE_SPLIT)) {
    if (!raw) continue;
    const clause = raw.replace(/\s+/g, "").toLowerCase();
    if (!clause) continue;
    for (const clue of CLUES) {
      if (!clue.patterns.some((pattern) => pattern.test(clause))) continue;
      const isNegated = NEGATION.test(clause) || Boolean(clue.negations?.some((pattern) => pattern.test(clause)));
      (isNegated ? negated : recognized).add(clue.id);
    }
  }
  // 한 구절에서는 부정, 다른 구절에서는 긍정이면 긍정으로 본다 (사용자가 화면에서 해제할 수 있다)
  for (const id of recognized) negated.delete(id);
  const order = (ids: Set<ClueId>) => CLUE_IDS.filter((id) => ids.has(id));
  return {
    recognized: order(recognized),
    negated: order(negated),
    unrecognized: input.length > 0 && recognized.size === 0 && negated.size === 0,
  };
}

/** 버튼과 문장에서 같은 단서가 나와도 한 번만 (사전 순서로 정렬) */
export function mergeClues(...lists: readonly (readonly ClueId[])[]): ClueId[] {
  const set = new Set(lists.flat());
  return CLUE_IDS.filter((id) => set.has(id));
}

/** 선물에 연결한 단서: 그 단서가 이 선물을 고를 근거와, 단서와 선물의 쓰임을 잇는 한 문장 */
export type GiftClue = {
  id: ClueId;
  /** 추천 이유 한 문장 (예: "집에서 커피를 내린다고 하셔서 드립할 때 쓰는 도구를 골랐어요.") */
  reason: string;
  /** 단서가 일치했을 때만 보여줄 확인 사항 (단서만으로 확정할 수 없는 점) */
  caution?: string;
};

/** 미인식 표현 제안: 사용자가 직접 누를 때만 보낸다. 개인정보로 보이는 값은 보내지 않는다 */
export const SUGGESTION_MAX = 40;

export function suggestionBlockedReason(text: string): string | null {
  const value = text.trim();
  if (!value) return "보낼 표현이 없어요.";
  if (value.length > SUGGESTION_MAX) return `${SUGGESTION_MAX}자 이하로 줄여 주세요.`;
  if (/@/.test(value) || /\d{4,}/.test(value.replace(/[\s-]/g, ""))) {
    return "연락처·이메일처럼 보이는 내용이 있어 보낼 수 없어요.";
  }
  return null;
}
