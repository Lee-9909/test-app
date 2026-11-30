import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { SEARCH_SITES } from "../app/data/search-sites";
import {
  BUDGETS,
  confirmedScentFreeProducts,
  checkAgainstConditions,
  getIdeaLinks,
  getSelectionTips,
  CATEGORY_OPTIONS,
  EMPTY_CONDITIONS,
  GIFTS,
  findSavedItem,
  isKnownItemId,
  getIdeaLink,
  getProductLinks,
  getRecommendations,
  giftBudgetFit,
  getBudgetStep,
  describeShortage,
  INTERESTS,
  CATEGORIES,
  RELATIONS,
  OCCASIONS,
  MIN_RESULTS,
  type Interest,
  type Recommendation,
  type RecommendationResult,
  needsTaste,
  parseMaxBudget,
  priceInBudget,
  productBudgetFit,
  rangeBudgetFit,
  resolveBudget,
  type Conditions,
  type Product,
} from "../app/data/gifts";
import { parseRemovedNotice, parseWishlist, pruneWishlist, toggleCompareId, toggleWishlistId } from "../app/lib/wishlist";

const budget = (id: string) => {
  const found = BUDGETS.find((b) => b.id === id);
  assert.ok(found, `budget ${id}`);
  return found;
};

const base: Conditions = { ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "5-10" };
const allItems = (r: ReturnType<typeof getRecommendations>) => [...r.primary, ...r.otherAges];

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
      for (const list of [r.primary, r.otherAges]) {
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
      for (const w of r.alternatives.filter((w) => w.id === "wider-budget")) {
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
  searchSite: "danawa",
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

test("향 제품 제외: 향 있음·불확실은 기본 추천과 대안에서 빼고, 불확실은 별도 영역(기본 추천 수 제외)으로", () => {
  for (const b of BUDGETS) {
    const r = getRecommendations({ ...base, budgetId: b.id, excludeScent: true, excludeSize: true }, 50);
    const items = [...allItems(r), ...r.alternatives.flatMap((w) => w.items)];
    assert.ok(items.every((item) => item.gift.scent === "no" && item.gift.size !== "required"));
    // 별도 영역: 향만 불확실하고 사이즈 제외 조건은 지킨다. 기본 추천과 겹치지 않는다
    assert.ok(r.scentCheck.every((item) => item.gift.scent === "unknown" && item.gift.size !== "required"));
    const primaryIds = new Set(ids(allItems(r)));
    assert.ok(r.scentCheck.every((item) => !primaryIds.has(item.gift.id)));
  }
  const r = getRecommendations({ ...base, budgetId: "10-20", category: "뷰티", excludeScent: true }, 50);
  assert.ok(r.scentCheckTotal > 0);
  assert.ok(r.scentCheck.every((item) => item.cautions.some((c) => c.includes("향"))));
  // 기본 추천 수에는 넣지 않는다
  assert.equal(r.primaryTotal, r.primary.length);
  assert.ok(r.primary.every((item) => item.gift.scent === "no"));
  // 향 제품 제외를 끄면 별도 영역은 없다
  assert.equal(getRecommendations({ ...base, budgetId: "10-20", category: "뷰티" }, 50).scentCheckTotal, 0);
});

test("사이즈 선택 없는 선물: 사이즈가 필요한 선물만 빼고, 불확실은 남겨 확인 필요로 알린다", () => {
  const r = getRecommendations({ ...base, budgetId: "over-20", excludeSize: true }, 100);
  assert.ok(allItems(r).every((item) => item.gift.size !== "required"));
  const unknown = allItems(r).filter((item) => item.gift.size === "unknown");
  assert.ok(unknown.length > 0);
  assert.ok(unknown.every((item) => item.cautions.some((c) => c.includes("사이즈"))));
});

test("취향을 잘 모르겠어요: 사이즈·향이 필요한 선물 순위를 낮추되 선택한 카테고리는 유지", () => {
  const cond: Conditions = { ...base, relation: "연인", occasion: "기념일", budgetId: "over-20", category: "패션", age: "20대" };
  const normal = getRecommendations(cond, 7);
  const unsure = getRecommendations({ ...cond, unsureTaste: true }, 7);
  assert.ok(allItems(unsure).every((item) => item.gift.category === "패션"));
  // 예산 판정 그룹(전체 포함 → 일부만)이 먼저이고, 취향 패널티는 같은 그룹 안의 순서를 바꾼다
  const firstPartial = (r: typeof normal) => r.primary.find((item) => item.budgetFit === "partial")!;
  assert.ok(needsTaste(firstPartial(normal).gift), "기본: 일부만 맞는 그룹의 1순위는 사이즈가 필요한 의류");
  assert.equal(needsTaste(firstPartial(unsure).gift), false);
  // 사이즈 필요 선물도 순위만 낮아지고 제외되지는 않는다
  assert.ok(allItems(unsure).some((item) => needsTaste(item.gift)));
});

test("결과가 없으면 진단 정보와 다음 예산을 돌려준다", () => {
  const r = getRecommendations({ ...base, budgetId: "under-3", category: "건강" }, 7);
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
      if (!product.checkedAt) assert.equal(product.officialUrl, undefined, `${product.id} 확인 날짜 없는 공식몰 링크`);
      if (product.image) {
        // 개별 상품 사진은 상품 전용 폴더의 실제 사진만. 선물 종류 예시 사진을 재사용하지 않는다
        assert.ok(product.image.startsWith("/images/products/"), `${product.id} 사진 경로`);
        assert.notEqual(product.image, gift.image, `${product.id} 예시 사진 재사용`);
        assert.ok(existsSync(join(process.cwd(), "public", product.image)), `${product.id} 사진 파일`);
        assert.ok(product.imageCredit, `${product.id} 사진 출처`);
        assert.ok(product.imageSourceUrl?.startsWith("https://"), `${product.id} 사진 근거 링크`);
      }
    }
  }
});

/** 검색 링크 주소에서 검색어를 읽는다 (사이트마다 파라미터 이름이 다름) */
const queryOf = (url: string) => {
  const u = new URL(url);
  return u.searchParams.get("query") ?? u.searchParams.get("keyword");
};
const SITE_HOSTS: Record<string, string> = {
  danawa: "search.danawa.com",
  kyobo: "search.kyobobook.co.kr",
  musinsa: "www.musinsa.com",
  ohouse: "ohou.se",
  idus: "www.idus.com",
  "kakao-gift": "gift.kakao.com",
};

