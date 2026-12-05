import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CLUES,
  CLUE_IDS,
  CLUE_INDEX,
  mergeClues,
  parseClueText,
  suggestionBlockedReason,
  type ClueId,
} from "../app/data/clues";
import {
  BUDGETS,
  CLUE_WEIGHTS,
  EMPTY_CONDITIONS,
  GIFTS,
  INTERESTS,
  getRecommendations,
  type Conditions,
  type Recommendation,
  type RecommendationResult,
} from "../app/data/gifts";
import { MARKET_QUERIES } from "../app/data/market-queries";

const ids = (items: Recommendation[]) => items.map((item) => item.gift.id);
const friendBirthday35: Conditions = { ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "3-5" };
const giftsWithClue = (id: ClueId) => GIFTS.filter((gift) => gift.clues.some((clue) => clue.id === id)).map((g) => g.id);
const allCandidates = (r: RecommendationResult) => [...r.primary, ...r.otherAges, ...r.scentCheck];
const fullRun = (c: Conditions) => getRecommendations(c, 999);

test("단서 사전: 4~6개, 모든 단서에 근거 있는 선물이 있고 선물에는 사전에 있는 단서만 연결", () => {
  assert.ok(CLUES.length >= 4 && CLUES.length <= 6, `단서 수 ${CLUES.length}`);
  for (const clue of CLUES) {
    assert.ok(giftsWithClue(clue.id).length > 0, `${clue.id}에 연결된 선물이 없음`);
    assert.ok(clue.label && clue.because && clue.patterns.length > 0 && clue.examples.length > 0);
  }
  for (const gift of GIFTS) {
    const seen = new Set<string>();
    for (const clue of gift.clues) {
      assert.ok(CLUE_IDS.includes(clue.id), `${gift.id}: 알 수 없는 단서 ${clue.id}`);
      assert.ok(!seen.has(clue.id), `${gift.id}: 단서 중복`);
      seen.add(clue.id);
      // 추천 이유는 단서 표현으로 시작하는 한 문장
      assert.ok(clue.reason.startsWith(CLUE_INDEX[clue.id].because), `${gift.id}: ${clue.reason}`);
      assert.equal(clue.reason.match(/[.!?]/g)?.length, 1, `${gift.id}: 한 문장이어야 함`);
    }
  }
});

test("단서 연결 범위: 뜻을 넓히지 않는다", () => {
  assert.deepEqual(giftsWithClue("home-coffee"), ["coffee"]);
  assert.deepEqual(giftsWithClue("cafe"), ["tumbler"]);
  // 카페에 간다는 이유로 드리퍼(핸드드립 세트)를 연결하지 않고, 집에서 내린다고 텀블러를 연결하지 않는다
  assert.ok(!giftsWithClue("cafe").includes("coffee"));
  assert.ok(!giftsWithClue("home-coffee").includes("tumbler"));
  // 아이폰만으로 워치·이어폰을 원한다고 보지 않는다
  assert.deepEqual(giftsWithClue("iphone"), ["charger"]);
  for (const id of CLUE_IDS) {
    assert.ok(!giftsWithClue(id).includes("earbuds") && !giftsWithClue(id).includes("smartwatch"), id);
  }
  // 아이폰 → 무선 충전 거치대는 맥세이프 호환을 확정하지 않고 확인 사항으로 알린다
  const charger = GIFTS.find((g) => g.id === "charger")!.clues[0];
  assert.match(charger.caution ?? "", /맥세이프.*확인/);
  assert.doesNotMatch(charger.reason, /맥세이프/);
});

test("문장 인식: 예시 표현과 대표 문장", () => {
  for (const clue of CLUES) {
    for (const example of clue.examples) {
      assert.deepEqual(parseClueText(example).recognized, [clue.id], example);
    }
  }
  const cases: [string, ClueId[]][] = [
    ["집에서 커피를 내려요", ["home-coffee"]],
    ["카페 가는 걸 좋아해요", ["cafe"]],
    ["최근 자취를 시작했어요", ["new-home"]],
    ["아이폰을 써요", ["iphone"]],
    ["주말마다 홈카페를 해요", ["home-coffee"]],
    ["카페인에 민감해요", []],
    ["집에서 커피를 내려 마시고 아이폰을 써요", ["home-coffee", "iphone"]],
    ["아이폰이랑 노트북을 써요", ["iphone", "computer"]],
  ];
  for (const [text, expected] of cases) assert.deepEqual(parseClueText(text).recognized, expected, text);
});

