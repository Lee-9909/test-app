import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  BUDGETS,
  CATEGORY_OPTIONS,
  EMPTY_CONDITIONS,
  GIFTS,
  findSavedItem,
  getIdeaLink,
  getProductLinks,
  getRecommendations,
  giftBudgetFit,
  getBudgetStep,
  needsTaste,
  parseMaxBudget,
  priceInBudget,
  productBudgetFit,
  rangeBudgetFit,
  resolveBudget,
  type Conditions,
  type Product,
} from "../app/data/gifts";
import { parseWishlist, toggleCompareId, toggleWishlistId } from "../app/lib/wishlist";

const budget = (id: string) => {
  const found = BUDGETS.find((b) => b.id === id);
  assert.ok(found, `budget ${id}`);
  return found;
};

const base: Conditions = { ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "5-10" };
const allItems = (r: ReturnType<typeof getRecommendations>) => [...r.matched, ...r.others];

test("카테고리 선택지는 상관없음·패션·뷰티·리빙·디지털·건강·취미", () => {
  assert.deepEqual(CATEGORY_OPTIONS, ["상관없음", "패션", "뷰티", "리빙", "디지털", "건강", "취미"]);
});

test("예산 경계: min 초과 ~ max 이하", () => {
  assert.equal(priceInBudget(30000, budget("under-3")), true);
  assert.equal(priceInBudget(30000, budget("3-5")), false);
  assert.equal(priceInBudget(30001, budget("3-5")), true);
  assert.equal(priceInBudget(50000, budget("3-5")), true);
  assert.equal(priceInBudget(200000, budget("10-20")), true);
  assert.equal(priceInBudget(200000, budget("over-20")), false);
  assert.equal(priceInBudget(200001, budget("over-20")), true);
  // 모든 금액은 정확히 한 구간에만 속한다
  for (const price of [1, 29999, 30000, 30001, 50000, 100000, 100001, 200000, 200001, 5_000_000]) {
    assert.equal(BUDGETS.filter((b) => priceInBudget(price, b)).length, 1, `${price}원`);
  }
});

test("가격 범위: 경계 한 점만 닿으면 겹치지 않고, 일부만 겹치면 partial", () => {
  assert.equal(rangeBudgetFit({ min: 30000, max: 60000 }, budget("under-3")), "none");
  assert.equal(rangeBudgetFit({ min: 30000, max: 60000 }, budget("3-5")), "partial");
  assert.equal(rangeBudgetFit({ min: 10000, max: 30000 }, budget("under-3")), "fit");
  // 하한은 포함하지 않으므로, 범위 최저가가 정확히 하한이면 "전체 포함"이 아니라 일부만 겹침
  assert.equal(rangeBudgetFit({ min: 200000, max: 600000 }, budget("over-20")), "partial");
  assert.equal(rangeBudgetFit({ min: 30000, max: 50000 }, budget("3-5")), "partial");
  assert.equal(rangeBudgetFit({ min: 210000, max: 600000 }, budget("over-20")), "fit");
  assert.equal(rangeBudgetFit({ min: 10000, max: 30000 }, budget("3-5")), "none");
  assert.equal(rangeBudgetFit({ min: 200000, max: 600000 }, budget("10-20")), "none");
  assert.equal(rangeBudgetFit({ min: 50000, max: 50000 }, budget("3-5")), "fit");
  assert.equal(rangeBudgetFit({ min: 50000, max: 50000 }, budget("5-10")), "none");
});