test("구매 링크: 카테고리별 확인된 검색처, 검색어 분리, 브랜드 상품은 브랜드+모델+옵션", () => {
  for (const gift of GIFTS) {
    // 서로 다른 상품을 묶은 이름은 검색어를 나눠 관리한다 (기호를 넣지 않음)
    assert.ok(gift.searchTerms.length > 0, gift.id);
    for (const term of gift.searchTerms) assert.doesNotMatch(term, /[·()\/,]/, `${gift.id} 검색어 "${term}"`);
    assert.ok(SEARCH_SITES[gift.searchSite], gift.id);
    const links = getIdeaLinks(gift);
    assert.deepEqual(links.map((l) => queryOf(l.url)), gift.searchTerms, gift.id);
    for (const link of links) {
      assert.equal(new URL(link.url).hostname, SITE_HOSTS[gift.searchSite], gift.id);
      assert.equal(link.type, "search");
      assert.equal(link.budgetApplied, false);
      assert.equal(link.affiliate, false);
    }
    for (const product of gift.products) {
      const plinks = getProductLinks(product);
      const search = plinks.find((l) => l.type === "search")!;
      assert.equal(search.label, "이 상품 검색하기");
      const expected = [product.brand, product.model, product.color].filter(Boolean).join(" ");
      assert.equal(queryOf(search.url), expected);
      assert.equal(new URL(search.url).hostname, SITE_HOSTS[gift.searchSite]);
      assert.ok(plinks.every((l) => !l.affiliate));
    }
  }
  // 카테고리에 맞는 검색처
  const site = (id: string) => GIFTS.find((g) => g.id === id)!.searchSite;
  assert.equal(site("earbuds"), "danawa");
  assert.equal(site("book"), "kyobo");
  assert.equal(site("knit"), "musinsa");
  assert.equal(site("diffuser"), "ohouse");
  assert.equal(site("cosmetics"), "kakao-gift");
  assert.equal(site("custom-ring"), "idus");
  // 복합 이름은 상품별 검색어로
  assert.deepEqual(GIFTS.find((g) => g.id === "lip-sun")!.searchTerms, ["선크림", "립밤"]);
  // "에어 포스 1 '07" 같은 특수문자도 올바르게 인코딩
  const af1 = GIFTS.find((g) => g.id === "sneakers")!.products.find((p) => p.model.includes("'07"))!;
  const af1Url = getProductLinks(af1)[0].url;
  assert.ok(!/\s/.test(af1Url), "공백이 인코딩되어야 함");
  assert.equal(queryOf(af1Url), "나이키 에어 포스 1 '07");
  // 색상 옵션이 있는 확인 상품은 옵션까지 검색어에 넣는다
  const m171 = GIFTS.find((g) => g.id === "wireless-mouse")!.products.find((p) => p.model.includes("M171"))!;
  assert.equal(m171.searchKeyword, "로지텍 M171 무선 마우스 블루");
  // 찜·비교용 대표 링크
  assert.equal(getIdeaLink(GIFTS.find((g) => g.id === "knit")!).label, "이 종류 상품 찾기");
});

test("구매 링크: 가격 필터가 확인된 검색처(무신사)에만 예산을 넘기고, 나머지는 예산 미적용으로 표시", () => {
  for (const b of BUDGETS) {
    const r = getRecommendations({ ...base, budgetId: b.id }, 100);
    for (const item of [...allItems(r), ...altItems(r)]) {
      for (const link of item.searchLinks) {
        const u = new URL(link.url);
        if (item.gift.searchSite === "musinsa") {
          assert.equal(link.budgetApplied, true, item.gift.id);
          if (b.min > 0) assert.ok(Number(u.searchParams.get("minPrice")) > 0);
          else assert.equal(u.searchParams.get("minPrice"), null);
          if (Number.isFinite(b.max)) assert.ok(Number(u.searchParams.get("maxPrice")) > 0);
          else assert.equal(u.searchParams.get("maxPrice"), null);
        } else {
          assert.equal(link.budgetApplied, false, item.gift.id);
          assert.equal(u.searchParams.get("minPrice"), null, `${item.gift.id} 확인하지 않은 가격 파라미터`);
          assert.equal(u.searchParams.get("maxPrice"), null);
        }
      }
    }
  }
  // 선택한 예산 값이 그대로 들어간다
  const r = getRecommendations({ ...base, budgetId: "5-10", category: "패션" }, 100);
  const u = new URL(r.primary[0].searchLinks[0].url);
  assert.equal(u.searchParams.get("minPrice"), "50000");
  assert.equal(u.searchParams.get("maxPrice"), "100000");
});

test("구매 연결: 정확한 상품을 확인한 경우 그 상품 페이지를 먼저, 아니면 종류 검색", () => {
  const r = getRecommendations({ ...base, budgetId: "under-3", category: "디지털" }, 100);
  const mouse = r.primary.find((i) => i.gift.id === "wireless-mouse")!;
  assert.equal(mouse.primaryLink.type, "price-compare");
  assert.match(mouse.primaryLinkName, /로지텍 M1(71|85)/);
  assert.match(mouse.primaryLink.url, /^https:\/\/prod\.danawa\.com\/info\/\?pcode=/);
  // 확인된 상품이 예산 밖이면 종류 검색으로
  const r2 = getRecommendations({ ...base, budgetId: "3-5", category: "디지털" }, 100);
  const mouse2 = r2.primary.find((i) => i.gift.id === "wireless-mouse")!;
  assert.equal(mouse2.primaryLink.type, "search");
  // 확인된 상품이 없는 종류는 검색
  const knit = getRecommendations({ ...base, budgetId: "over-20", category: "패션" }, 100).primary.find((i) => i.gift.id === "knit")!;
  assert.equal(knit.primaryLink.type, "search");
  assert.equal(knit.primaryLinkName, "캐시미어 니트");
});