test("카페에 가는 것과 집에서 커피를 내리는 것은 다른 단서", () => {
  assert.deepEqual(parseClueText("카페 가는 걸 좋아해요").recognized, ["cafe"]);
  assert.deepEqual(parseClueText("스타벅스에 자주 가요").recognized, ["cafe"]);
  assert.deepEqual(parseClueText("홈카페를 해요").recognized, ["home-coffee"]);
  // 커피를 좋아한다는 사실만으로는 어느 쪽인지 알 수 없다
  assert.deepEqual(parseClueText("커피를 좋아해요"), { recognized: [], negated: [], unrecognized: true });
});

test("부정 표현은 긍정 단서로 잡지 않고, 다른 구절의 긍정 단서만 반영", () => {
  const negatives: [string, ClueId][] = [
    ["커피를 안 내려요", "home-coffee"],
    ["집에서 커피는 안 마셔요, 핸드드립 안 해요", "home-coffee"],
    ["카페는 별로 안 좋아해요", "cafe"],
    ["카페 가는 걸 싫어해요", "cafe"],
    ["아이폰을 안 써요", "iphone"],
    ["아이폰 말고 갤럭시 써요", "iphone"],
    ["아이폰 아니에요", "iphone"],
    ["아이폰에서 갤럭시로 바꿨어요", "iphone"],
    ["자취는 안 해요", "new-home"],
    ["컴퓨터는 잘 안 써요", "computer"],
  ];
  for (const [text, id] of negatives) {
    const r = parseClueText(text);
    assert.deepEqual(r.recognized, [], text);
    assert.deepEqual(r.negated, [id], text);
    assert.equal(r.unrecognized, false, text);
  }
  const mixed = parseClueText("커피는 안 마시지만 최근 자취를 시작했어요");
  assert.deepEqual(mixed.recognized, ["new-home"]);
  assert.deepEqual(parseClueText("핸드드립은 안 하는데 카페는 자주 가요").recognized, ["cafe"]);
  assert.deepEqual(parseClueText("핸드드립은 안 하는데 카페는 자주 가요").negated, ["home-coffee"]);
});

test("이미 가진 물건(에어팟)은 단서로 쓰지 않고 이어폰을 가점하지 않는다", () => {
  const r = parseClueText("에어팟을 이미 갖고 있어요");
  assert.deepEqual(r.recognized, []);
  assert.equal(r.unrecognized, true);
  // 아이폰 단서가 있어도 이어폰·워치 순서는 단서로 바뀌지 않는다
  for (const budgetId of BUDGETS.map((b) => b.id)) {
    const c: Conditions = { ...EMPTY_CONDITIONS, relation: "연인", occasion: "생일", budgetId, clues: ["iphone"] };
    for (const item of allCandidates(fullRun(c))) {
      if (item.gift.id === "earbuds" || item.gift.id === "smartwatch") {
        assert.deepEqual(item.matchedClues, []);
        assert.equal(item.clueReason, null);
      }
    }
  }
});

test("버튼과 문장에서 같은 단서가 나와도 한 번만 반영", () => {
  const fromText = parseClueText("집에서 커피를 내리고 핸드드립도 해요").recognized;
  assert.deepEqual(fromText, ["home-coffee"]);
  const merged = mergeClues(["home-coffee"], fromText, ["home-coffee", "cafe"]);
  assert.deepEqual(merged, ["home-coffee", "cafe"]);
  const once = fullRun({ ...friendBirthday35, clues: merged });
  const twice = fullRun({ ...friendBirthday35, clues: ["home-coffee", "home-coffee", "cafe"] as ClueId[] });
  const coffee = once.primary.find((item) => item.gift.id === "coffee")!;
  assert.equal(coffee.matchedClues.length, 1);
  assert.equal(coffee.relevance.weighted, CLUE_WEIGHTS.clue + CLUE_WEIGHTS.relation + CLUE_WEIGHTS.occasion);
  assert.deepEqual(twice.primary.find((item) => item.gift.id === "coffee")!.matchedClues, ["home-coffee"]);
});