test("기본 추천에는 예산 밖 선물을 섞지 않고, 예산 안(fit) 후보가 일부만 맞는(partial) 후보보다 앞선다", () => {
  for (const b of BUDGETS) {
    for (const category of CATEGORY_OPTIONS) {
      const r = getRecommendations({ ...base, budgetId: b.id, category }, 7);
      for (const list of [r.matched, r.others]) {
        const fits = list.map((item) => item.budgetFit);
        assert.ok(!fits.includes("none"), `${b.label}/${category} 예산 밖 포함`);
        const firstPartial = fits.indexOf("partial");
        if (firstPartial >= 0) assert.ok(!fits.slice(firstPartial).includes("fit"), `${b.label}/${category} 순서`);
        for (const item of list) {
          assert.equal(giftBudgetFit(item.gift, b), item.budgetFit);
          for (const product of item.products) assert.notEqual(productBudgetFit(product, b), "none");
        }
      }
      // "예산을 조금 늘리면" 영역은 현재 예산과 겹치지 않는 선물만
      for (const w of r.widenings.filter((w) => w.id === "wider-budget")) {
        for (const item of w.items) assert.equal(giftBudgetFit(item.gift, b), "none");
      }
    }
  }
});

test("예산 설명은 배지 판정과 일치: fit만 '전체가 … 안', partial은 겹치는 구간만", () => {
  for (const b of BUDGETS) {
    const r = getRecommendations({ ...base, budgetId: b.id }, 60);
    for (const item of allItems(r)) {
      assert.ok(item.budgetNote, item.gift.id);
      if (item.budgetFit === "fit") assert.match(item.budgetNote!, /전체가 선택한 예산/);
      if (item.budgetFit === "partial") {
        assert.match(item.budgetNote!, /구간만 선택한 예산/);
        assert.doesNotMatch(item.budgetNote!, /전체가/);
      }
      assert.doesNotMatch(item.reason, /예산/, "추천 이유 한 문장에는 예산 설명을 섞지 않음");
    }
  }
  // 20~60만원 숄더백 + "20만원 초과": 전체 포함으로 안내하지 않는다
  const r = getRecommendations({ ...base, relation: "연인", occasion: "기념일", budgetId: "over-20", category: "패션" }, 60);
  const bag = allItems(r).find((item) => item.gift.id === "shoulder-bag")!;
  assert.equal(bag.budgetFit, "partial");
  assert.match(bag.budgetNote!, /20만원 초과~60만원 구간만/);
});

const fakeProduct = (price: number, checked: boolean): Product => ({
  id: "test--p",
  kind: "product",
  giftId: "test",
  brand: "테스트",
  model: "모델",
  price,
  searchKeyword: "테스트 모델",
  priceRange: checked ? { min: price, max: price } : { min: price - 30000, max: price + 30000 },
  checkedAt: checked ? "2026-11-16" : undefined,
  imageType: "none",
  linkType: "search",
});

test("확인된 단일 가격과 참고 가격 범위를 다르게 판정", () => {
  // 확인 가격이 정확히 20만원이면 10~20만원에 포함, 20만원 초과에서는 제외
  assert.equal(productBudgetFit(fakeProduct(200000, true), budget("10-20")), "fit");
  assert.equal(productBudgetFit(fakeProduct(200000, true), budget("over-20")), "none");
  // 같은 대표값이어도 미확인 상품은 참고 범위(17~23만원)로 보고 양쪽 모두 일부만 겹침
  assert.equal(productBudgetFit(fakeProduct(200000, false), budget("10-20")), "partial");
  assert.equal(productBudgetFit(fakeProduct(200000, false), budget("over-20")), "partial");
});

