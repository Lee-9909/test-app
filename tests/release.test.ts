import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BUDGETS,
  EMPTY_CONDITIONS,
  INTERESTS,
  OCCASIONS,
  RELATIONS,
  checkAgainstConditions,
  getRecommendations,
  isVerifiedProduct,
  type Conditions,
  type Product,
  type Recommendation,
} from "../app/data/gifts";

const productName = (p: Product) => [p.brand, p.model, p.color].filter(Boolean).join(" ");
const everyItem = (c: Conditions): Recommendation[] => {
  const r = getRecommendations(c, 999);
  return [...r.primary, ...r.otherAges, ...r.scentCheck, ...r.alternatives.flatMap((a) => a.items)];
};

test("카드 대표 제품(사진·모델·가격)과 구매 버튼은 같은 상품: 모든 관계·목적·예산·관심사 조합", () => {
  let featured = 0;
  for (const relation of RELATIONS) {
    for (const occasion of OCCASIONS) {
      for (const budget of BUDGETS) {
        for (const interests of [[], ...INTERESTS.map((i) => [i])]) {
          const c: Conditions = { ...EMPTY_CONDITIONS, relation, occasion, budgetId: budget.id, interests };
          for (const item of everyItem(c)) {
            const label = `${relation}/${occasion}/${budget.label}/${interests}/${item.gift.id}`;
            if (item.featuredProduct) {
              featured++;
              assert.equal(item.primaryLinkName, productName(item.featuredProduct), label);
              assert.notEqual(item.primaryLink.type, "search", label);
            } else {
              // 사진 없이 ‘확인 가격’ 줄을 보여주는 첫 확인 상품과 버튼도 같은 상품
              const verified = item.products.find(isVerifiedProduct);
              if (verified && item.primaryLink.type !== "search") assert.equal(item.primaryLinkName, productName(verified), label);
            }
          }
        }
      }
    }
  }
  assert.ok(featured > 0);
});

test("3만원 이하 무선 마우스: M171 블루 사진이면 버튼도 M171 가격 비교 페이지 (M185 아님)", () => {
  const c: Conditions = { ...EMPTY_CONDITIONS, relation: "친구", occasion: "생일", budgetId: "under-3", interests: ["IT"] };
  const mouse = getRecommendations(c, 7).primary.find((item) => item.gift.id === "wireless-mouse")!;
  assert.equal(mouse.featuredProduct?.model, "M171 무선 마우스");
  assert.equal(mouse.primaryLinkName, "로지텍 M171 무선 마우스 블루");
  assert.equal(mouse.primaryLink.url, mouse.featuredProduct?.priceCompareUrl);
  // 비교 화면도 같은 링크
  assert.equal(checkAgainstConditions(mouse.gift, c).recommendation.primaryLink.url, mouse.primaryLink.url);
  // 3~5만원에서는 M171(19,890원)이 예산 밖이라 대표 제품이 없고 예시 사진을 쓴다
  const mid = getRecommendations({ ...c, budgetId: "3-5" }, 7).primary.find((item) => item.gift.id === "wireless-mouse")!;
  assert.equal(mid.featuredProduct, null);
  assert.equal(mid.gift.imageType, "example");
});
