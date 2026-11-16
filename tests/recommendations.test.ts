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
  needsTaste,
  priceInBudget,
  rangeBudgetFit,
  type Conditions,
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
          for (const product of item.products) assert.notEqual(rangeBudgetFit(product.priceRange, b), "none");
        }
      }
      // "예산을 조금 늘리면" 영역은 현재 예산과 겹치지 않는 선물만
      for (const w of r.widenings.filter((w) => w.id === "wider-budget")) {
        for (const item of w.items) assert.equal(giftBudgetFit(item.gift, b), "none");
      }
    }
  }
});

test("예산 문구: '범위 안'은 fit일 때만, partial은 '일부만' 문구", () => {
  const r = getRecommendations({ ...base, budgetId: "10-20" }, 50);
  for (const item of allItems(r)) {
    if (item.budgetFit === "fit") assert.match(item.reason, /범위 안에 있어요/);
    if (item.budgetFit === "partial") {
      assert.match(item.reason, /일부만/);
      assert.doesNotMatch(item.reason, /범위 안에 있어요/);
    }
  }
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
  assert.ok(needsTaste(normal.matched[0].gift), "기본 1순위는 사이즈가 필요한 의류");
  assert.equal(needsTaste(unsure.matched[0].gift), false);
  // 사이즈 필요 선물도 순위만 낮아지고 제외되지는 않는다
  assert.ok(allItems(unsure).some((item) => needsTaste(item.gift)));
});

test("결과가 없으면 진단 정보와 다음 예산을 돌려준다", () => {
  const r = getRecommendations({ ...base, budgetId: "under-3", category: "디지털" }, 7);
  assert.equal(allItems(r).length, 0);
  assert.ok(r.diagnostics.outOfBudget > 0);
  assert.equal(r.nextBudget?.id, "3-5");
  assert.equal(getRecommendations({ ...base, budgetId: "over-20" }).nextBudget, null);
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