test("최대 예산: 20만원 초과에서만 적용, 잘못된 입력은 오류", () => {
  assert.deepEqual(parseMaxBudget(""), { value: null, error: null });
  assert.deepEqual(parseMaxBudget("30"), { value: 300000, error: null });
  assert.deepEqual(parseMaxBudget(" 1,000 "), { value: 10000000, error: null });
  for (const bad of ["20", "15", "0", "-30", "abc", "30.5", "30만원", "10001"]) {
    assert.equal(parseMaxBudget(bad).value, null, bad);
    assert.ok(parseMaxBudget(bad).error, bad);
  }
  const w = resolveBudget({ budgetId: "over-20", maxBudget: 300000 })!;
  assert.deepEqual([w.min, w.max], [200000, 300000]);
  assert.equal(w.label, "20만원 초과~30만원 이하");
  // 다른 구간을 고르면 남아 있는 최대 예산 값은 무시
  assert.deepEqual(resolveBudget({ budgetId: "10-20", maxBudget: 300000 }), { min: 100000, max: 200000, label: "10~20만원" });
  assert.equal(resolveBudget({ budgetId: "over-20", maxBudget: null })!.max, Number.POSITIVE_INFINITY);
  assert.equal(resolveBudget({ budgetId: "over-20", maxBudget: 150000 })!.max, Number.POSITIVE_INFINITY);

  const cond: Conditions = { ...base, relation: "연인", occasion: "기념일", age: "20대", category: "패션", budgetId: "over-20" };
  const capped = getRecommendations({ ...cond, maxBudget: 300000 }, 60);
  assert.equal(capped.budget?.max, 300000);
  for (const item of allItems(capped)) {
    assert.notEqual(giftBudgetFit(item.gift, { min: 200000, max: 300000 }), "none");
    assert.ok(item.gift.priceMin < 300000, `${item.gift.id} 최저 참고가가 30만원 이상`);
  }
  // 30~80만원 코트는 최대 30만원과 경계 한 점만 닿으므로 제외
  assert.ok(!allItems(capped).some((item) => item.gift.id === "coat"));
  assert.deepEqual(
    allItems(getRecommendations({ ...cond, budgetId: "10-20", maxBudget: 300000 }, 60)).map((i) => i.gift.id),
    allItems(getRecommendations({ ...cond, budgetId: "10-20", maxBudget: null }, 60)).map((i) => i.gift.id),
  );
  // 최대 예산을 넣었으면 "최대 예산 없이 보기"를 제안
  const step = getBudgetStep({ budgetId: "over-20", maxBudget: 300000 })!;
  assert.equal(step.action, "최대 예산 없이 보기");
  assert.deepEqual(step.patch, { maxBudget: null });
});

test("향 제품 제외 / 사이즈 선택 없는 선물 필터", () => {
  for (const b of BUDGETS) {
    const r = getRecommendations({ ...base, budgetId: b.id, excludeScent: true, excludeSize: true }, 50);
    const items = [...allItems(r), ...r.widenings.flatMap((w) => w.items)];
    assert.ok(items.every((item) => item.gift.scent !== "yes" && item.gift.size !== "required"));
  }
  // 불확실(unknown) 항목은 빼지 않고 확인 필요로 알린다
  const r = getRecommendations({ ...base, budgetId: "10-20", category: "뷰티", excludeScent: true }, 50);
  const unknown = allItems(r).filter((item) => item.gift.scent === "unknown");
  assert.ok(unknown.length > 0);
  assert.ok(unknown.every((item) => item.cautions.some((c) => c.includes("향"))));
});

test("취향을 잘 모르겠어요: 사이즈·향이 필요한 선물 순위를 낮추되 선택한 카테고리는 유지", () => {
  const cond: Conditions = { ...base, relation: "연인", occasion: "기념일", budgetId: "over-20", category: "패션", age: "20대" };
  const normal = getRecommendations(cond, 7);
  const unsure = getRecommendations({ ...cond, unsureTaste: true }, 7);
  assert.ok(allItems(unsure).every((item) => item.gift.category === "패션"));
  // 예산 판정 그룹(전체 포함 → 일부만)이 먼저이고, 취향 패널티는 같은 그룹 안의 순서를 바꾼다
  const firstPartial = (r: typeof normal) => r.matched.find((item) => item.budgetFit === "partial")!;
  assert.ok(needsTaste(firstPartial(normal).gift), "기본: 일부만 맞는 그룹의 1순위는 사이즈가 필요한 의류");
  assert.equal(needsTaste(firstPartial(unsure).gift), false);
  // 사이즈 필요 선물도 순위만 낮아지고 제외되지는 않는다
  assert.ok(allItems(unsure).some((item) => needsTaste(item.gift)));
});

test("결과가 없으면 진단 정보와 다음 예산을 돌려준다", () => {
  const r = getRecommendations({ ...base, budgetId: "under-3", category: "디지털" }, 7);
  assert.equal(allItems(r).length, 0);
  assert.ok(r.diagnostics.outOfBudget > 0);
  assert.deepEqual(r.budgetStep?.patch, { budgetId: "3-5", maxBudget: null });
  assert.equal(r.budgetStep?.action, "예산을 3~5만원으로 바꾸기");
  assert.equal(getRecommendations({ ...base, budgetId: "over-20" }).budgetStep, null);
});