test("상품 단위 무향 확인은 근거가 있을 때만 쓰고, 선물 종류의 향 여부는 바꾸지 않는다", () => {
  const p = (scent: Product["scent"], scentSource?: string): Product => ({ ...fakeProduct(20000, true), scent, scentSource });
  assert.equal(confirmedScentFreeProducts([p("no", "제조사 상품 페이지 ‘무향’ 표기")]).length, 1);
  assert.equal(confirmedScentFreeProducts([p("no")]).length, 0, "근거 없는 무향 표시는 쓰지 않음");
  assert.equal(confirmedScentFreeProducts([p("yes", "x"), p("unknown", "x"), p(undefined)]).length, 0);
  // 핸드크림 세트는 종류 전체를 유향·무향으로 단정하지 않는다
  assert.equal(GIFTS.find((g) => g.id === "cosmetics")!.scent, "unknown");
  assert.equal(GIFTS.find((g) => g.id === "diffuser")!.scent, "yes");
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

// ───────── 카테고리·관심사 매칭 정책 ─────────

const ids = (items: Recommendation[]) => items.map((item) => item.gift.id);
const altItems = (r: RecommendationResult) => r.alternatives.flatMap((a) => a.items);
const friend: Conditions = { ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일" };

/** 기본 추천·다른 연령대·대안 사이에 같은 선물이 두 번 나오지 않는다 */
function assertNoDuplicates(r: RecommendationResult, label: string) {
  const all = [...ids(r.primary), ...ids(r.otherAges), ...ids(altItems(r))];
  assert.equal(new Set(all).size, all.length, `${label} 중복: ${all.join(",")}`);
}

/** 정렬 계약: 예산 fit → partial, 같은 예산 그룹 안에서 관심사 일치 수와 나머지 점수는 줄어들기만 한다 */
function assertOrdered(list: Recommendation[], label: string) {
  const key = (i: Recommendation) => [i.budgetFit === "partial" ? 1 : 0, -i.relevance.interests, -i.relevance.rest];
  for (let n = 1; n < list.length; n++) {
    const [a, b] = [key(list[n - 1]), key(list[n])];
    const cmp = a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
    assert.ok(cmp <= 0, `${label}: ${list[n - 1].gift.id} → ${list[n].gift.id} 순서`);
  }
}

test("대표 사례: 친구/생일/리빙/여행/10~20만원 — 여행 태그 없는 커피포트·프라이팬은 기본 추천에 없음", () => {
  const cond: Conditions = { ...friend, category: "리빙", interests: ["여행"], budgetId: "10-20" };
  const r = getRecommendations(cond, 7);
  for (const item of [...r.primary, ...r.otherAges]) assert.ok(item.gift.interests.includes("여행"), item.gift.id);
  for (const id of ["kitchen-appliance", "cookware"]) assert.ok(!ids([...r.primary, ...r.otherAges]).includes(id), id);
  // 태그 정리 후 리빙에는 여행 태그가 있는 선물이 없어 기본 추천이 비어 있다
  assert.equal(r.primaryTotal, 0);
  const shortage = describeShortage(cond, r)!;
  assert.equal(shortage.headline, "현재 등록된 선물 중 10~20만원 예산·리빙 카테고리에서 여행 관심사에 맞는 아이디어가 없어요.");
  assert.ok(shortage.reasons.some((reason) => reason.includes("관심사 태그가 선택한 관심사(여행)와 일치하지 않아")));
  // 20만원 초과로 바꿔도 리빙·여행 후보가 생기지 않으므로 예산 변경을 제안하지 않는다
  assert.equal(r.budgetStep, null);
  assert.ok(!r.alternatives.some((a) => a.id === "wider-budget"));
  // 다른 카테고리 대안은 예산·관심사를 유지한다
  const other = r.alternatives.find((a) => a.id === "other-category")!;
  assert.ok(other.items.length > 0);
  for (const item of other.items) {
    assert.notEqual(item.gift.category, "리빙");
    assert.ok(item.gift.interests.includes("여행"), item.gift.id);
    assert.notEqual(giftBudgetFit(item.gift, budget("10-20")), "none");
  }
  assert.ok(other.changed[0].includes("카테고리 리빙"));
  assert.ok(other.kept.some((k) => k.includes("예산 10~20만원")) && other.kept.some((k) => k.includes("관심사 여행")));
  assertNoDuplicates(r, "리빙/여행");
});

test("대표 사례: 친구/생일/취미/게임/3~5만원 — 게임 무관 상품 제외, 게임 후보가 소분류 중복 때문에 밀리지 않음", () => {
  const r = getRecommendations({ ...friend, category: "취미", interests: ["게임"], budgetId: "3-5" }, 7);
  const primary = ids(r.primary);
  for (const id of ["travel-pouch", "photo-book", "diy-kit"]) assert.ok(!primary.includes(id), id);
  // 게임 소분류 두 상품이 (같은 소분류여도) 맨 앞 두 자리를 차지한다
  assert.deepEqual([...primary].sort(), ["board-game", "game-card"]);
  for (const item of r.primary) assert.ok(item.matchedInterests.includes("게임"));
  assertNoDuplicates(r, "취미/게임");
});

test("대표 사례: 친구/생일/취미/여행/10~20만원 — 음악 태그만 있는 턴테이블을 여행 추천으로 보여주지 않음", () => {
  const r = getRecommendations({ ...friend, category: "취미", interests: ["여행"], budgetId: "10-20" }, 7);
  assert.ok(![...ids(r.primary), ...ids(r.otherAges), ...ids(altItems(r))].includes("turntable"));
  for (const item of altItems(r)) {
    assert.ok(item.gift.interests.includes("여행"), item.gift.id);
    assert.ok(item.evidence.some((e) => e.includes("관심사 여행")), `${item.gift.id} 근거`);
  }
});

test("6개 카테고리 × 9개 관심사 × 5개 예산: 기본 추천은 카테고리를 지키고 관심사가 하나 이상 일치", () => {
  let checked = 0;
  for (const category of CATEGORIES) {
    for (const interest of INTERESTS) {
      for (const b of BUDGETS) {
        const label = `${category}/${interest}/${b.label}`;
        const cond: Conditions = { ...friend, category, interests: [interest], budgetId: b.id };
        const r = getRecommendations(cond, 7);
        for (const item of [...r.primary, ...r.otherAges]) {
          assert.equal(item.gift.category, category, label);
          assert.ok(item.gift.interests.includes(interest), `${label} ${item.gift.id}`);
          assert.deepEqual(item.matchedInterests, [interest], label);
          assert.notEqual(item.budgetFit, "none", label);
        }
        assert.ok(r.primary.every((item) => item.ageFit !== "miss"), label);
        assert.ok(r.primaryTotal >= r.primary.length && r.otherAgesTotal >= r.otherAges.length, label);
        // 대안도 관심사는 유지하고, 바꾼 조건 하나 외에는 그대로
        for (const alt of r.alternatives) {
          assert.ok(alt.total >= alt.items.length, label);
          for (const item of alt.items) {
            assert.ok(item.gift.interests.includes(interest), `${label} 대안 ${item.gift.id}`);
            if (alt.id === "wider-budget" || alt.id === "lower-budget") {
              assert.equal(item.gift.category, category, label);
              assert.equal(giftBudgetFit(item.gift, b), "none", label);
              if (alt.id === "lower-budget") assert.ok(item.gift.priceMin < b.min || b.min === 0, label);
            } else {
              assert.notEqual(item.gift.category, category, label);
              assert.notEqual(giftBudgetFit(item.gift, b), "none", label);
            }
          }
        }
        // 예산 변경 제안은 실제로 새 관심사 후보가 생길 때만
        if (r.budgetStep) {
          assert.ok((r.budgetStep.newCandidates ?? 0) > 0, label);
          const all = getRecommendations(cond, 100);
          const before = new Set([...ids(all.primary), ...ids(all.otherAges)]);
          const next = getRecommendations({ ...cond, ...r.budgetStep.patch }, 100);
          const fresh = [...next.primary, ...next.otherAges].filter((item) => !before.has(item.gift.id));
          assert.ok(fresh.length > 0, `${label} 예산 변경 후 새 후보 없음`);
        }
        assertOrdered(r.primary, label);
        assertNoDuplicates(r, label);
        checked++;
      }
    }
  }
  assert.equal(checked, 6 * 9 * 5);
});

test("관심사 미선택이면 관심사로 후보를 제한하지 않는다", () => {
  for (const category of CATEGORY_OPTIONS) {
    const r = getRecommendations({ ...friend, category, budgetId: "5-10" }, 100);
    const expected = GIFTS.filter(
      (g) => (category === "상관없음" || g.category === category) && giftBudgetFit(g, budget("5-10")) !== "none",
    ).length;
    assert.equal(r.primaryTotal + r.otherAgesTotal, expected, category);
    assert.equal(r.diagnostics.removedByInterest, 0);
  }
  // 관심사 태그가 비어 있는 선물(침구 등)도 관심사를 고르지 않으면 후보가 된다
  const living = getRecommendations({ ...friend, category: "리빙", budgetId: "over-20" }, 100);
  assert.ok(ids(living.primary).includes("bedding"));
});

test("여러 관심사는 OR: 하나 이상 일치하면 포함, 많이 일치할수록 앞", () => {
  const interests: Interest[] = ["게임", "여행"];
  const cond: Conditions = { ...friend, interests, budgetId: "5-10" };
  const r = getRecommendations(cond, 100);
  const all = [...r.primary, ...r.otherAges];
  assert.ok(all.some((i) => i.gift.interests.includes("게임") && !i.gift.interests.includes("여행")));
  assert.ok(all.some((i) => i.gift.interests.includes("여행") && !i.gift.interests.includes("게임")));
  for (const item of all) assert.ok(item.gift.interests.some((i) => interests.includes(i)), item.gift.id);
  assertOrdered(r.primary, "게임·여행");
  // 하나씩 고른 결과의 합집합과 같다
  const union = new Set([
    ...ids(getRecommendations({ ...cond, interests: ["게임"] }, 100).primary),
    ...ids(getRecommendations({ ...cond, interests: ["여행"] }, 100).primary),
  ]);
  assert.deepEqual(new Set(ids(r.primary)), union);
});

test("카테고리 상관없음 + 관심사: 모든 카테고리에서 관심사 일치 선물만, 다른 카테고리 대안 없음", () => {
  const r = getRecommendations({ ...friend, interests: ["음악"], budgetId: "10-20" }, 100);
  assert.ok(new Set(r.primary.map((i) => i.gift.category)).size > 1);
  for (const item of [...r.primary, ...r.otherAges]) assert.ok(item.gift.interests.includes("음악"));
  assert.equal(r.alternatives.filter((a) => a.id === "other-category").length, 0);
});

test("연령대 불일치: 다른 연령대 목록도 카테고리·예산·관심사 기준은 같고, 대안은 연령대 완화를 표시", () => {
  const cond: Conditions = { ...friend, age: "50대 이상", category: "디지털", interests: ["IT"], budgetId: "5-10" };
  const r = getRecommendations(cond, 7);
  assert.ok(r.otherAges.length > 0);
  for (const item of r.otherAges) {
    assert.equal(item.ageFit, "miss");
    assert.equal(item.gift.category, "디지털");
    assert.ok(item.gift.interests.includes("IT"));
    assert.ok(item.unmatchedConditions.includes("연령대 50대 이상"));
    assert.ok(!item.evidence.some((e) => e.startsWith("연령대")), "맞지 않는 연령대를 근거로 쓰지 않음");
  }
  for (const alt of r.alternatives) {
    const hasMiss = alt.items.some((i) => i.ageFit === "miss");
    assert.equal(alt.relaxesAge, hasMiss, alt.id);
    if (hasMiss) assert.match(alt.description, /연령대 조건도 완화/);
  }
  const shortage = describeShortage(cond, r);
  assert.ok(shortage);
  assert.doesNotMatch(shortage.headline, /모든 조건|선택한 조건에 맞는 선물/);
});

test("취향을 잘 모르겠어요: 카테고리와 관심사는 그대로 유지", () => {
  for (const category of CATEGORIES) {
    for (const interest of INTERESTS) {
      const cond: Conditions = { ...friend, category, interests: [interest], budgetId: "over-20" };
      const normal = getRecommendations(cond, 100);
      const unsure = getRecommendations({ ...cond, unsureTaste: true }, 100);
      assert.deepEqual(new Set(ids(unsure.primary)), new Set(ids(normal.primary)), `${category}/${interest}`);
      for (const item of unsure.primary) {
        assert.equal(item.gift.category, category);
        assert.ok(item.gift.interests.includes(interest));
      }
    }
  }
});

test("제외 필터 + 관심사: 대안까지 제외 조건 유지", () => {
  for (const interest of INTERESTS) {
    for (const b of BUDGETS) {
      const r = getRecommendations(
        { ...friend, category: "뷰티", interests: [interest], budgetId: b.id, excludeScent: true, excludeSize: true },
        7,
      );
      for (const item of [...r.primary, ...r.otherAges, ...altItems(r)]) {
        assert.ok(item.gift.scent !== "yes" && item.gift.size !== "required", item.gift.id);
        assert.ok(item.gift.interests.includes(interest));
      }
      for (const alt of r.alternatives) assert.ok(alt.kept.includes("향 제품 제외") && alt.kept.includes("사이즈 선택 없는 선물"));
    }
  }
});

test("최대 예산 + 관심사: 최대 예산 범위 안에서만, 최대 예산 해제 제안은 새 후보가 있을 때만", () => {
  const cond: Conditions = { ...friend, relation: "연인", category: "패션", interests: ["패션"], budgetId: "over-20", maxBudget: 300000 };
  const r = getRecommendations(cond, 7);
  for (const item of [...r.primary, ...r.otherAges]) {
    assert.notEqual(giftBudgetFit(item.gift, { min: 200000, max: 300000 }), "none");
    assert.ok(item.gift.interests.includes("패션"));
  }
  assert.equal(r.budgetStep?.action, "최대 예산 없이 보기");
  assert.ok((r.budgetStep?.newCandidates ?? 0) > 0);
  assert.ok(!ids([...r.primary, ...r.otherAges]).includes("coat"));
  // 최대 예산을 넣어도 관심사 후보가 늘지 않는 조합이면 해제 제안도 없다
  const none = getRecommendations({ ...cond, category: "취미", interests: ["게임"] }, 7);
  assert.equal(none.budgetStep, null);
});

test("선물 소개는 중립 문장: 관계·목적·인기·효과 단정을 넣지 않는다. 맞춤 문구는 태그가 있는 관계·목적에만", () => {
  for (const gift of GIFTS) {
    assert.doesNotMatch(
      gift.reason,
      /집들이|졸업|기념일|생일|크리스마스|감사 선물|부모님|연인|직장동료|선생님|인기|실패 없는|정석|피로를 풀|건강을 챙|만족도가/,
      `${gift.id} 소개: ${gift.reason}`,
    );
    assert.doesNotMatch(gift.detail, /인기가 많|특히 인기/, gift.id);
    for (const note of gift.contextNotes) {
      assert.ok(note.relation || note.occasion, gift.id);
      if (note.relation) assert.ok(gift.relations.includes(note.relation), `${gift.id} 맞춤 문구 관계 ${note.relation}`);
      if (note.occasion) assert.ok(gift.occasions.includes(note.occasion), `${gift.id} 맞춤 문구 목적 ${note.occasion}`);
    }
  }
});

test("이번 조건에서 추천한 이유는 실제로 일치한 조건만: 관계·목적·맞춤 문구가 맞지 않으면 쓰지 않는다", () => {
  for (const relation of RELATIONS) {
    for (const occasion of OCCASIONS) {
      for (const b of BUDGETS) {
        const cond: Conditions = { ...EMPTY_CONDITIONS, relation, occasion, budgetId: b.id };
        const r = getRecommendations(cond, 100);
        for (const item of [...allItems(r), ...altItems(r)]) {
          const { gift } = item;
          const label = `${relation}/${occasion}/${b.label}/${gift.id}`;
          const text = item.fitReasons.join(" ");
          assert.equal(text.includes(`${relation}에게 추천`), gift.relations.includes(relation), label);
          assert.equal(text.includes(`${occasion} 선물로 분류`), gift.occasions.includes(occasion), label);
          // 맞춤 문구는 선택한 관계·목적의 것만
          for (const note of gift.contextNotes) {
            const applies = (note.relation ? note.relation === relation : true) && (note.occasion ? note.occasion === occasion : true);
            const selectedMatch = (note.relation ? gift.relations.includes(relation) : true) && (note.occasion ? gift.occasions.includes(occasion) : true);
            assert.equal(text.includes(note.text), applies && selectedMatch, `${label} 맞춤 문구`);
          }
          // 다른 목적의 문구가 섞이지 않는다 (예: 감사 선물에 집들이 문구)
          for (const other of OCCASIONS) if (other !== occasion) assert.ok(!text.includes(`${other} 선물로`), label);
          assert.ok(!item.fitReasons.includes(gift.reason), `${label} 소개 문장이 추천 이유에 섞임`);
        }
      }
    }
  }
});

test("추천 근거는 데이터 태그로 확인되는 것만, 기본 소개와 분리", () => {
  for (const b of BUDGETS) {
    for (const interest of INTERESTS) {
      const r = getRecommendations({ ...friend, age: "20대", interests: [interest], budgetId: b.id }, 100);
      for (const item of [...r.primary, ...r.otherAges, ...altItems(r)]) {
        const { gift } = item;
        assert.equal(item.reason, gift.reason, "기본 소개는 선물 데이터 그대로");
        for (const i of item.matchedInterests) assert.ok(gift.interests.includes(i));
        for (const e of item.evidence) {
          if (e.startsWith("관계")) assert.ok(gift.relations.includes("친구"), `${gift.id} ${e}`);
          if (e.startsWith("목적")) assert.ok(gift.occasions.includes("생일"), `${gift.id} ${e}`);
          if (e.startsWith("관심사")) assert.ok(item.matchedInterests.length > 0);
        }
        if (!gift.relations.includes("친구")) assert.ok(item.unmatchedConditions.includes("관계 친구"), gift.id);
        if (!gift.occasions.includes("생일")) assert.ok(item.unmatchedConditions.includes("목적 생일"), gift.id);
      }
    }
  }
  // 일반 전기포트(요리 태그만)는 여행 근거를 갖지 않는다
  const kettle = getRecommendations({ ...friend, category: "리빙", budgetId: "10-20" }, 100).primary.find(
    (i) => i.gift.id === "kitchen-appliance",
  )!;
  assert.ok(!kettle.evidence.some((e) => e.includes("여행")));
});

test("정렬은 재현 가능하고, 관심사가 더 많이 일치하는 상품이 소분류 다양화로 밀리지 않는다", () => {
  for (const category of CATEGORY_OPTIONS) {
    for (const b of BUDGETS) {
      const cond: Conditions = { ...friend, category, interests: ["패션", "여행", "운동"], budgetId: b.id };
      const a = getRecommendations(cond, 100);
      const again = getRecommendations({ ...cond, interests: [...cond.interests].reverse() }, 100);
      assert.deepEqual(ids(a.primary), ids(again.primary));
      assertOrdered(a.primary, `${category}/${b.label}`);
      assertOrdered(a.otherAges, `${category}/${b.label} 다른 연령대`);
    }
  }
});

test("관심사 때문에 빠진 후보 수 = 관심사를 해제했을 때 늘어나는 후보 수", () => {
  const cond: Conditions = { ...friend, category: "리빙", interests: ["여행"], budgetId: "10-20" };
  const r = getRecommendations(cond, 100);
  const without = getRecommendations({ ...cond, interests: [] }, 100);
  assert.ok(r.diagnostics.removedByInterest > 0);
  assert.equal(
    without.primaryTotal + without.otherAgesTotal - (r.primaryTotal + r.otherAgesTotal),
    r.diagnostics.removedByInterest,
  );
});

// ───────── 낮은 예산 대안 ─────────

test("낮은 예산 대안: 취미/여행/10~20만원 — 여러 구간에 걸친 여행 파우치는 한 번만, 구간별 후보 수와 예산 변경 patch", () => {
  const cond: Conditions = { ...friend, category: "취미", interests: ["여행"], budgetId: "10-20" };
  const r = getRecommendations(cond, 7);
  const lower = r.alternatives.find((a) => a.id === "lower-budget")!;
  assert.ok(lower, "낮은 예산 대안이 있어야 함");
  assert.equal(lower.label, "더 낮은 예산에서 찾은 선물");
  // 여행 파우치(2~5만원)는 3~5만원·3만원 이하 두 구간에 걸치지만 목록에는 한 번만
  assert.deepEqual(ids(lower.items), ["travel-pouch"]);
  assert.deepEqual(
    lower.budgetOptions!.map((o) => [o.budgetId, o.count]),
    [["3-5", 1], ["under-3", 1]],
  );
  // 가까운 구간(3~5만원)으로 판정한 예산 설명은 "선택한 예산"이라고 하지 않는다
  assert.match(lower.items[0].budgetNote!, /바꾼 예산\(3~5만원\)/);
  // 버튼 patch는 예산만 바꾼다. 적용하면 그 후보가 기본 추천에 생기고 나머지 조건은 그대로
  const option = lower.budgetOptions![0];
  assert.deepEqual(option.patch, { budgetId: "3-5", maxBudget: null });
  const after = getRecommendations({ ...cond, ...option.patch }, 7);
  assert.ok(ids(after.primary).includes("travel-pouch"));
  for (const item of after.primary) {
    assert.equal(item.gift.category, "취미");
    assert.ok(item.gift.interests.includes("여행"));
  }
  // 예산 상향 제안 로직은 그대로 유지 (이 조합은 20만원 초과에 여행 후보가 없어 제안 없음)
  assert.equal(r.budgetStep, null);
  assertNoDuplicates(r, "취미/여행 낮은 예산");
});

test("낮은 예산 대안: 조건 유지·중복 없음·현재 예산과 겹치지 않음·연령대 구분 (전체 조합)", () => {
  let seen = 0;
  const ages = ["상관없음", "20대", "50대 이상"] as const;
  for (const category of CATEGORY_OPTIONS) {
    for (const interest of [...INTERESTS, null]) {
      for (const b of BUDGETS) {
        for (const age of ages) {
          const cond: Conditions = {
            ...friend,
            age,
            category,
            interests: interest ? [interest] : [],
            budgetId: b.id,
            excludeScent: interest === "뷰티",
          };
          const r = getRecommendations(cond, 7);
          const lower = r.alternatives.find((a) => a.id === "lower-budget");
          if (!lower) continue;
          seen++;
          const label = `${category}/${interest}/${b.label}/${age}`;
          assert.ok(lower.items.length > 0 && lower.total >= lower.items.length, label);
          assert.equal(new Set(ids(lower.items)).size, lower.items.length, `${label} 중복`);
          for (const item of lower.items) {
            if (category !== "상관없음") assert.equal(item.gift.category, category, label);
            if (interest) assert.ok(item.gift.interests.includes(interest), label);
            if (cond.excludeScent) assert.notEqual(item.gift.scent, "yes", label);
            assert.equal(giftBudgetFit(item.gift, b), "none", `${label} 현재 예산과 겹침`);
            assert.ok(item.gift.priceMin < b.min, `${label} 더 낮은 예산이 아님`);
          }
          // 연령대가 다른 후보는 뒤에 두고 표시한다
          const firstMiss = lower.items.findIndex((i) => i.ageFit === "miss");
          if (firstMiss >= 0) {
            assert.ok(lower.items.slice(firstMiss).every((i) => i.ageFit === "miss"), `${label} 연령대 구분`);
            assert.ok(lower.relaxesAge && /연령대 조건도 완화/.test(lower.description), label);
          }
          // 구간 버튼: 현재보다 낮은 구간만, 가까운 순, 실제 후보가 있는 구간만
          const order = lower.budgetOptions!.map((o) => BUDGETS.findIndex((x) => x.id === o.budgetId));
          assert.deepEqual(order, [...order].sort((x, y) => y - x), label);
          for (const option of lower.budgetOptions!) {
            assert.ok(option.count > 0 && option.otherAgeCount <= option.count, label);
            assert.ok(BUDGETS.findIndex((x) => x.id === option.budgetId) < BUDGETS.findIndex((x) => x.id === b.id), label);
            const before = getRecommendations(cond, 100);
            const beforeIds = new Set([...ids(before.primary), ...ids(before.otherAges)]);
            const after = getRecommendations({ ...cond, ...option.patch }, 100);
            const fresh = [...after.primary, ...after.otherAges].filter((i) => !beforeIds.has(i.gift.id));
            assert.equal(fresh.length, option.count, `${label} ${option.label} 후보 수`);
          }
          assertNoDuplicates(r, label);
        }
      }
    }
  }
  assert.ok(seen > 0);
});

test("대안(낮은 예산 포함)은 카드 표시 수가 아니라 기본 추천 전체 후보 수(primaryTotal) < 4일 때만 만든다", () => {
  let shown = 0;
  let hidden = 0;
  for (const category of CATEGORY_OPTIONS) {
    for (const interest of [...INTERESTS, null]) {
      for (const b of BUDGETS) {
        const cond: Conditions = { ...friend, category, interests: interest ? [interest] : [], budgetId: b.id };
        const label = `${category}/${interest}/${b.label}`;
        // 표시 개수(count)를 1로 줄여도, 100으로 늘려도 후보 수와 대안 여부는 같다
        const few = getRecommendations(cond, 1);
        const many = getRecommendations(cond, 100);
        assert.equal(few.primaryTotal, many.primaryTotal, label);
        assert.deepEqual(
          few.alternatives.map((a) => [a.id, a.total]),
          many.alternatives.map((a) => [a.id, a.total]),
          label,
        );
        if (many.primaryTotal >= MIN_RESULTS) {
          assert.equal(many.alternatives.length, 0, `${label} 후보 ${many.primaryTotal}개인데 대안 표시`);
          hidden++;
        } else if (many.alternatives.some((a) => a.id === "lower-budget")) {
          shown++;
        }
      }
    }
  }
  assert.ok(shown > 0 && hidden > 0);
});

test("최대 예산을 넣은 20만원 초과에서도 낮은 예산 대안은 아래 구간을 제안한다", () => {
  const cond: Conditions = { ...friend, category: "취미", interests: ["게임"], budgetId: "over-20", maxBudget: 300000 };
  const r = getRecommendations(cond, 7);
  const lower = r.alternatives.find((a) => a.id === "lower-budget")!;
  assert.ok(lower);
  assert.ok(lower.budgetOptions!.every((o) => o.patch.maxBudget === null && o.patch.budgetId !== "over-20"));
});

// ───────── 결과 카테고리 필터 ─────────

test("카테고리별 후보 수 = 그 카테고리로 다시 계산한 기본 추천 후보 수, 합계 = 전체", () => {
  for (const b of BUDGETS) {
    for (const interests of [[], ["여행"], ["게임", "음악"]] as Interest[][]) {
      for (const age of ["상관없음", "30대"] as const) {
        const cond: Conditions = { ...friend, age, interests, budgetId: b.id };
        const all = getRecommendations(cond, 7);
        let sum = 0;
        for (const category of CATEGORIES) {
          const filtered = getRecommendations({ ...cond, category }, 7);
          assert.equal(all.categoryCounts[category], filtered.primaryTotal, `${b.label}/${interests}/${category}`);
          // 결과 필터를 바꿔도 다른 카테고리 개수는 그대로 (필터와 무관하게 계산)
          assert.deepEqual(filtered.categoryCounts, all.categoryCounts);
          sum += filtered.primaryTotal;
        }
        assert.equal(sum, all.primaryTotal);
      }
    }
  }
});

test("여행 관심사만 고르면 여러 카테고리의 여행 선물이 기본 추천에 나온다", () => {
  const categories = new Set<string>();
  for (const b of BUDGETS) {
    const r = getRecommendations({ ...friend, interests: ["여행"], budgetId: b.id }, 100);
    for (const item of [...r.primary, ...r.otherAges]) {
      assert.ok(item.gift.interests.includes("여행"));
      categories.add(item.gift.category);
    }
  }
  assert.ok(categories.size >= 2, `여행 카테고리: ${[...categories]}`);
});

test("카테고리 전체일 때는 '다른 카테고리' 대안을 만들지 않는다", () => {
  for (const interest of INTERESTS) {
    for (const b of BUDGETS) {
      const r = getRecommendations({ ...friend, interests: [interest], budgetId: b.id }, 7);
      assert.ok(!r.alternatives.some((a) => a.id === "other-category"));
    }
  }
});

test("안내 문구: 후보가 없을 때 존재 자체를 단정하지 않고 등록된 데이터 범위로 설명", () => {
  for (const category of CATEGORY_OPTIONS) {
    for (const interest of INTERESTS) {
      for (const b of BUDGETS) {
        const cond: Conditions = { ...friend, category, interests: [interest], budgetId: b.id };
        const shortage = describeShortage(cond, getRecommendations(cond, 7));
        if (!shortage) continue;
        assert.match(shortage.headline, /^현재 등록된 선물 중/);
        assert.doesNotMatch(shortage.headline, /존재하지|찾지 못했|모든 조건/);
      }
    }
  }
});

test("확인된 상품은 확인 가격이 속한 예산 구간의 추천 결과에서 실제로 찾을 수 있다", () => {
  for (const gift of GIFTS) {
    for (const product of gift.products.filter((p) => p.checkedAt)) {
      const bucket = BUDGETS.find((b) => priceInBudget(product.price, b))!;
      // 선물 종류 참고 예산으로 먼저 거르므로, 겹치지 않으면 저가 상품이 결과에서 빠진다
      assert.notEqual(
        giftBudgetFit(gift, bucket),
        "none",
        `${product.id}(${product.price}원)이 ${bucket.label}에서 빠짐: ${gift.id} 참고 예산을 확인 가격까지 넓히거나 다른 선물 종류에 연결하세요`,
      );
      const r = getRecommendations(
        { ...EMPTY_CONDITIONS, budgetId: bucket.id, relation: gift.relations[0], occasion: gift.occasions[0] },
        100,
      );
      const item = [...r.primary, ...r.otherAges].find((i) => i.gift.id === gift.id);
      assert.ok(item, `${product.id}: ${bucket.label} 추천에 ${gift.id}가 없음`);
      assert.ok(item.products.some((p) => p.id === product.id), `${product.id}: 카드의 브랜드 상품 목록에 없음`);
    }
  }
});

// ───────── 실제 브랜드 상품 등록 ─────────

test("윙스팬(공식몰 확인)은 취미 › 보드게임 › 5~10만원 추천의 브랜드 상품에 사진 없이 나온다", () => {
  const r = getRecommendations({ ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "5-10", category: "취미" }, 100);
  const card = r.primary.find((i) => i.gift.id === "board-game");
  assert.ok(card, "보드게임 카드가 있어야 함");
  const wingspan = card.products.find((p) => p.model === "윙스팬")!;
  assert.ok(wingspan);
  assert.equal(wingspan.price, 74250);
  assert.equal(wingspan.checkedAt, "2026-11-23");
  assert.equal(wingspan.officialUrl, "https://www.koreaboardgames.com/product/detail?prdCd=PD2024002230YYCP");
  assert.equal(wingspan.image, undefined);
  assert.equal(productBudgetFit(wingspan, budget("5-10")), "fit");
  assert.ok(getProductLinks(wingspan).some((l) => l.type === "seller" && l.label === "공식몰 상품 페이지"));
  // 확인된 공식몰 상품이 예산 안이면 카드의 대표 구매 연결은 그 상품 페이지
  assert.equal(card.primaryLink.type, "seller");
  assert.equal(card.primaryLink.url, wingspan.officialUrl);
  assert.equal(card.primaryLinkName, "코리아보드게임즈 윙스팬");
});

test("무선 마우스: 3만원 이하 디지털 추천에 나오고, 정확히 30,000원도 3만원 이하에 포함된다", () => {
  const r = getRecommendations({ ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "under-3", category: "디지털" }, 100);
  const card = r.primary.find((i) => i.gift.id === "wireless-mouse");
  assert.ok(card, "무선 마우스 카드");
  assert.deepEqual(
    card.products.map((p) => `${p.model} ${p.color} ${p.price}`).sort(),
    ["M171 무선 마우스 블루 19890", "M185 무선 마우스 블루 16900"],
  );
  for (const p of card.products) assert.equal(productBudgetFit(p, budget("under-3")), "fit");
  // 기존 무선 충전 거치대의 예산 하한(3만원)은 그대로라 3만원 이하에서는 나오지 않는다
  assert.equal(GIFTS.find((g) => g.id === "charger")!.priceMin, 30000);
  assert.ok(!r.primary.some((i) => i.gift.id === "charger"));
  // 경계: 확인 가격이 정확히 30,000원이면 3만원 이하(fit), 3~5만원에는 들지 않음
  const mouse = GIFTS.find((g) => g.id === "wireless-mouse")!;
  assert.equal(productBudgetFit(fakeProduct(30000, true), budget("under-3")), "fit");
  assert.equal(productBudgetFit(fakeProduct(30000, true), budget("3-5")), "none");
  assert.notEqual(giftBudgetFit(mouse, budget("under-3")), "none", "30,000원 상품을 담을 수 있게 선물 종류 범위가 3만원 이하와 겹침");
  // 관심사 IT로도 찾을 수 있다
  const it = getRecommendations({ ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "under-3", interests: ["IT"] }, 100);
  assert.ok(it.primary.some((i) => i.gift.id === "wireless-mouse"));
});

test("실제 사진은 M171 블루에만 연결되고 출처·이용 조건이 기록돼 있다", () => {
  const withPhoto = GIFTS.flatMap((g) => g.products).filter((p) => p.image);
  assert.deepEqual(withPhoto.map((p) => p.id), ["wireless-mouse--로지텍-m171-무선-마우스"]);
  assert.match(withPhoto[0].imageCredit!, /CC BY-SA 4\.0/);
  assert.equal(withPhoto[0].imageType, "product");
  assert.equal(withPhoto[0].linkType, "price-compare");
});

test("카드 대표 제품: 3만원 이하 무선 마우스는 사진이 있는 M171 블루, 이름·가격·사진은 같은 상품에서", () => {
  const r = getRecommendations({ ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "under-3", category: "디지털" }, 100);
  const card = r.primary.find((i) => i.gift.id === "wireless-mouse")!;
  const f = card.featuredProduct!;
  assert.ok(f);
  assert.equal(`${f.brand} ${f.model} (${f.color}) · ${f.price}`, "로지텍 M171 무선 마우스 (블루) · 19890");
  assert.equal(f.image, "/images/products/logitech-m171-blue.jpg");
  assert.ok(card.products.includes(f), "대표 제품은 카드의 상품 목록에 있는 같은 객체");
  // M185는 사진이 없으므로 대표가 될 수 없다
  assert.ok(card.products.some((p) => p.model.startsWith("M185") && !p.image));
});

test("카드 대표 제품: 예산에 전체가 맞고 사진이 있는 상품만 (3~5만원에서는 19,890원 M171을 대표로 쓰지 않음)", () => {
  const mid = getRecommendations({ ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "3-5", category: "디지털" }, 100);
  const mouse = mid.primary.find((i) => i.gift.id === "wireless-mouse");
  assert.ok(mouse, "3~5만원에도 무선 마우스 선물 종류는 나옴 (참고 예산 1.5~4만원)");
  assert.equal(mouse.featuredProduct, null);
  for (const b of BUDGETS) {
    for (const category of CATEGORY_OPTIONS) {
      const r = getRecommendations({ ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: b.id, category }, 100);
      for (const item of [...r.primary, ...r.otherAges, ...r.alternatives.flatMap((a) => a.items)]) {
        const f = item.featuredProduct;
        if (!f) {
          assert.ok(!item.products.some((p) => p.image && productBudgetFit(p, budget(b.id)) === "fit"), `${item.gift.id} 대표 누락`);
          continue;
        }
        assert.ok(f.image, `${item.gift.id} 대표 제품 사진`);
        assert.equal(f.giftId, item.gift.id);
        assert.ok(item.products.includes(f));
        // 대안 카드는 바꾼 예산 기준이므로 기본 추천·다른 연령대만 선택 예산으로 검사
        if (r.primary.includes(item) || r.otherAges.includes(item)) assert.equal(productBudgetFit(f, budget(b.id)), "fit", `${item.gift.id}/${b.label}`);
      }
    }
  }
});

test("멘토 사례: 부모님 / 감사 / 3만원 이하 / 향 제품 제외 — 취향 모름을 켜든 끄든 지켜야 할 규칙", () => {
  const cond: Conditions = { ...EMPTY_CONDITIONS, relation: "부모님", occasion: "감사", budgetId: "under-3", excludeScent: true };
  assert.equal(EMPTY_CONDITIONS.unsureTaste, false, "취향 모름 기본값은 꺼짐");
  for (const unsureTaste of [false, true]) {
    const r = getRecommendations({ ...cond, unsureTaste }, 7);
    const label = `취향 모름 ${unsureTaste ? "켬" : "끔"}`;
    const items = [...allItems(r), ...altItems(r)];
    // 향 있음·불확실은 기본 추천·대안에 없다 (디퓨저·핸드크림 포함)
    assert.ok(items.every((i) => i.gift.scent === "no"), label);
    assert.ok(!ids(items).includes("diffuser") && !ids(items).includes("cosmetics"), label);
    // 예산 밖 선물 없음
    assert.ok(allItems(r).every((i) => i.budgetFit !== "none"), label);
    // 향 불확실은 별도 영역에만
    assert.ok(r.scentCheck.every((i) => i.gift.scent === "unknown"), label);
    assert.ok(ids(r.scentCheck).includes("cosmetics"), `${label} 핸드크림은 향 확인 필요 영역`);
    // 맞춤 이유에 집들이 문구가 나오지 않는다
    for (const i of [...items, ...r.scentCheck]) assert.ok(!i.fitReasons.join(" ").includes("집들이"), `${label} ${i.gift.id}`);
    // 취향 모름이 켜졌을 때만 순위를 낮춘 안내가 붙는다
    for (const i of items) assert.equal(i.cautions.some((c) => c.includes("순위를 낮췄")), unsureTaste && needsTaste(i.gift), label);
  }
  // 취향 모름은 순서만 바꾸고 후보 집합은 그대로
  const off = getRecommendations(cond, 100);
  const on = getRecommendations({ ...cond, unsureTaste: true }, 100);
  assert.deepEqual(new Set(ids(on.primary)), new Set(ids(off.primary)));
  assert.equal(on.primaryTotal, off.primaryTotal);
});

test("부족 안내의 제외 수: 실제로 후보였던 선물만 센다 (제외를 풀면 늘어나는 수와 같음)", () => {
  for (const category of CATEGORY_OPTIONS) {
    for (const interest of [...INTERESTS, null]) {
      for (const b of BUDGETS) {
        const cond: Conditions = { ...friend, category, interests: interest ? [interest] : [], budgetId: b.id, excludeScent: true, excludeSize: true };
        const r = getRecommendations(cond, 100);
        const open = getRecommendations({ ...cond, excludeScent: false, excludeSize: false }, 100);
        const label = `${category}/${interest}/${b.label}`;
        assert.equal(
          open.primaryTotal + open.otherAgesTotal - (r.primaryTotal + r.otherAgesTotal),
          r.diagnostics.removedByScent + r.diagnostics.removedBySize,
          label,
        );
        assert.equal(r.diagnostics.scentUnknown, r.scentCheckTotal, label);
      }
    }
  }
});

test("선택할 때 참고하세요: 최대 2문장, 금액 통계·효과 단정 없음, 관계·결과에 맞는 안내", () => {
  for (const relation of RELATIONS) {
    for (const b of BUDGETS) {
      for (const excludeScent of [false, true]) {
        const cond: Conditions = { ...EMPTY_CONDITIONS, relation, occasion: "생일", budgetId: b.id, excludeScent };
        const tips = getSelectionTips(cond, getRecommendations(cond, 7));
        assert.ok(tips.length >= 1 && tips.length <= 2, `${relation}/${b.label}`);
        for (const tip of tips) assert.doesNotMatch(tip, /[0-9]|보통|평균|%|효과|좋아져|관례|예의/, tip);
        if (excludeScent) assert.ok(!tips.some((t) => t.includes("향 취향")), "향 제외 중에는 향 안내 생략");
      }
    }
  }
  const parent: Conditions = { ...EMPTY_CONDITIONS, relation: "부모님", occasion: "감사", budgetId: "under-3" };
  assert.match(getSelectionTips(parent, getRecommendations(parent, 7))[0], /필요하다고 하셨던|쓰기 편한지|취향/);
  const coworker: Conditions = { ...EMPTY_CONDITIONS, relation: "직장동료", occasion: "감사", budgetId: "3-5" };
  assert.match(getSelectionTips(coworker, getRecommendations(coworker, 7))[0], /부담스럽지 않은|전달/);
});

test("45개 조합 (카테고리 상관없음 × 관심사 9 × 예산 5, 친구/생일): 기본 추천 규칙", () => {
  let n = 0;
  for (const interest of INTERESTS) {
    for (const b of BUDGETS) {
      const cond: Conditions = { ...friend, interests: [interest], budgetId: b.id };
      const r = getRecommendations(cond, 1000);
      const label = `${interest}/${b.label}`;
      for (const item of r.primary) {
        assert.ok(item.gift.interests.includes(interest), label);
        assert.notEqual(item.budgetFit, "none", label);
      }
      assert.equal(r.primary.length, r.primaryTotal, label);
      if (r.primaryTotal >= MIN_RESULTS) assert.equal(r.alternatives.length, 0, label);
      assertNoDuplicates(r, label);
      n++;
    }
  }
  assert.equal(n, 45);
});

test("관심사 여러 개 선택: 하나 이상 일치하는 선물만, 관심사 미선택은 제한 없음 (제외 조건과 함께)", () => {
  const cond: Conditions = { ...friend, interests: ["여행", "음악", "독서"], budgetId: "10-20", excludeScent: true };
  const r = getRecommendations(cond, 100);
  for (const item of allItems(r)) {
    assert.ok(item.gift.interests.some((i) => cond.interests.includes(i)));
    assert.equal(item.gift.scent, "no");
  }
  const none = getRecommendations({ ...cond, interests: [] }, 100);
  assert.ok(none.primaryTotal >= r.primaryTotal);
  assert.equal(none.diagnostics.removedByInterest, 0);
});

test("예시 상품은 선물 종류와 같은 종류여야 한다 (2026-11-30 점검에서 뺀 예시가 다시 들어오지 않음)", () => {
  const productsOf = (id: string) => GIFTS.find((g) => g.id === id)!.products;
  // 이름으로 종류를 확인할 수 있는 선물 종류는 상품명에 그 종류가 드러나야 한다
  for (const p of productsOf("diffuser")) assert.match(p.model, /디퓨저/, `디퓨저에 ${p.brand} ${p.model}`);
  for (const p of productsOf("coffee")) assert.match(p.model, /드립|드리퍼/, `핸드드립 세트에 ${p.brand} ${p.model}`);
  // 종류가 다르다고 확인한 예시 3개와, 현재 공식 출처에서 확인하지 못한 예시 1개 (스타크비크). 근거는 gifts.ts 주석
  const rejected = [/자 ?캔들/, /MX Keys/i, /프렌치 ?프레스/, /스타크비크/];
  for (const gift of GIFTS) {
    for (const p of gift.products) {
      for (const re of rejected) assert.doesNotMatch(`${p.brand} ${p.model}`, re, `${gift.id}: ${p.brand} ${p.model}`);
    }
  }
});

test("독서 보강: 독서대(확인 상품 3개)로 3만원 이하·3~5만원·5~10만원에 독서 후보가 생기고, 확인 상품 페이지로 연결", () => {
  const stand = GIFTS.find((g) => g.id === "book-stand")!;
  assert.deepEqual(stand.interests, ["독서"]);
  const verified = stand.products.filter((p) => p.checkedAt);
  assert.equal(verified.length, 3);
  for (const p of verified) {
    assert.match(p.priceCompareUrl!, /^https:\/\/prod\.danawa\.com\/info\/\?pcode=\d+$/);
    assert.ok(p.source && /가격갱신일/.test(p.source), p.model);
    assert.equal(p.image, undefined, "게시 근거가 없는 사진은 넣지 않음");
  }
  for (const id of ["under-3", "3-5", "5-10"]) {
    const r = getRecommendations({ ...friend, interests: ["독서"], budgetId: id }, 100);
    const card = r.primary.find((i) => i.gift.id === "book-stand");
    assert.ok(card, `${id} 독서대 없음`);
    assert.ok(r.primary.every((i) => i.gift.interests.includes("독서")), id);
    // 그 예산에 든 확인 상품이 있으면 대표 연결은 그 상품의 가격 비교 페이지
    const inBudget = verified.filter((p) => priceInBudget(p.price, budget(id)));
    if (inBudget.length > 0) {
      assert.equal(card.primaryLink.type, "price-compare", id);
      assert.ok(inBudget.some((p) => p.priceCompareUrl === card.primaryLink.url), id);
    }
  }
  // 10~20만원 독서는 여전히 보강이 필요 (거짓으로 채우지 않음)
  const r20 = getRecommendations({ ...friend, interests: ["독서"], budgetId: "10-20" }, 100);
  assert.ok(!ids(r20.primary).includes("book-stand"));
});

test("찜·비교의 현재 조건 비교: 맞지 않는 점이 없으면 기본 추천에 들고, 있으면 들지 않는다 (같은 규칙)", () => {
  const conds: Conditions[] = [];
  for (const b of BUDGETS) {
    conds.push({ ...friend, budgetId: b.id });
    conds.push({ ...EMPTY_CONDITIONS, relation: "부모님", occasion: "감사", budgetId: b.id, excludeScent: true, age: "50대 이상" });
    conds.push({ ...friend, budgetId: b.id, interests: ["독서", "여행"], excludeSize: true, category: "취미" });
  }
  for (const cond of conds) {
    const r = getRecommendations(cond, 1000);
    const primaryIds = new Set(ids(r.primary));
    for (const gift of GIFTS) {
      const check = checkAgainstConditions(gift, cond);
      const label = `${JSON.stringify([cond.relation, cond.budgetId, cond.interests, cond.excludeScent, cond.category])}/${gift.id}`;
      assert.equal(check.mismatches.length === 0, primaryIds.has(gift.id), label);
      if (primaryIds.has(gift.id)) {
        const inResult = r.primary.find((i) => i.gift.id === gift.id)!;
        assert.deepEqual(check.recommendation.fitReasons, inResult.fitReasons, label);
        assert.equal(check.recommendation.primaryLink.url, inResult.primaryLink.url, label);
      }
      // 소개 문장은 추천 이유에 섞이지 않는다
      assert.ok(!check.recommendation.fitReasons.includes(gift.reason), label);
    }
  }
});

test("찜 정리: 지금 데이터에 없는 ID만 빼고 순서를 지키며, 정리한 개수를 알린다", () => {
  const known = (id: string) => id !== "tumbler--이케아-스타크비크" && id !== "gone";
  const raw = JSON.stringify(["book", "gone", "book", "tumbler--이케아-스타크비크", "knit"]);
  assert.deepEqual(pruneWishlist(raw, known), { ids: ["book", "knit"], removed: ["gone", "tumbler--이케아-스타크비크"] });
  // 정상 찜만 있으면 정리할 것이 없다 (안내도 없음)
  assert.deepEqual(pruneWishlist(JSON.stringify(["book"]), known).removed, []);
  // 깨진 저장값은 무엇이 있었는지 알 수 없으므로 정리 개수로 세지 않는다
  assert.deepEqual(pruneWishlist("{broken", known), { ids: [], removed: [] });
  assert.deepEqual(pruneWishlist(null, known), { ids: [], removed: [] });
  // 실제 데이터: 2026-11-30에 뺀 예시 상품 ID는 이제 알 수 없는 ID
  const removedIds = ["diffuser--양키캔들-자-캔들-미디엄", "keyboard--로지텍-mx-keys-s", "coffee--보덤-샤모르-프렌치프레스-1l", "travel-pouch--이케아-스타크비크-여행용-파우치"];
  for (const id of removedIds) assert.equal(isKnownItemId(id), false, id);
  assert.equal(isKnownItemId("keyboard--로지텍-pop-keys"), true, "POP Keys는 유지");
  // 안내 저장값
  assert.equal(parseRemovedNotice(JSON.stringify({ count: 2 })), 2);
  for (const bad of [null, "", "x", JSON.stringify({ count: 0 }), JSON.stringify({ count: "2" }), JSON.stringify({ count: 1.5 })]) {
    assert.equal(parseRemovedNotice(bad), null, String(bad));
  }
});

test("가격 확인일(checkedAt)과 출처 페이지 가격갱신일(sourcePriceUpdatedAt)을 구분해 기록", () => {
  const date = /^\d{4}-\d{2}-\d{2}$/;
  for (const gift of GIFTS) {
    for (const p of gift.products) {
      if (!p.priceCompareUrl || !p.checkedAt) continue;
      assert.match(p.checkedAt, date, p.id);
      assert.ok(p.sourcePriceUpdatedAt, `${p.id} 출처 갱신일`);
      assert.match(p.sourcePriceUpdatedAt!, date, p.id);
      // 출처 설명의 날짜와 같고, 우리가 확인한 날보다 늦을 수 없다
      assert.ok(p.source?.includes(`가격갱신일 ${p.sourcePriceUpdatedAt}`), p.id);
      assert.ok(p.sourcePriceUpdatedAt! <= p.checkedAt, `${p.id}: 갱신일이 확인일보다 늦음`);
    }
  }
});