test("미인식 문장은 단서 없이 unrecognized로 알리고, 빈 입력은 아무것도 아니다", () => {
  assert.deepEqual(parseClueText("고양이를 키워요"), { recognized: [], negated: [], unrecognized: true });
  assert.deepEqual(parseClueText("   "), { recognized: [], negated: [], unrecognized: false });
});

test("미인식 표현 제안: 길이 제한, 연락처·이메일로 보이는 값은 보내지 않는다", () => {
  assert.equal(suggestionBlockedReason("고양이를 키워요"), null);
  assert.ok(suggestionBlockedReason(""));
  assert.ok(suggestionBlockedReason("a".repeat(41)));
  assert.ok(suggestionBlockedReason("연락 주세요 010-1234-5678"));
  assert.ok(suggestionBlockedReason("me@example.com"));
});

test("대표 사례: 친구/생일/3~5만원 — 단서 없음 → 집에서 커피를 내려요 → 해제", () => {
  const before = fullRun(friendBirthday35);
  const withClue = fullRun({ ...friendBirthday35, clues: ["home-coffee"] });
  const after = fullRun({ ...friendBirthday35, clues: [] });

  // 단서는 후보 집합을 바꾸지 않는다
  assert.deepEqual(new Set(ids(withClue.primary)), new Set(ids(before.primary)));
  assert.equal(withClue.primaryTotal, before.primaryTotal);
  // 핸드드립 세트가 같은 예산 적합도 안에서 맨 앞으로, 이유는 그 카드에만
  const top = withClue.primary[0];
  assert.equal(top.gift.id, "coffee");
  assert.equal(top.clueReason, "집에서 커피를 내린다고 하셔서 드립할 때 쓰는 도구를 골랐어요.");
  for (const item of withClue.primary.slice(1)) {
    assert.equal(item.clueReason, null);
    assert.deepEqual(item.matchedClues, []);
  }
  assert.deepEqual(withClue.unmatchedClues, []);
  // 해제하면 단서 없음과 완전히 같다
  assert.deepEqual(ids(after.primary), ids(before.primary));
  assert.ok(before.primary.every((item) => item.clueReason === null && item.relevance.weighted === null));
});

test("단서가 일치하는 선물이 없으면 기존 후보를 그대로 보여주고 일치 표시를 하지 않는다", () => {
  // 자취 단서의 선물(프라이팬·식기·소형 가전)은 3~5만원과 겹치지 않는다
  const base = fullRun(friendBirthday35);
  const r = fullRun({ ...friendBirthday35, clues: ["new-home"] });
  assert.deepEqual(r.unmatchedClues, ["new-home"]);
  assert.equal(r.primaryTotal, base.primaryTotal);
  assert.ok(r.primaryTotal > 0);
  assert.ok(allCandidates(r).every((item) => item.matchedClues.length === 0 && item.clueReason === null));
  for (const id of giftsWithClue("new-home")) assert.ok(!ids(r.primary).includes(id), `예산 밖 ${id}`);
});

test("단서는 순서만: 모든 예산·관심사·단서 조합에서 후보 집합·예산 순서·제외 조건 유지", () => {
  let n = 0;
  const interestOptions = [[], ...INTERESTS.map((i) => [i])];
  for (const budget of BUDGETS) {
    for (const interests of interestOptions) {
      for (const excludeScent of [false, true]) {
        const base: Conditions = { ...friendBirthday35, budgetId: budget.id, interests, excludeScent };
        const plain = fullRun(base);
        for (const clue of CLUE_IDS) {
          const r = fullRun({ ...base, clues: [clue] });
          const label = `${budget.label}/${interests.join(",")}/${excludeScent}/${clue}`;
          assert.deepEqual(new Set(ids(r.primary)), new Set(ids(plain.primary)), label);
          assert.deepEqual(new Set(ids(r.otherAges)), new Set(ids(plain.otherAges)), label);
          assert.deepEqual(new Set(ids(r.scentCheck)), new Set(ids(plain.scentCheck)), label);
          // 예산 전체 적합 → 부분 적합 순서 유지
          const fits = r.primary.map((item) => item.budgetFit);
          const firstPartial = fits.indexOf("partial");
          if (firstPartial >= 0) assert.ok(fits.slice(firstPartial).every((f) => f === "partial"), label);
          // 같은 예산 적합도 안에서는 가중 점수 내림차순, 단서가 일치한 카드에만 이유
          for (let i = 1; i < r.primary.length; i++) {
            const [a, b] = [r.primary[i - 1], r.primary[i]];
            if (a.budgetFit === b.budgetFit) assert.ok(a.relevance.weighted! >= b.relevance.weighted!, label);
          }
          for (const item of allCandidates(r)) {
            assert.equal(item.clueReason !== null, item.matchedClues.length > 0, label);
            if (excludeScent) assert.equal(item.gift.scent === "yes", false, label);
          }
          n++;
        }
      }
    }
  }
  assert.equal(n, BUDGETS.length * 10 * 2 * CLUE_IDS.length);
});