test("고유 ID: 선물 아이디어·상품 ID가 겹치지 않고 모두 찾을 수 있다", () => {
  const ids = [...GIFTS.map((g) => g.id), ...GIFTS.flatMap((g) => g.products.map((p) => p.id))];
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.ok(findSavedItem(id), id);
  assert.equal(findSavedItem("없는-id"), null);
});

test("데이터 정합성: 속성·확인할 점·이미지 파일", () => {
  for (const gift of GIFTS) {
    assert.equal(gift.kind, "idea");
    assert.ok(gift.checkPoints.length > 0, `${gift.id} 확인할 점`);
    assert.ok(["yes", "no", "unknown"].includes(gift.scent), `${gift.id} scent`);
    assert.ok(["required", "none", "unknown"].includes(gift.size), `${gift.id} size`);
    assert.ok(gift.priceMin <= gift.priceMax, `${gift.id} 가격 범위`);
    if (gift.image) {
      assert.equal(gift.imageType, "example");
      assert.ok(existsSync(join(process.cwd(), "public", gift.image)), `${gift.id} 이미지 파일`);
    } else {
      assert.equal(gift.imageType, "none");
    }
    for (const product of gift.products) {
      assert.equal(product.giftId, gift.id);
      // 확인 날짜가 없는 상품은 가격·판매 정보가 확인된 것처럼 다루지 않는다
      if (!product.checkedAt) assert.equal(product.kakaoGiftUrl, undefined);
      assert.equal(product.imageType, product.image ? "product" : "none");
    }
  }
});

test("구매 링크: 검색 링크 문구와 인코딩", () => {
  const knit = GIFTS.find((g) => g.id === "knit")!;
  const link = getIdeaLink(knit);
  assert.equal(link.label, "이 종류 상품 찾기");
  assert.equal(new URL(link.url).searchParams.get("query"), knit.searchKeyword);
  const jewelry = GIFTS.find((g) => g.id === "jewelry")!;
  assert.equal(new URL(getIdeaLink(jewelry).url).searchParams.get("query"), "실버 주얼리 (목걸이·반지)");
  for (const gift of GIFTS) {
    for (const product of gift.products) {
      const links = getProductLinks(product);
      const search = links.find((l) => l.type === "search")!;
      assert.equal(search.label, "이 상품 검색하기");
      assert.equal(new URL(search.url).searchParams.get("query"), `${product.brand} ${product.model}`);
      if (product.linkType === "search") assert.equal(links.length, 1);
    }
  }
  // "에어 포스 1 '07" 같은 특수문자도 올바르게 인코딩
  const af1 = GIFTS.find((g) => g.id === "sneakers")!.products.find((p) => p.model.includes("'07"))!;
  const af1Url = getProductLinks(af1)[0].url;
  assert.ok(!/\s/.test(af1Url), "공백이 인코딩되어야 함");
  assert.equal(new URL(af1Url).searchParams.get("query"), "나이키 에어 포스 1 '07");
});

test("찜 저장값 파싱과 비교 최대 3개", () => {
  assert.deepEqual(parseWishlist(null), []);
  assert.deepEqual(parseWishlist("깨진값"), []);
  assert.deepEqual(parseWishlist('{"a":1}'), []);
  assert.deepEqual(parseWishlist('["knit","knit",3,"없는-id","coat"]', (id) => Boolean(findSavedItem(id))), ["knit", "coat"]);
  assert.deepEqual(toggleWishlistId(["a"], "b"), ["a", "b"]);
  assert.deepEqual(toggleWishlistId(["a", "b"], "a"), ["b"]);
  assert.deepEqual(toggleCompareId(["a", "b", "c"], "d"), ["a", "b", "c"]);
  assert.deepEqual(toggleCompareId(["a", "b", "c"], "b"), ["a", "c"]);
});