test("가중 점수: 단서 +5, 관심사 +3, 관계 +2, 목적 +1 (관심사는 한 번만)", () => {
  const c: Conditions = { ...friendBirthday35, budgetId: "5-10", interests: ["요리"], clues: ["home-coffee"] };
  const coffee = fullRun(c).primary.find((item) => item.gift.id === "coffee")!;
  // coffee: 단서 일치 + 요리 관심사 + 친구 + 생일
  assert.equal(coffee.relevance.weighted, 5 + 3 + 2 + 1);
  assert.equal(coffee.relevance.interests, 1);
  // 단서를 고르지 않으면 가중 점수를 쓰지 않는다
  const plain = fullRun({ ...c, clues: [] }).primary.find((item) => item.gift.id === "coffee")!;
  assert.equal(plain.relevance.weighted, null);
});

test("단서 일치 선물도 예산 밖이면 나오지 않고, 일부만 맞으면 전체 적합 후보보다 앞서지 않는다", () => {
  // 카페 단서 → 텀블러(2~5만원). 3만원 이하에서는 partial, 5~10만원에서는 예산 밖
  const out = fullRun({ ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "5-10", clues: ["cafe"] });
  assert.ok(!ids(allCandidates(out)).includes("tumbler"));
  assert.deepEqual(out.unmatchedClues, ["cafe"]);
  const under3 = fullRun({ ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "under-3", clues: ["cafe"] });
  const tumblerIndex = ids(under3.primary).indexOf("tumbler");
  assert.ok(tumblerIndex >= 0);
  assert.equal(under3.primary[tumblerIndex].budgetFit, "partial");
  assert.ok(under3.primary.slice(0, tumblerIndex).every((item) => item.budgetFit === "fit"));
  assert.ok(under3.primary.slice(tumblerIndex + 1).every((item) => item.budgetFit === "partial"));
});

test("쇼핑몰 검색어: 모든 선물 종류에 하나씩, 기호 없이 구체적으로 (사용자 문장 아님)", () => {
  assert.deepEqual(Object.keys(MARKET_QUERIES).sort(), GIFTS.map((g) => g.id).sort());
  for (const [id, { query, accessoryWords }] of Object.entries(MARKET_QUERIES)) {
    assert.ok(query.trim().length >= 2, id);
    assert.doesNotMatch(query, /[·()/,]/, id);
    for (const word of accessoryWords ?? []) assert.ok(!query.includes(word), `${id}: 검색어에 부속품 단어 ${word}`);
  }
  assert.equal(MARKET_QUERIES.coffee.query, "핸드드립 드리퍼 세트");
});

test("AI 생성 예시 이미지: 향수 디스커버리 세트 선물 종류에만, 상품 사진 필드는 그대로", () => {
  const gift = GIFTS.find((g) => g.id === "perfume-discovery")!;
  assert.equal(gift.image, "/images/gifts/perfume-discovery-ai.webp");
  assert.equal(gift.imageType, "example");
  assert.equal(gift.imageGenerated, true);
  assert.equal(gift.imageAlt, "작은 향수 스프레이 다섯 개가 나란히 담긴 상자와 시향지");
  for (const product of gift.products) {
    assert.equal(product.image, undefined);
    assert.equal(product.imageType, "none");
  }
  // 다른 선물 종류는 AI 생성 표시가 없다
  for (const other of GIFTS.filter((g) => g.id !== gift.id)) assert.equal(other.imageGenerated, undefined, other.id);
});
