"use client";

import Image from "next/image";
import { useId, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  AGE_OPTIONS,
  ANY_AGE,
  ANY_CATEGORY,
  BUDGETS,
  BUDGET_RULE_TEXT,
  MAX_BUDGET_BUDGET_ID,
  parseMaxBudget,
  CATEGORY_EMOJI,
  withRo,
  CATEGORY_OPTIONS,
  EMPTY_CONDITIONS,
  FEATURED_GIFTS,
  INTERESTS,
  INTEREST_EMOJI,
  OCCASIONS,
  OCCASION_EMOJI,
  RELATIONS,
  RELATION_EMOJI,
  describeShortage,
  getSelectionTips,
  checkAgainstConditions,
  getPrimaryLink,
  resolveBudget,
  type ConditionCheck,
  findSavedItem,
  formatPrice,
  getImageSourceUrl,
  getOfficialUrl,
  getProductLinks,
  getRecommendations,
  isVerifiedProduct,
  type Alternative,
  type BudgetFit,
  type CategoryOption,
  type Conditions,
  type Gift,
  type Interest,
  type Occasion,
  type Product,
  type PurchaseLink,
  type Recommendation,
  type SavedItem,
} from "./data/gifts";
import {
  CLUES,
  CLUE_TEXT_MAX,
  SUGGESTION_MAX,
  clueLabel,
  mergeClues,
  parseClueText,
  suggestionBlockedReason,
  type ClueId,
  type ClueParseResult,
} from "./data/clues";
import { AdUnit } from "./components/ad-unit";
import { MAX_COMPARE, toggleCompareId } from "./lib/wishlist";
import { useWishlist } from "./lib/use-wishlist";
import { useModalDialog } from "./lib/use-modal-dialog";

const NAV_ITEMS = [
  { label: "선물 추천", href: "#recommend" },
  { label: "선물 아이디어", href: "#popular" },
  { label: "상황별 추천", href: "#occasions" },
];

const MAX_INTERESTS = 3;
const RESULT_COUNT = 7;
const INITIAL_OTHERS = 3;

type RequiredField = "relation" | "occasion" | "budgetId";
const REQUIRED_FIELDS: { key: RequiredField; label: string; message: string }[] = [
  { key: "relation", label: "누구에게", message: "선물 받을 분을 선택해주세요." },
  { key: "occasion", label: "선물 목적", message: "선물 목적을 선택해주세요." },
  { key: "budgetId", label: "예산", message: "예산을 선택해주세요." },
];
const fieldId = (key: RequiredField) => `field-${key}`;

type IconName = "check" | "arrow" | "gift" | "external" | "heart" | "close";

const OCCASION_CARDS: { occasion: Occasion; text: string }[] = [
  { occasion: "생일", text: "특별한 하루를 위해" },
  { occasion: "기념일", text: "함께한 시간을 담아" },
  { occasion: "감사", text: "부담 없이 마음 전하기" },
  { occasion: "집들이", text: "새 공간을 채우는 선물" },
  { occasion: "졸업", text: "새 출발을 응원하며" },
  { occasion: "크리스마스", text: "따뜻한 연말을 위해" },
];

const STEPS = [
  { title: "조건 선택", text: "누구에게, 어떤 날, 얼마 정도인지 골라요." },
  { title: "추천 확인", text: "추천 이유와 확인할 점을 살펴봐요." },
  { title: "찜하고 비교", text: "마음에 드는 선물을 찜해서 비교해요." },
];

const CONTAINER = "mx-auto w-full max-w-[1160px] px-5 sm:px-8";

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const ICON_PATHS: Record<IconName, ReactNode> = {
  check: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.5 12.2 2.4 2.4 4.8-5" />
    </>
  ),
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  external: <path d="M14 5h5v5m0-5-8 8m7 1v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h4" />,
  gift: (
    <>
      <rect x="4" y="9" width="16" height="11" rx="1.5" />
      <path d="M3 9h18M12 9v11M12 9c-1.5-3-5-3.5-5-1.5S10 9 12 9Zm0 0c1.5-3 5-3.5 5-1.5S14 9 12 9Z" />
    </>
  ),
  heart: <path d="M12 19.5s-7-4.3-7-9.3A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.2c0 5-7 9.3-7 9.3Z" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
};

function Icon({ name, className = "h-5 w-5", filled = false }: { name: IconName; className?: string; filled?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

function Logo() {
  return (
    <a href="#" className="flex items-center gap-2 text-[17px] font-bold tracking-tight text-ink">
      <span aria-hidden className="relative h-6 w-6 overflow-hidden rounded-lg bg-coral">
        <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-apricot" />
        <span className="absolute inset-x-0 top-[38%] h-1.5 bg-apricot" />
      </span>
      GiftFinder
    </a>
  );
}

type PillProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
  size?: "md" | "sm";
  emoji?: string;
};

function Pill({ label, selected, onClick, size = "md", emoji }: PillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex items-center justify-center rounded-full border font-medium transition-colors ${
        size === "md" ? "h-10 px-4 text-sm" : "h-8 px-3 text-[13px]"
      } ${
        selected
          ? "border-coral bg-coral text-white"
          : "border-line bg-white text-ink hover:border-coral/40 hover:bg-blush"
      }`}
    >
      {emoji && (
        <span aria-hidden className="mr-1.5">
          {emoji}
        </span>
      )}
      {label}
    </button>
  );
}

/** 선물 아이디어 사진. 사진이 없거나 불러오지 못하면 같은 비율의 대체 화면을 보여준다 */
function GiftPhoto({ gift, className, sizes }: { gift: Gift; className: string; sizes: string }) {
  const [failed, setFailed] = useState(false);
  const showImage = gift.image && !failed;
  return (
    <div className={`relative overflow-hidden bg-blush ${className}`}>
      {showImage ? (
        <>
          <Image
            src={gift.image!}
            alt={gift.imageAlt ?? `${gift.name} 예시 이미지`}
            fill
            sizes={sizes}
            className="object-cover"
            onError={() => setFailed(true)}
          />
          {gift.imageType === "example" && (
            <span className="absolute bottom-2 left-2 rounded bg-black/55 px-1.5 py-px text-[10px] font-medium text-white">
              {gift.imageGenerated ? "AI 생성 예시 이미지" : "예시 이미지"}
            </span>
          )}
        </>
      ) : (
        <div
          role="img"
          aria-label={`${gift.name} ${failed ? "사진을 불러오지 못했어요" : "사진 없음"}`}
          className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[linear-gradient(135deg,#fff0ed_0%,#fff9f5_100%)]"
        >
          <span aria-hidden className="text-5xl">
            {gift.emoji}
          </span>
          <span className="text-xs font-medium text-sub/80">{failed ? "사진을 불러오지 못했어요" : gift.subcategory}</span>
        </div>
      )}
    </div>
  );
}

function GiftKind({ gift }: { gift: Gift }) {
  return (
    <>
      {gift.category} › {gift.subcategory}
      {gift.custom && (
        <span className="ml-1.5 rounded bg-blush px-1.5 py-px text-[10px] font-medium text-coral-hover">맞춤제작</span>
      )}
    </>
  );
}

function ExternalLink({
  link,
  name,
  variant = "outline",
  className = "",
}: {
  link: PurchaseLink;
  name: string;
  variant?: "solid" | "outline" | "text";
  className?: string;
}) {
  const style =
    variant === "solid"
      ? "bg-coral text-white hover:bg-coral-hover"
      : variant === "outline"
        ? "border border-line bg-white text-ink hover:border-coral/40 hover:bg-blush"
        : "text-coral-hover hover:bg-blush";
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      data-link-type={link.type}
      aria-label={`${name} ${link.label} (새 탭)`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition-colors ${style} ${className}`}
    >
      {link.label}
      {link.affiliate && <span className="rounded bg-white/80 px-1 text-[10px] font-semibold text-sub">제휴</span>}
      <Icon name="external" className="h-3.5 w-3.5" />
    </a>
  );
}

function SaveButton({
  saved,
  name,
  onToggle,
  className = "",
}: {
  saved: boolean;
  name: string;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={saved}
      aria-label={saved ? `${name} 찜 해제` : `${name} 찜하기`}
      className={`flex items-center justify-center rounded-full transition-colors ${
        saved ? "bg-coral text-white" : "bg-white/90 text-sub hover:text-coral"
      } ${className}`}
    >
      <Icon name="heart" filled={saved} className="h-[18px] w-[18px]" />
    </button>
  );
}

const BUDGET_FIT_TEXT: Record<Exclude<BudgetFit, "none">, string> = {
  fit: "참고 예산이 선택한 예산 안",
  partial: "일부 제품만 예산에 맞아요",
};

function BudgetFitBadge({ fit }: { fit: BudgetFit | null }) {
  if (!fit || fit === "none") return null;
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        fit === "fit" ? "bg-blush text-coral-hover" : "bg-apricot/25 text-ink"
      }`}
    >
      {BUDGET_FIT_TEXT[fit]}
    </span>
  );
}

function IdeaPrice({ gift, size = "md" }: { gift: Gift; size?: "lg" | "md" }) {
  return (
    <p className={`font-bold text-ink ${size === "lg" ? "text-lg" : "text-[15px]"}`}>
      <span className="mr-1.5 text-xs font-medium text-sub/80">참고 예산</span>
      {formatPrice(gift)}
    </p>
  );
}

function CheckPoints({ gift, title = "선택 전 확인할 점" }: { gift: Gift; title?: string }) {
  if (gift.checkPoints.length === 0) return null;
  return (
    <div>
      <p className="mb-1 text-[13px] font-semibold text-ink">{title}</p>
      <ul className="space-y-0.5 text-[13px] leading-6 text-sub">
        {gift.checkPoints.map((point) => (
          <li key={point} className="flex gap-1.5">
            <span aria-hidden className="text-coral">
              ·
            </span>
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 확인한 판매가는 반올림하지 않고 원 단위 그대로 보여준다 (예: 74,250원) */
function exactWon(value: number): string {
  return `${value.toLocaleString("ko-KR")}원`;
}

function ProductPriceText({ product }: { product: Product }) {
  if (isVerifiedProduct(product)) {
    return (
      <span className="text-[13px] font-semibold text-ink">
        {exactWon(product.price)}
        <span className="ml-1 text-[11px] font-normal text-sub/80">
          (GiftFinder 확인 {product.checkedAt}
          {product.sourcePriceUpdatedAt && ` · 출처 페이지 가격갱신 ${product.sourcePriceUpdatedAt}`})
        </span>
      </span>
    );
  }
  return <span className="text-xs text-sub/80">가격 미확인</span>;
}

/** 확인된 상품의 출처 구분 (카카오 선물하기 / 브랜드 공식몰) */
function productBadge(product: Product): string {
  if (!isVerifiedProduct(product)) return "예시 상품";
  if (product.kakaoGiftUrl) return "확인된 상품 · 카카오 선물하기";
  if (getOfficialUrl(product)) return "확인된 상품 · 공식몰";
  if (product.priceCompareUrl) return "확인된 상품 · 가격비교";
  return "확인된 상품";
}

/**
 * 개별 브랜드 상품의 실제 사진. 상품 데이터(product.image)에 게시 근거를 확인한 사진이 있을 때만 보여준다.
 * 선물 종류의 예시 사진(gift.image)으로 대신하지 않는다.
 */
function ProductPhoto({ product, className, sizes }: { product: Product; className: string; sizes: string }) {
  const [failed, setFailed] = useState(false);
  if (!product.image || failed) return null;
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-lg border border-line bg-white ${className}`}>
      <Image
        src={product.image}
        alt={`${product.brand} ${product.model}${product.color ? ` ${product.color}` : ""} 상품 사진`}
        fill
        sizes={sizes}
        className="object-contain"
        onError={() => setFailed(true)}
      />
    </span>
  );
}

/**
 * 카드 앞면의 대표 제품 사진. 실제 제품 사진임을 표시하고, 불러오지 못하면 선물 종류 예시 사진(또는 아이콘)으로 돌아간다.
 */
function FeaturedProductPhoto({
  product,
  gift,
  className,
  sizes,
}: {
  product: Product;
  gift: Gift;
  className: string;
  sizes: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed || !product.image) return <GiftPhoto gift={gift} className={className} sizes={sizes} />;
  const name = `${product.brand} ${product.model}${product.color ? ` ${product.color}` : ""}`;
  return (
    <div className={`relative overflow-hidden bg-white ${className}`} data-testid="featured-photo" data-product-id={product.id}>
      <Image src={product.image} alt={`${name} 실제 제품 사진`} fill sizes={sizes} className="object-contain" onError={() => setFailed(true)} />
      <span className="absolute bottom-2 left-2 rounded bg-black/60 px-1.5 py-px text-[10px] font-medium text-white">
        실제 제품 사진 · {product.model}
      </span>
    </div>
  );
}

/** 카드 앞면의 대표 제품 이름·가격·사진 출처. 모두 같은 상품(product)에서 읽는다 */
function FeaturedProductInfo({ product }: { product: Product }) {
  return (
    <div className="mt-1.5" data-testid="featured-product">
      <p className="text-[13px] text-ink">
        <span className="font-semibold">
          {product.brand} {product.model}
          {product.color && ` (${product.color})`}
        </span>
        <span className="text-sub"> · </span>
        {isVerifiedProduct(product) ? (
          <>
            <span className="text-xs text-sub/80">확인 가격 </span>
            <span className="font-semibold">{exactWon(product.price)}</span>
            <span className="ml-1 text-[11px] text-sub/80">
              (GiftFinder 확인 {product.checkedAt}
              {product.sourcePriceUpdatedAt && ` · 출처 페이지 가격갱신 ${product.sourcePriceUpdatedAt}`})
            </span>
          </>
        ) : (
          <span className="text-xs text-sub/80">가격 미확인</span>
        )}
      </p>
      <PhotoCredit product={product} />
    </div>
  );
}

/** 사진 출처와 사용 근거 링크 */
function PhotoCredit({ product }: { product: Product }) {
  if (!product.image || !product.imageCredit) return null;
  const url = getImageSourceUrl(product);
  return (
    <span className="block text-[11px] leading-4 text-sub/80" data-testid="product-photo-credit">
      사진 출처:{" "}
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${product.brand} ${product.model} 사진 출처 ${product.imageCredit} (새 탭)`}
          className="underline underline-offset-2 hover:text-ink"
        >
          {product.imageCredit}
        </a>
      ) : (
        product.imageCredit
      )}
    </span>
  );
}

/** 브랜드·모델이 특정된 상품 목록. 확인되지 않은 가격은 보여주지 않는다 */
function ProductList({
  products,
  isSaved,
  onToggleSave,
}: {
  products: Product[];
  isSaved: (id: string) => boolean;
  onToggleSave: (id: string) => void;
}) {
  if (products.length === 0) return null;
  return (
    <div>
      <p className="mb-1 text-[13px] font-semibold text-ink">브랜드 상품</p>
      <p className="mb-2 text-xs text-sub/80">
        ‘확인된 상품’은 표시한 날짜에 판매 페이지에서 직접 확인한 가격이고, ‘예시 상품’은 가격을 확인하지 않은 모델 예시예요.
        현재 가격과 판매 상태는 연결된 페이지에서 확인해 주세요.
      </p>
      <ul className="divide-y divide-line rounded-xl border border-line bg-white">
        {products.map((product) => {
          const name = `${product.brand} ${product.model}`;
          return (
            <li key={product.id} data-product-id={product.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5 text-sm">
              <span className="flex min-w-0 flex-1 items-start gap-3">
                <ProductPhoto product={product} sizes="72px" className="h-[54px] w-[72px]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-xs text-sub/80">
                    {product.brand}
                    <span
                      className={`ml-1.5 rounded px-1.5 py-px text-[10px] font-medium ${
                        isVerifiedProduct(product) ? "bg-blush text-coral-hover" : "bg-line/70 text-sub"
                      }`}
                    >
                      {productBadge(product)}
                    </span>
                  </span>
                  <span className="block font-medium text-ink">
                    {product.model}
                    {product.color && <span className="ml-1 text-xs font-normal text-sub">({product.color})</span>}
                  </span>
                  <ProductPriceText product={product} />
                  {isVerifiedProduct(product) && product.source && (
                    <span className="block text-[11px] leading-4 text-sub/80">가격 출처: {product.source}</span>
                  )}
                  <PhotoCredit product={product} />
                </span>
              </span>
              <span className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto sm:shrink-0">
                {getProductLinks(product).map((link) => (
                  <ExternalLink key={link.url} link={link} name={name} variant="text" className="h-10 px-3 text-[13px]" />
                ))}
                <SaveButton
                  saved={isSaved(product.id)}
                  name={name}
                  onToggle={() => onToggleSave(product.id)}
                  className="h-11 w-11 border border-line"
                />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** 선택 조건에 따른 추천 근거. 선물 데이터의 태그로 확인되는 것만 보여주고, 맞지 않는 조건은 따로 밝힌다 */
function Evidence({ item }: { item: Recommendation }) {
  if (item.evidence.length === 0 && item.unmatchedConditions.length === 0) return null;
  return (
    <div className="space-y-1.5">
      {item.evidence.length > 0 && (
        <div>
          <p className="mb-1 text-[13px] font-semibold text-ink">선택한 조건 기준 추천 근거</p>
          <ul className="space-y-0.5 text-[13px] leading-6 text-sub">
            {item.evidence.map((line) => (
              <li key={line} className="flex gap-1.5">
                <span aria-hidden className="text-coral">
                  ✓
                </span>
                {line}
              </li>
            ))}
          </ul>
        </div>
      )}
      {item.unmatchedConditions.length > 0 && (
        <p className="text-xs leading-5 text-sub/90">
          <span className="font-semibold text-ink">추천 데이터에서 일치하지 않은 조건 </span>
          {item.unmatchedConditions.join(", ")} (추천 순서에만 반영)
        </p>
      )}
    </div>
  );
}

/** 실제로 일치한 관심사. 펼치지 않아도 보이는 영역에 둔다 */
function MatchedInterestChips({ item }: { item: Recommendation }) {
  if (item.matchedInterests.length === 0) return null;
  return (
    <>
      {item.matchedInterests.map((interest) => (
        <span
          key={interest}
          data-testid="matched-interest"
          className="inline-flex rounded-full border border-coral/30 bg-white px-2 py-0.5 text-[11px] font-semibold text-coral-hover"
        >
          <span aria-hidden className="mr-0.5">
            {INTEREST_EMOJI[interest]}
          </span>
          관심사 {interest} 일치
        </span>
      ))}
    </>
  );
}

function Cautions({ item }: { item: Recommendation }) {
  if (item.cautions.length === 0) return null;
  return (
    <ul className="space-y-0.5 text-xs leading-5 text-sub">
      {item.cautions.map((caution) => (
        <li key={caution}>⚠️ {caution}</li>
      ))}
    </ul>
  );
}

/** 이번 조건에서 추천한 이유: 실제로 일치한 조건만 (선물 소개와 분리) */
function FitReasons({ item, compact }: { item: Recommendation; compact: boolean }) {
  const lines = compact ? item.fitReasons.slice(0, 2) : item.fitReasons;
  return (
    <div className="mt-2 rounded-xl bg-cream/70 px-3 py-2" data-testid="fit-reasons">
      <p className="text-xs font-semibold text-ink">이번 조건에서 추천한 이유</p>
      {lines.length > 0 ? (
        <ul className="mt-0.5 space-y-0.5 text-[13px] leading-5 text-sub">
          {lines.map((line) => (
            <li key={line} className="flex gap-1.5">
              <span aria-hidden className="text-coral">
                ✓
              </span>
              {line}
            </li>
          ))}
          {compact && item.fitReasons.length > lines.length && (
            <li className="text-xs text-sub/80">외 {item.fitReasons.length - lines.length}개는 자세히 보기에서 확인</li>
          )}
        </ul>
      ) : (
        <p className="mt-0.5 text-[13px] leading-5 text-sub">선택한 조건과 일치하는 추천 근거가 데이터에 없어요.</p>
      )}
      {item.unmatchedConditions.length > 0 && (
        <p className="mt-0.5 text-[11px] leading-4 text-sub/80">
          {item.unmatchedConditions.join(", ")}: 이 선물의 추천 데이터와 일치하지 않아요
        </p>
      )}
    </div>
  );
}

/** 구매 연결 버튼이 어디로 가는지: 확인된 상품 페이지인지, 검색 결과인지, 예산이 적용됐는지 */
function LinkNote({ link, name }: { link: PurchaseLink; name?: string }) {
  const target = name ? ` · ${name}` : "";
  const text =
    link.type === "seller"
      ? `${link.site} 상품 페이지 (확인한 상품)${target}`
      : link.type === "price-compare"
        ? `${link.site} 같은 모델 가격 비교 페이지${target}`
        : link.budgetApplied
          ? `${link.site} 검색 결과 · ‘${link.query}’ · 예산 범위 적용`
          : `${link.site} 검색 결과 · ‘${link.query}’ · 예산 미적용, 가격은 다시 확인해 주세요`;
  return (
    <p className="mt-1.5 text-center text-[11px] leading-4 text-sub/80" data-testid="link-note" data-link-type={link.type}>
      {text}
      {link.affiliate && <span className="ml-1 rounded bg-line/70 px-1 font-semibold text-sub">제휴 링크</span>}
    </p>
  );
}

/** 선물 종류 검색 링크 (검색어별). 외부 검색에 예산이 적용됐는지 밝힌다 */
function SearchLinks({ item }: { item: Recommendation }) {
  const links = item.searchLinks;
  if (links.length === 0) return null;
  const applied = links.every((link) => link.budgetApplied);
  return (
    <div data-testid="search-links">
      <p className="mb-1 text-[13px] font-semibold text-ink">이 종류 검색하기 ({links[0].site})</p>
      <div className="flex flex-wrap gap-1.5">
        {links.map((link) => (
          <ExternalLink key={link.url} link={link} name={item.gift.name} variant="outline" className="h-8 px-3 text-[13px]" />
        ))}
      </div>
      <p className="mt-1 text-xs text-sub/80">
        {applied
          ? "검색 결과에 선택한 예산 범위를 가격 필터로 넣었어요. 실제 가격과 판매 상태는 다시 확인해 주세요."
          : "외부 검색 결과에는 예산이 적용되지 않아요. 검색 결과의 가격을 다시 확인해 주세요."}
      </p>
    </div>
  );
}

type CardActions = {
  isSaved: (id: string) => boolean;
  onToggleSave: (id: string) => void;
};

/**
 * 추천 카드. 기본으로는 사진·찜·이름·카테고리·가격·예산 배지·일치한 관심사·선물 소개 한 문장·구매 연결 버튼만 보여주고,
 * 예산 설명·추천 근거·확인할 점·브랜드 상품은 "자세히 보기"로 접는다.
 * 예시 이미지·가격 미확인 같은 표시는 항상 보이는 영역에 둔다.
 */
function IdeaCard({
  item,
  badge,
  featured = false,
  open,
  onToggle,
  isSaved,
  onToggleSave,
}: {
  item: Recommendation;
  badge: string;
  featured?: boolean;
  open: boolean;
  onToggle: () => void;
} & CardActions) {
  const { gift } = item;
  const detailsId = useId();
  const verified = item.products.find(isVerifiedProduct);
  const featuredProduct = item.featuredProduct;
  const primaryLink = item.primaryLink;
  const primaryName = item.primaryLinkName;

  return (
    <article
      data-gift-id={gift.id}
      className={
        featured
          ? "grid gap-5 rounded-[22px] border border-coral/30 bg-white p-4 shadow-panel sm:p-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]"
          : "flex flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-card"
      }
    >
      <div className="relative">
        {featuredProduct ? (
          <FeaturedProductPhoto
            product={featuredProduct}
            gift={gift}
            sizes={featured ? "(min-width: 768px) 440px, 100vw" : "(min-width: 768px) 360px, 100vw"}
            className={featured ? "aspect-[4/3] rounded-2xl border border-line" : "aspect-[16/10] border-b border-line"}
          />
        ) : (
          <GiftPhoto
            gift={gift}
            sizes={featured ? "(min-width: 768px) 440px, 100vw" : "(min-width: 768px) 360px, 100vw"}
            className={featured ? "aspect-[4/3] rounded-2xl" : "aspect-[16/10]"}
          />
        )}
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            featured ? "bg-coral text-white" : "bg-white/90 text-ink"
          }`}
        >
          {badge}
        </span>
        <SaveButton
          saved={isSaved(gift.id)}
          name={gift.name}
          onToggle={() => onToggleSave(gift.id)}
          className="absolute right-3 top-3 h-9 w-9 shadow-card before:absolute before:-inset-1 before:content-['']"
        />
      </div>

      <div className={featured ? "flex min-w-0 flex-col" : "flex flex-1 flex-col p-5"}>
        <h3
          className={`line-clamp-2 font-bold leading-snug tracking-tight text-ink ${
            featured ? "text-[22px]" : "min-h-[2lh] text-[17px]"
          }`}
        >
          {gift.name}
        </h3>
        <p className="mt-0.5 text-xs text-sub/80">
          <GiftKind gift={gift} />
        </p>
        <div className="mt-2">
          <IdeaPrice gift={gift} size={featured ? "lg" : "md"} />
          {featuredProduct ? (
            <FeaturedProductInfo product={featuredProduct} />
          ) : verified && (
            <p className="text-[13px] text-ink">
              <span className="mr-1 text-xs text-sub/80">확인 가격</span>
              {exactWon(verified.price)} ({verified.brand} {verified.model}, {verified.checkedAt} 확인)
            </p>
          )}
        </div>
        <div className="mt-1.5 flex min-h-6 flex-wrap items-center gap-1.5">
          <BudgetFitBadge fit={item.budgetFit} />
          {item.matchedClues.length > 0 && (
            <span
              data-testid="matched-clue"
              className="inline-flex rounded-full bg-coral px-2 py-0.5 text-[11px] font-semibold text-white"
            >
              단서 일치
            </span>
          )}
          <MatchedInterestChips item={item} />
          {item.cautions.length > 0 && (
            <span className="rounded-full bg-line/70 px-2 py-0.5 text-[11px] font-semibold text-sub">확인 필요</span>
          )}
        </div>
        {item.clueReason && (
          <p
            data-testid="clue-reason"
            className="mt-2.5 rounded-xl border border-coral/30 bg-blush/60 px-3 py-2 text-[13px] leading-5 text-ink"
          >
            <span className="mr-1 font-semibold text-coral-hover">💡 알려주신 단서</span>
            {item.clueReason}
          </p>
        )}
        <p
          className={`mt-2.5 line-clamp-2 leading-6 ${
            featured ? "text-[15px] text-ink" : "min-h-[2lh] text-sm text-sub"
          }`}
        >
          <span className="mr-1 text-xs font-semibold text-sub/80">선물 소개</span>
          {item.reason}
        </p>
        <FitReasons item={item} compact={!featured} />

        {/* 좁은 카드에서는 구매 연결 버튼을 한 줄 전체로, 넓은 카드에서는 나란히 */}
        <div className={`mt-auto flex pt-4 ${featured ? "flex-col gap-2 sm:flex-row" : "flex-col gap-3"}`}>
          <ExternalLink
            link={primaryLink}
            name={primaryName}
            variant="solid"
            className={`h-10 min-w-0 shrink-0 whitespace-nowrap px-3 ${featured ? "sm:flex-1" : ""}`}
          />
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={detailsId}
            className={`min-w-0 shrink-0 rounded-full text-sm font-semibold transition-colors ${
              featured
                ? "h-10 border border-line px-3 text-ink hover:border-coral/40 hover:bg-blush sm:flex-1"
                : "h-10 text-sub hover:bg-blush hover:text-ink"
            }`}
          >
            {open ? "접기 ▴" : "자세히 보기 ▾"}
          </button>
        </div>
        <LinkNote link={primaryLink} name={primaryName} />

        {open && (
          <div id={detailsId} className="mt-4 space-y-3 rounded-2xl bg-cream p-4">
            {item.budgetNote && (
              <p className="text-[13px] leading-6 text-sub">
                <span className="font-semibold text-ink">예산 판정 </span>
                {item.budgetNote}
              </p>
            )}
            <Evidence item={item} />
            <Cautions item={item} />
            <CheckPoints gift={gift} />
            <ProductList products={item.products} isSaved={isSaved} onToggleSave={onToggleSave} />
            <SearchLinks item={item} />
            {gift.findAt && <p className="text-xs text-sub/80">비슷한 상품은 {gift.findAt}에서도 찾아볼 수 있어요.</p>}
          </div>
        )}
      </div>
    </article>
  );
}

const ALTERNATIVE_BADGE: Record<Alternative["id"], string> = {
  "wider-budget": "예산 변경",
  "lower-budget": "더 낮은 예산",
  "other-category": "다른 카테고리",
};

/** 대안 하나의 내용: 무엇을 바꾸고 무엇을 유지했는지, 실제 후보 수, 카드 */
function AlternativeBody({
  alternative,
  openDetailId,
  onToggleDetail,
  onApply,
  ...cardActions
}: {
  alternative: Alternative;
  openDetailId: string | null;
  onToggleDetail: (id: string) => void;
  onApply: (patch: Partial<Conditions>) => void;
} & CardActions) {
  return (
    <div>
      <p className="text-[13px] text-sub">{alternative.description}</p>
      <div className="mb-3 mt-2 space-y-1 text-xs">
        <p className="flex flex-wrap items-center gap-1.5">
          <span className="text-sub/80">바꾼 조건</span>
          {alternative.changed.map((label) => (
            <span key={label} className="rounded-full bg-apricot/25 px-2 py-0.5 font-medium text-ink">
              {label}
            </span>
          ))}
        </p>
        {alternative.kept.length > 0 && (
          <p className="flex flex-wrap items-center gap-1.5">
            <span className="text-sub/80">유지한 조건</span>
            {alternative.kept.map((label) => (
              <span key={label} className="rounded-full bg-cream px-2 py-0.5 font-medium text-ink">
                {label}
              </span>
            ))}
          </p>
        )}
        {alternative.total > alternative.items.length && (
          <p className="text-sub/80">
            후보 {alternative.total}개 중 {alternative.items.length}개를 보여드려요.
          </p>
        )}
      </div>
      {alternative.budgetOptions && alternative.budgetOptions.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2" data-testid="lower-budget-options">
          {alternative.budgetOptions.map((option) => (
            <Pill
              key={option.budgetId}
              label={`예산을 ${withRo(option.label)} 바꾸기 · 새 후보 ${option.count}개${
                option.otherAgeCount > 0 ? ` (다른 연령대 ${option.otherAgeCount}개 포함)` : ""
              }`}
              selected={false}
              onClick={() => onApply(option.patch)}
            />
          ))}
        </div>
      )}
      <div className="grid items-start gap-4 md:grid-cols-3">
        {alternative.items.map((item) => (
          <IdeaCard
            key={item.gift.id}
            item={item}
            badge={`${ALTERNATIVE_BADGE[alternative.id]}${item.ageFit === "miss" ? " · 다른 연령대" : ""}`}
            open={openDetailId === item.gift.id}
            onToggle={() => onToggleDetail(item.gift.id)}
            {...cardActions}
          />
        ))}
      </div>
    </div>
  );
}

function Question({
  id,
  title,
  hint,
  required = false,
  error,
  children,
}: {
  id?: string;
  title: string;
  hint?: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}) {
  const labelId = useId();
  const errorId = useId();
  return (
    <div
      id={id}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={error ? errorId : undefined}
      className="scroll-mt-24 border-t border-line py-5 first:border-t-0 first:pt-0"
    >
      <div className="mb-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <span id={labelId} className="text-[15px] font-semibold text-ink">
          {title}
          {required && (
            <>
              <span aria-hidden className="ml-0.5 text-coral">
                *
              </span>
              <span className="sr-only">(필수)</span>
            </>
          )}
        </span>
        {hint && <span className="text-xs text-sub/80">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-[13px] font-medium text-coral-hover">
          {error}
        </p>
      )}
    </div>
  );
}

/** 문장 입력에서 단서를 찾은 결과 (입력 문장은 이 브라우저 상태에만 둔다) */
type ClueFeedback = ClueParseResult & { text: string };

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * 인식하지 못한 표현 제안. 사용자가 보낼 내용을 확인하고 직접 누를 때만 Google 애널리틱스 이벤트로 보낸다.
 * 입력 문장을 자동으로 보내지 않는다.
 */
function ClueSuggestion({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(text.slice(0, SUGGESTION_MAX));
  const [status, setStatus] = useState<"idle" | "sent" | "failed">("idle");
  const blocked = suggestionBlockedReason(value);

  if (status === "sent") {
    return <p className="mt-1 text-xs text-sub">제안을 보냈어요. 단서 사전을 고칠 때 참고할게요.</p>;
  }
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-1 text-xs font-semibold text-coral-hover underline underline-offset-4"
      >
        이 표현을 단서 후보로 제안하기 (선택)
      </button>
    );
  }
  const send = () => {
    if (blocked) return;
    if (typeof window.gtag !== "function") {
      setStatus("failed");
      return;
    }
    window.gtag("event", "clue_suggestion", { phrase: value.trim() });
    setStatus("sent");
  };
  return (
    <div className="mt-2 rounded-xl border border-line bg-white p-3" data-testid="clue-suggestion">
      <label htmlFor="clue-suggestion-text" className="text-xs font-semibold text-ink">
        보낼 표현 (최대 {SUGGESTION_MAX}자, 수정 가능)
      </label>
      <input
        id="clue-suggestion-text"
        value={value}
        maxLength={SUGGESTION_MAX}
        autoComplete="off"
        onChange={(event) => {
          setValue(event.target.value);
          setStatus("idle");
        }}
        className="mt-1 h-9 w-full rounded-lg border border-line px-3 text-sm"
      />
      <p className="mt-1 text-[11px] leading-4 text-sub/80">
        ‘보내기’를 누르면 이 표현만 사이트 분석 도구(Google 애널리틱스)에 익명 이벤트로 보내요. 이름·연락처 같은 개인정보는 넣지 마세요.
      </p>
      {blocked && value.trim() && <p className="mt-1 text-xs text-coral-hover">{blocked}</p>}
      {status === "failed" && <p className="mt-1 text-xs text-coral-hover">지금은 보낼 수 없어요. 광고·추적 차단 기능이 켜져 있을 수 있어요.</p>}
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={send}
          disabled={Boolean(blocked)}
          className="h-8 rounded-full bg-ink px-3 text-xs font-semibold text-white disabled:opacity-40"
        >
          보내기
        </button>
        <button type="button" onClick={() => setOpen(false)} className="h-8 rounded-full px-3 text-xs text-sub hover:bg-line/50">
          취소
        </button>
      </div>
    </div>
  );
}

/** 받는 분에 대해 아는 사실: 빠른 선택 버튼 + 짧은 문장 입력. 선택 사항이며 순서만 조정한다 */
function ClueQuestion({
  selected,
  onToggle,
  text,
  onTextChange,
  onRecognize,
  feedback,
}: {
  selected: ClueId[];
  onToggle: (id: ClueId) => void;
  text: string;
  onTextChange: (text: string) => void;
  onRecognize: () => void;
  feedback: ClueFeedback | null;
}) {
  return (
    <Question
      title="받는 분에 대해 아는 게 있나요?"
      hint="선택 사항 · 고르지 않아도 검색할 수 있어요. 단서는 예산·관심사 조건 안에서 순서만 바꿔요"
    >
      {CLUES.map((clue) => (
        <Pill
          key={clue.id}
          label={clue.label}
          emoji={clue.emoji}
          selected={selected.includes(clue.id)}
          onClick={() => onToggle(clue.id)}
        />
      ))}
      <div className="mt-1 w-full basis-full">
        <label htmlFor="clue-text" className="text-[13px] font-semibold text-ink">
          직접 적기 <span className="font-normal text-sub/80">(짧은 문장, 최대 {CLUE_TEXT_MAX}자)</span>
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="clue-text"
            value={text}
            maxLength={CLUE_TEXT_MAX}
            autoComplete="off"
            placeholder="예: 커피는 안 마시지만 최근 자취를 시작했어요"
            onChange={(event) => onTextChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                event.preventDefault();
                onRecognize();
              }
            }}
            className="h-10 min-w-0 flex-1 rounded-full border border-line bg-white px-4 text-sm placeholder:text-sub/60 focus:border-coral/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={onRecognize}
            disabled={!text.trim()}
            className="h-10 shrink-0 rounded-full border border-coral/40 px-4 text-[13px] font-semibold text-coral-hover hover:bg-blush disabled:opacity-40"
          >
            단서 찾기
          </button>
        </div>
        <p className="mt-1 text-[11px] leading-4 text-sub/80">
          적은 문장은 이 브라우저 안에서 단서를 찾는 데만 쓰고, 저장하거나 서버·분석 도구로 보내지 않아요.
        </p>
        <div aria-live="polite" data-testid="clue-feedback">
          {feedback && (
            <div className="mt-2 space-y-1 text-[13px] leading-5 text-sub">
              {feedback.recognized.length > 0 && (
                <p>
                  <span className="font-semibold text-ink">인식한 단서: </span>
                  {feedback.recognized.map((id) => `‘${clueLabel(id)}’`).join(", ")}. 위 버튼에 선택했어요. 잘못 인식했다면 버튼을 눌러 해제하세요.
                </p>
              )}
              {feedback.negated.length > 0 && (
                <p>
                  {feedback.negated.map((id) => `‘${clueLabel(id)}’`).join(", ")}: ‘안 ~해요’ 같은 부정 표현이라 반영하지 않았어요.
                </p>
              )}
              {feedback.unrecognized && (
                <div>
                  <p>인식한 단서가 없어요. 위 버튼에서 골라 주세요.</p>
                  <ClueSuggestion key={feedback.text} text={feedback.text} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Question>
  );
}

const FOOTER_LINK = "text-[13px] text-sub transition-colors hover:text-ink";

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-[13px] font-semibold text-ink">{title}</h2>
      <ul className="mt-3 space-y-2.5">{children}</ul>
    </div>
  );
}

function SectionTitle({ title, center = false, children }: { title: string; center?: boolean; children?: ReactNode }) {
  return (
    <div className={`mb-7 flex flex-wrap items-end gap-x-4 gap-y-2 ${center ? "justify-center text-center" : "justify-between"}`}>
      <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h2>
      {children}
    </div>
  );
}

function HeroIllustration() {
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[200px] sm:max-w-[240px] md:max-w-[250px] lg:max-w-[270px]">
      <div className="absolute inset-[6%] rounded-full bg-white/70" />
      <div className="absolute inset-[18%] rounded-full bg-blush" />

      {/* Gift box */}
      <div className="absolute bottom-[20%] left-[20%] h-[40%] w-[46%]">
        <div className="absolute -top-[13%] left-1/2 z-30 h-[20%] w-[52%] -translate-x-1/2">
          <span className="absolute left-0 top-[10%] h-[90%] w-1/2 -rotate-12 rounded-[50%] border-[6px] border-apricot" />
          <span className="absolute right-0 top-[10%] h-[90%] w-1/2 rotate-12 rounded-[50%] border-[6px] border-apricot" />
          <span className="absolute left-1/2 top-[35%] h-[55%] w-[24%] -translate-x-1/2 rounded-full bg-apricot" />
        </div>
        <div className="absolute inset-x-0 top-0 z-20 h-[28%] rounded-2xl bg-coral" />
        <div className="absolute inset-x-[6%] bottom-0 top-[22%] z-10 rounded-b-[20px] bg-coral/80" />
        <div className="absolute inset-y-0 left-1/2 z-20 w-[14%] -translate-x-1/2 bg-apricot" />
      </div>
      <div className="absolute bottom-[16%] left-[22%] h-3 w-[42%] rounded-[50%] bg-ink/10 blur-sm" />

      {/* Message card */}
      <div className="absolute right-[6%] top-[16%] w-[36%] rotate-6 rounded-2xl border border-line bg-white p-3 shadow-card">
        <p className="text-[10px] font-semibold text-coral">To. 소중한 사람</p>
        <div className="mt-2 space-y-1.5">
          <span className="block h-1 w-full rounded-full bg-line/60" />
          <span className="block h-1 w-4/5 rounded-full bg-line/60" />
        </div>
      </div>

      <span className="absolute left-[8%] top-[20%] flex h-11 w-11 -rotate-12 items-center justify-center rounded-2xl bg-white text-xl shadow-card">
        💝
      </span>
      <span className="absolute left-[4%] bottom-[30%] flex h-9 w-9 rotate-6 items-center justify-center rounded-xl bg-white text-base shadow-card">
        ✨
      </span>

      {/* Chip */}
      <div className="absolute bottom-[8%] right-[8%] flex items-center gap-1.5 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3 shadow-card">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-coral text-white">
          <Icon name="check" className="h-3.5 w-3.5" />
        </span>
        <span className="text-[11px] font-semibold text-ink">조건에 맞춰 추천</span>
      </div>
    </div>
  );
}

function SavedThumb({ item }: { item: SavedItem }) {
  if (item.kind === "idea") {
    return <GiftPhoto gift={item.gift} sizes="96px" className="aspect-[4/3] w-20 shrink-0 rounded-xl" />;
  }
  if (item.product.image) {
    return <ProductPhoto product={item.product} sizes="96px" className="aspect-[4/3] w-20 rounded-xl" />;
  }
  return (
    <div className="flex aspect-[4/3] w-20 shrink-0 items-center justify-center rounded-xl bg-cream text-center text-[10px] leading-tight text-sub/80">
      상품 사진
      <br />
      없음
    </div>
  );
}

function savedName(item: SavedItem) {
  return item.kind === "idea" ? item.gift.name : `${item.product.brand} ${item.product.model}`;
}

function SavedPrice({ item }: { item: SavedItem }) {
  if (item.kind === "idea") return <IdeaPrice gift={item.gift} />;
  return <ProductPriceText product={item.product} />;
}

/**
 * 찜·비교의 구매 연결. 검색 조건이 있으면 그 예산으로 계산한 대표 연결(확인된 상품 페이지 → 종류 검색)을 쓰고,
 * 없으면 예산 없이 같은 규칙으로 고른다. 브랜드 상품은 판매·가격 비교·검색 순.
 */
function savedLinks(
  item: SavedItem,
  check: (ConditionCheck & { conditions: Conditions }) | null,
): { links: PurchaseLink[]; name: string } {
  if (item.kind === "product") {
    return { links: getProductLinks(item.product, check ? resolveBudget(check.conditions) : null), name: savedName(item) };
  }
  if (check) return { links: [check.recommendation.primaryLink], name: check.recommendation.primaryLinkName };
  const verifiedFirst = [...item.gift.products].sort((a, b) => Number(isVerifiedProduct(b)) - Number(isVerifiedProduct(a)));
  const primary = getPrimaryLink(item.gift, verifiedFirst, null);
  return { links: [primary.link], name: primary.name };
}

/** 창을 닫은 뒤 포커스를 돌려줄 곳이 사라졌을 때의 대체 위치: 헤더의 찜 목록 버튼 */
const focusWishlistButton = () => document.getElementById("wishlist-button");

function WishlistPanel({
  items,
  compareIds,
  onToggleCompare,
  onRemove,
  onCompare,
  onClose,
  removedNotice,
}: {
  items: SavedItem[];
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onRemove: (id: string) => void;
  onCompare: () => void;
  onClose: () => void;
  /** 지금 데이터에 없어 찜에서 정리한 항목 수 (알릴 것이 없으면 null) */
  removedNotice: number | null;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalDialog(dialogRef, { onClose, fallbackFocus: focusWishlistButton });
  const full = compareIds.length >= MAX_COMPARE;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex justify-end bg-ink/30" onClick={onClose} data-testid="wishlist-backdrop">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wishlist-title"
        aria-describedby="wishlist-desc"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="flex h-full w-full max-w-[420px] flex-col bg-background shadow-panel outline-none"
      >
        <div className="flex items-center justify-between border-b border-line bg-white px-5 py-4">
          <div>
            <h2 id="wishlist-title" className="text-lg font-bold text-ink">
              찜 목록 <span className="text-coral">{items.length}</span>
            </h2>
            <p id="wishlist-desc" className="text-xs text-sub/80">
              이 브라우저에만 저장돼요. 최대 {MAX_COMPARE}개를 골라 비교할 수 있어요.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="찜 목록 닫기"
            className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sub hover:bg-line/60"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4" data-testid="wishlist-scroll">
          {removedNotice !== null && (
            <p role="status" data-testid="wishlist-removed-notice" className="mb-3 rounded-xl bg-cream px-3 py-2 text-[13px] leading-5 text-sub">
              찜해 둔 항목 중 {removedNotice}개는 상품 정보가 정리되어 더 이상 볼 수 없어 목록에서 뺐어요. 나머지 찜은 그대로예요.
            </p>
          )}
          {items.length === 0 ? (
            <p className="py-10 text-center text-sm text-sub">
              아직 찜한 선물이 없어요.
              <br />
              추천 카드의 ♡ 버튼으로 찜해 보세요.
            </p>
          ) : (
            <ul className="space-y-3">
              {items.map((item) => {
                const checked = compareIds.includes(item.id);
                const name = savedName(item);
                return (
                  <li key={item.id} data-saved-id={item.id} className="flex gap-3 rounded-2xl border border-line bg-white p-3">
                    <SavedThumb item={item} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-sub/80">{item.kind === "idea" ? "선물 아이디어" : `${item.gift.name} · 브랜드 상품`}</p>
                      <p className="truncate text-sm font-semibold text-ink">{name}</p>
                      <SavedPrice item={item} />
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <label
                          className={`-ml-2 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-2 text-[13px] ${
                            !checked && full ? "text-sub/50" : "text-ink"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={!checked && full}
                            onChange={() => onToggleCompare(item.id)}
                            className="h-4 w-4 accent-[#ff6b6b]"
                          />
                          비교에 담기
                        </label>
                        <button
                          type="button"
                          onClick={() => onRemove(item.id)}
                          aria-label={`${name} 찜 삭제`}
                          className="-mr-2 ml-auto inline-flex min-h-11 items-center rounded-lg px-3 text-[13px] text-sub underline-offset-2 hover:text-ink hover:underline"
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="border-t border-line bg-white px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          <button
            type="button"
            onClick={onCompare}
            disabled={compareIds.length < 2}
            className="h-12 w-full rounded-full bg-coral text-[15px] font-semibold text-white transition-colors hover:bg-coral-hover disabled:cursor-not-allowed disabled:bg-line disabled:text-sub"
          >
            {compareIds.length < 2 ? "2개 이상 골라 비교하기" : `선택한 ${compareIds.length}개 비교하기`}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function CompareDialog({
  items,
  conditions,
  onClose,
}: {
  items: SavedItem[];
  /** 마지막 검색 조건 (결과 카테고리 필터 포함). 검색 전이면 null */
  conditions: Conditions | null;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalDialog(dialogRef, { onClose, fallbackFocus: focusWishlistButton });
  const cols = items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2";
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/40 sm:items-center sm:p-6" onClick={onClose} data-testid="compare-backdrop">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-title"
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[100dvh] w-full max-w-[1040px] flex-col bg-background outline-none sm:max-h-[90vh] sm:rounded-[22px]"
      >
        <div className="flex items-center justify-between border-b border-line bg-white px-5 py-4 sm:rounded-t-[22px]">
          <h2 id="compare-title" className="text-lg font-bold text-ink">
            찜한 선물 비교 ({items.length})
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="비교 닫기"
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-sub hover:bg-line/60"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6" data-testid="compare-scroll">
          <div className={`grid gap-4 ${cols}`}>
            {items.map((item) => {
              const name = savedName(item);
              // 선물 소개는 조건과 무관한 설명. 브랜드 상품은 선물 종류의 소개임을 밝힌다
              const intro = item.kind === "idea" ? item.gift.reason : `(${item.gift.name}) ${item.gift.reason}`;
              const check = conditions ? { conditions, ...checkAgainstConditions(item.gift, conditions) } : null;
              const saved = savedLinks(item, check);
              return (
                <section
                  key={item.id}
                  data-compare-id={item.id}
                  aria-label={name}
                  className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-white p-4"
                >
                  {item.kind === "idea" ? (
                    <GiftPhoto gift={item.gift} sizes="(min-width: 768px) 320px, 100vw" className="aspect-[4/3] rounded-xl" />
                  ) : item.product.image ? (
                    <div>
                      <ProductPhoto product={item.product} sizes="(min-width: 768px) 320px, 100vw" className="aspect-[4/3] w-full rounded-xl" />
                      <span className="mt-1 block">
                        <PhotoCredit product={item.product} />
                      </span>
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-cream text-sm text-sub/80">
                      확인된 상품 사진이 없어요
                    </div>
                  )}
                  <div>
                    <p className="text-[11px] text-sub/80">{item.kind === "idea" ? "선물 아이디어" : `${item.gift.name} · 브랜드 상품`}</p>
                    <h3 className="break-keep text-base font-bold text-ink">{name}</h3>
                  </div>
                  <dl className="space-y-3 text-[13px] leading-6">
                    <div>
                      <dt className="font-semibold text-ink">{item.kind === "product" && isVerifiedProduct(item.product) ? "확인 가격" : item.kind === "idea" ? "참고 예산" : "가격"}</dt>
                      <dd className="text-sub">
                        {item.kind === "idea" ? formatPrice(item.gift) : <ProductPriceText product={item.product} />}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-ink">선물 소개</dt>
                      <dd className="text-sub">{intro}</dd>
                    </div>
                    {item.kind === "product" && item.product.recommendReason && (
                      <div>
                        <dt className="font-semibold text-ink">상품 메모</dt>
                        <dd className="text-sub">{item.product.recommendReason}</dd>
                      </div>
                    )}
                    <div data-testid="compare-condition">
                      <dt className="font-semibold text-ink">지금 검색 조건과 비교</dt>
                      {check ? (
                        <dd className="text-sub">
                          {check.mismatches.length === 0 ? (
                            <p className="font-medium text-ink">현재 조건의 기본 추천 기준에 맞아요.</p>
                          ) : (
                            <ul className="space-y-0.5" data-testid="compare-mismatch">
                              {check.mismatches.map((line) => (
                                <li key={line} className="flex gap-1.5">
                                  <span aria-hidden>⚠️</span>
                                  {line}
                                </li>
                              ))}
                            </ul>
                          )}
                          {check.recommendation.fitReasons.length > 0 && (
                            <ul className="mt-1 space-y-0.5">
                              {check.recommendation.fitReasons.map((line) => (
                                <li key={line} className="flex gap-1.5">
                                  <span aria-hidden className="text-coral">
                                    ✓
                                  </span>
                                  {line}
                                </li>
                              ))}
                            </ul>
                          )}
                        </dd>
                      ) : (
                        <dd className="text-sub">조건을 골라 추천을 받으면, 그 조건과 맞는 점을 함께 보여드려요.</dd>
                      )}
                    </div>
                    <div>
                      <dt className="font-semibold text-ink">확인할 점</dt>
                      <dd className="text-sub">
                        {item.gift.checkPoints.length > 0 ? item.gift.checkPoints.join(" · ") : "—"}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex flex-col gap-2">
                    {saved.links.map((link, index) => (
                      <ExternalLink
                        key={link.url}
                        link={link}
                        name={name}
                        variant={index === 0 ? "solid" : "outline"}
                        className="h-10 w-full"
                      />
                    ))}
                    {saved.links[0] && <LinkNote link={saved.links[0]} name={saved.name} />}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [conditions, setConditions] = useState<Conditions>(EMPTY_CONDITIONS);
  const [submitted, setSubmitted] = useState<Conditions | null>(null);
  // 결과 화면의 카테고리 필터. 입력 폼(conditions)과 따로 관리하고, 새 검색·초기화 때 전체로 되돌린다
  const [resultCategory, setResultCategory] = useState<CategoryOption>(ANY_CATEGORY);
  const [errors, setErrors] = useState<Partial<Record<RequiredField, string>>>({});
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [openDetailId, setOpenDetailId] = useState<string | null>(null);
  const [showAllOthers, setShowAllOthers] = useState(false);
  const [openWidening, setOpenWidening] = useState<Alternative["id"] | null>(null);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareSelection, setCompareSelection] = useState<string[]>([]);
  // "20만원 초과"에서만 보이는 최대 예산 입력 (만원 단위 문자열)
  const [maxBudgetInput, setMaxBudgetInput] = useState("");
  // 받는 분 단서 문장 입력 (브라우저 상태에만 두고 조건·주소·저장소에 넣지 않는다)
  const [clueText, setClueText] = useState("");
  const [clueFeedback, setClueFeedback] = useState<ClueFeedback | null>(null);
  const maxBudgetError = conditions.budgetId === MAX_BUDGET_BUDGET_ID ? parseMaxBudget(maxBudgetInput).error : null;

  const wishlist = useWishlist();
  const savedItems = useMemo(
    () => wishlist.ids.map(findSavedItem).filter((item): item is SavedItem => item !== null),
    [wishlist.ids],
  );
  // 찜에서 삭제된 항목은 비교 대상에서도 뺀다
  const compareIds = compareSelection.filter((id) => wishlist.ids.includes(id));
  const compareItems = compareIds.map(findSavedItem).filter((item): item is SavedItem => item !== null);

  // 실제 추천에 쓰는 조건 = 제출한 조건 + 결과 카테고리 필터. 필터를 바꾸면 전체 데이터에서 다시 계산한다
  const applied = useMemo(
    () => (submitted ? { ...submitted, category: resultCategory } : null),
    [submitted, resultCategory],
  );
  const results = useMemo(() => (applied ? getRecommendations(applied, RESULT_COUNT) : null), [applied]);

  const clearError = (key: string) =>
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key as RequiredField];
      return next;
    });

  const update = <K extends keyof Conditions>(key: K, value: Conditions[K]) => {
    setConditions((prev) => ({ ...prev, [key]: prev[key] === value ? null : value }));
    clearError(key);
  };

  const set = <K extends keyof Conditions>(key: K, value: Conditions[K]) => {
    setConditions((prev) => ({ ...prev, [key]: value }));
    clearError(key);
  };

  const toggleInterest = (interest: Interest) => {
    setConditions((prev) => {
      if (prev.interests.includes(interest)) {
        return { ...prev, interests: prev.interests.filter((i) => i !== interest) };
      }
      if (prev.interests.length >= MAX_INTERESTS) return prev;
      return { ...prev, interests: [...prev.interests, interest] };
    });
  };

  const toggleClue = (id: ClueId) => {
    setConditions((prev) => ({
      ...prev,
      clues: prev.clues.includes(id) ? prev.clues.filter((c) => c !== id) : mergeClues(prev.clues, [id]),
    }));
  };

  /** 적은 문장에서 단서를 찾아 버튼 선택에 합친다 (같은 단서는 한 번만). 합친 단서 목록을 돌려준다 */
  const recognizeClueText = (): ClueId[] => {
    const text = clueText.trim();
    if (!text) return conditions.clues;
    const parsed = parseClueText(text);
    const merged = mergeClues(conditions.clues, parsed.recognized);
    setConditions((prev) => ({ ...prev, clues: mergeClues(prev.clues, parsed.recognized) }));
    setClueFeedback({ ...parsed, text });
    setClueText("");
    return merged;
  };

  const selectBudget = (budgetId: string) => {
    update("budgetId", budgetId);
    // 다른 구간으로 바꾸면 숨겨진 최대 예산 입력을 지워 추천에 영향을 주지 않게 한다
    if (budgetId !== MAX_BUDGET_BUDGET_ID || conditions.budgetId === MAX_BUDGET_BUDGET_ID) setMaxBudgetInput("");
  };

  const resetResultView = () => {
    setOpenDetailId(null);
    setShowAllOthers(false);
    setOpenWidening(null);
  };

  /**
   * 조건을 적용해 결과를 다시 계산한다. 다른 입력값은 그대로 유지된다.
   * 입력 폼에는 카테고리가 없으므로 제출 조건의 카테고리는 항상 상관없음이다.
   * keepCategory가 false(새 검색)이면 결과 카테고리 필터도 전체로 되돌린다.
   */
  const runSearch = (raw: Conditions, scroll = true, keepCategory = false) => {
    const next: Conditions = {
      ...raw,
      category: ANY_CATEGORY,
      maxBudget: raw.budgetId === MAX_BUDGET_BUDGET_ID ? raw.maxBudget : null,
    };
    if (!keepCategory) setResultCategory(ANY_CATEGORY);
    setMaxBudgetInput(next.maxBudget ? String(next.maxBudget / 10000) : "");
    setConditions(next);
    setSubmitted(next);
    setErrors({});
    resetResultView();
    if (scroll) requestAnimationFrame(() => scrollToId("results"));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missing = REQUIRED_FIELDS.filter((field) => !conditions[field.key]);
    if (missing.length > 0) {
      setErrors(Object.fromEntries(missing.map((field) => [field.key, field.message])));
      const first = document.getElementById(fieldId(missing[0].key));
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      first?.querySelector<HTMLButtonElement>("button")?.focus({ preventScroll: true });
      return;
    }
    const max = parseMaxBudget(maxBudgetInput);
    if (conditions.budgetId === MAX_BUDGET_BUDGET_ID && max.error) {
      const input = document.getElementById("max-budget");
      input?.scrollIntoView({ behavior: "smooth", block: "center" });
      input?.focus({ preventScroll: true });
      return;
    }
    // 문장을 적고 ‘단서 찾기’ 없이 바로 제출해도 단서를 반영한다
    const clues = recognizeClueText();
    runSearch({ ...conditions, clues, maxBudget: max.value });
  };

  const handleReset = () => {
    setConditions(EMPTY_CONDITIONS);
    setMaxBudgetInput("");
    setClueText("");
    setClueFeedback(null);
    setSubmitted(null);
    setResultCategory(ANY_CATEGORY);
    setErrors({});
    setAdvancedOpen(false);
    setShowAllOthers(false);
    setOpenWidening(null);
    scrollToId("recommend");
  };

  const editConditions = () => {
    if (submitted) {
      setConditions(submitted);
      setMaxBudgetInput(submitted.maxBudget ? String(submitted.maxBudget / 10000) : "");
    }
    const s = submitted;
    if (s && (s.age !== ANY_AGE || s.interests.length > 0 || s.excludeScent || s.excludeSize || s.clues.length > 0)) {
      setAdvancedOpen(true);
    }
    scrollToId("recommend");
  };

  const applyOccasion = (occasion: Occasion) => {
    setConditions((prev) => ({ ...prev, occasion }));
    clearError("occasion");
    scrollToId("recommend");
  };

  /** 결과 화면에서 조건 하나만 바꿔 다시 추천 (다른 입력값과 결과 카테고리 필터 유지) */
  const refine = (patch: Partial<Conditions>) => {
    if (!submitted) return;
    runSearch({ ...submitted, ...patch }, false, true);
  };

  /** 결과 카테고리만 바꿔 다시 계산 (관심사·예산 등 다른 조건 유지) */
  const selectResultCategory = (category: CategoryOption) => {
    setResultCategory(category);
    resetResultView();
  };

  const toggleDetail = (id: string) => setOpenDetailId((prev) => (prev === id ? null : id));

  const cardActions: CardActions = { isSaved: wishlist.has, onToggleSave: wishlist.toggle };

  const advancedCount =
    (conditions.age !== ANY_AGE ? 1 : 0) +
    conditions.interests.length +
    conditions.clues.length +
    (conditions.excludeScent ? 1 : 0) +
    (conditions.excludeSize ? 1 : 0);

  const submittedBudget = results?.budget ?? null;
  const submittedAge = submitted && submitted.age !== ANY_AGE ? submitted.age : null;
  const submittedCategory = submitted && resultCategory !== ANY_CATEGORY ? resultCategory : null;
  const submittedSummary = submitted
    ? [
        submitted.relation,
        submitted.occasion,
        submittedBudget?.label,
        submittedAge,
        submitted.interests.length > 0 &&
          `관심사 ${submitted.interests.join("·")}${submitted.interests.length > 1 ? " (하나 이상 일치)" : ""}`,
        submitted.unsureTaste && "취향 모름",
        submitted.excludeScent && "향 제품 제외",
        submitted.excludeSize && "사이즈 선택 없는 선물",
      ].filter((value): value is string => Boolean(value))
    : [];
  const resultTitle = submitted
    ? `${[submittedAge, submitted.relation, submitted.occasion, submittedCategory].filter(Boolean).join(" ")} 선물 추천`
    : "";

  const [best, ...rest] = results?.primary ?? [];
  const ageFallback = results?.otherAges ?? [];
  const alternatives = (results?.alternatives ?? []).filter((a) => a.id !== "lower-budget");
  const lowerBudget = results?.alternatives.find((a) => a.id === "lower-budget") ?? null;
  const activeWidening = alternatives.find((w) => w.id === openWidening);
  const categoryCounts = results?.categoryCounts;
  const allCategoryTotal = categoryCounts ? Object.values(categoryCounts).reduce((sum, n) => sum + n, 0) : 0;
  const visibleRest = showAllOthers ? rest : rest.slice(0, INITIAL_OTHERS);
  const budgetStep = results?.budgetStep ?? null;
  const shortage = results && applied ? describeShortage(applied, results) : null;
  const selectionTips = results && applied ? getSelectionTips(applied, results) : [];
  // 입력 폼이 마지막 검색 조건과 다른지 (결과 화면의 조건은 항상 마지막 검색 기준)
  const formDiffers =
    submitted !== null &&
    (["relation", "occasion", "budgetId", "age", "unsureTaste", "excludeScent", "excludeSize"] as const).some(
      (key) => conditions[key] !== submitted[key],
    ) ||
    (submitted !== null && conditions.interests.join(",") !== submitted.interests.join(",")) ||
    (submitted !== null && conditions.clues.join(",") !== submitted.clues.join(",")) ||
    (submitted !== null && clueText.trim() !== "");
  const unmatchedClues = results?.unmatchedClues ?? [];
  const removedByInterest = results?.diagnostics.removedByInterest ?? 0;
  // 기본 추천에서 실제로 지킨 조건 (관계·목적은 순서에만 반영)
  const primaryRule = submitted
    ? [
        submittedCategory && `카테고리 ${submittedCategory}(결과 필터)`,
        submittedBudget && `예산 ${submittedBudget.label}`,
        submitted.interests.length > 0 &&
          (submitted.interests.length > 1
            ? `관심사 ${submitted.interests.join("·")} 중 하나 이상 일치`
            : `관심사 ${submitted.interests[0]} 일치`),
        submittedAge && `${submittedAge} 추천 또는 연령 공통`,
        submitted.excludeScent && "향 제품 제외",
        submitted.excludeSize && "사이즈 선택 없는 선물",
      ].filter((value): value is string => Boolean(value))
    : [];

  const filterToggles: { key: "excludeScent" | "excludeSize" | "unsureTaste"; label: string }[] = [
    { key: "excludeScent", label: "향 제품 제외" },
    { key: "excludeSize", label: "사이즈 선택 없는 선물" },
    { key: "unsureTaste", label: "취향을 잘 모르겠어요" },
  ];

  return (
    <div className="flex min-h-full flex-col bg-background text-[15px] text-ink">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur">
        <nav className={`${CONTAINER} flex h-16 items-center justify-between`}>
          <Logo />
          <ul className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-sm font-medium text-sub transition-colors hover:text-ink">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <button
              id="wishlist-button"
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`찜 목록 열기 (${savedItems.length}개)`}
              aria-haspopup="dialog"
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-sm font-semibold text-ink transition-colors hover:border-coral/40 hover:bg-blush"
            >
              <Icon name="heart" filled={savedItems.length > 0} className="h-4 w-4 text-coral" />
              찜 <span data-testid="wishlist-count">{savedItems.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "메뉴 닫기" : "메뉴 열기"}
              aria-expanded={menuOpen}
              className="flex h-11 w-11 items-center justify-center rounded-full text-sub hover:bg-line/60 md:hidden"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <ul className={`${CONTAINER} pb-3 md:hidden`}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-blush"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-[linear-gradient(180deg,#fff0ed_0%,#fff9f5_100%)]">
          <div className={`${CONTAINER} grid items-center gap-4 pb-8 pt-6 md:grid-cols-[1.4fr_1fr] md:gap-6 md:py-8`}>
            <div className="text-center md:text-left">
              <h1 className="text-[30px] font-bold leading-[1.3] tracking-tight text-ink sm:text-[36px] lg:text-[42px]">
                선물 고민,
                <br />
                더 쉽게 해결해보세요
              </h1>
              <p className="mt-3 text-[15px] leading-7 text-sub sm:text-base">
                누구에게, 어떤 날, 얼마 정도인지만 고르면 어울리는 선물을 추천해드려요.
              </p>
              <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row md:justify-start">
                <button
                  type="button"
                  onClick={() => scrollToId("recommend")}
                  className="h-12 rounded-full bg-coral px-7 text-[15px] font-semibold text-white transition-colors hover:bg-coral-hover"
                >
                  선물 추천받기
                </button>
                <button
                  type="button"
                  onClick={() => scrollToId("popular")}
                  className="h-12 rounded-full border border-line bg-white px-7 text-[15px] font-semibold text-ink transition-colors hover:border-coral/40"
                >
                  선물 아이디어 보기
                </button>
              </div>
            </div>
            <HeroIllustration />
          </div>
        </section>

        {/* Recommendation Form */}
        <section id="recommend" className={`${CONTAINER} scroll-mt-16 pt-8 md:pt-10`}>
          <div className="mx-auto max-w-[760px]">
            <SectionTitle center title="선물 받을 분을 알려주세요" />
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-[22px] border border-line bg-white p-5 shadow-panel sm:p-8"
            >
              <p className="mb-5 text-xs text-sub/80">
                <span className="text-coral">*</span> 표시는 필수 항목이에요.
              </p>
              <Question id={fieldId("relation")} title="누구에게" required error={errors.relation}>
                {RELATIONS.map((relation) => (
                  <Pill
                    key={relation}
                    label={relation}
                    emoji={RELATION_EMOJI[relation]}
                    selected={conditions.relation === relation}
                    onClick={() => update("relation", relation)}
                  />
                ))}
              </Question>
              <Question id={fieldId("occasion")} title="선물 목적" required error={errors.occasion}>
                {OCCASIONS.map((occasion) => (
                  <Pill
                    key={occasion}
                    label={occasion}
                    emoji={OCCASION_EMOJI[occasion]}
                    selected={conditions.occasion === occasion}
                    onClick={() => update("occasion", occasion)}
                  />
                ))}
              </Question>
              <Question id={fieldId("budgetId")} title="예산" required hint={BUDGET_RULE_TEXT} error={errors.budgetId}>
                {BUDGETS.map((budget) => (
                  <Pill
                    key={budget.id}
                    label={budget.label}
                    selected={conditions.budgetId === budget.id}
                    onClick={() => selectBudget(budget.id)}
                  />
                ))}
                {conditions.budgetId === MAX_BUDGET_BUDGET_ID && (
                  <div className="mt-1 basis-full rounded-xl bg-cream/70 px-3.5 py-3">
                    <label htmlFor="max-budget" className="text-[13px] font-semibold text-ink">
                      최대 예산 <span className="font-normal text-sub/80">(선택)</span>
                    </label>
                    <div className="mt-1.5 flex items-center gap-2">
                      <input
                        id="max-budget"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="예: 30"
                        value={maxBudgetInput}
                        onChange={(event) => setMaxBudgetInput(event.target.value)}
                        aria-invalid={Boolean(maxBudgetError)}
                        aria-describedby="max-budget-help"
                        className={`h-10 w-28 rounded-xl border bg-white px-3 text-sm text-ink outline-none focus:border-coral ${
                          maxBudgetError ? "border-coral" : "border-line"
                        }`}
                      />
                      <span className="text-sm text-ink">만원 이하</span>
                    </div>
                    {maxBudgetError ? (
                      <p id="max-budget-help" role="alert" className="mt-1.5 text-[13px] font-medium text-coral-hover">
                        {maxBudgetError}
                      </p>
                    ) : (
                      <p id="max-budget-help" className="mt-1.5 text-xs text-sub/80">
                        비워두면 상한 없이 찾아요. 30을 입력하면 20만원 초과~30만원 이하로 추천해요.
                      </p>
                    )}
                  </div>
                )}
              </Question>
              <Question title="취향" hint="받는 분의 사이즈나 향 취향을 모르면 선택하세요">
                <Pill
                  label="취향을 잘 모르겠어요"
                  emoji="🤔"
                  selected={conditions.unsureTaste}
                  onClick={() => set("unsureTaste", !conditions.unsureTaste)}
                />
              </Question>

              <div className="border-t border-line py-4">
                <button
                  type="button"
                  onClick={() => setAdvancedOpen((v) => !v)}
                  aria-expanded={advancedOpen}
                  aria-controls="advanced-conditions"
                  className="flex min-h-11 w-full items-center justify-between rounded-xl px-1 py-1 text-left text-[15px] font-semibold text-ink"
                >
                  <span>
                    조건 더 설정하기
                    <span className="ml-2 text-xs font-normal text-sub/80">
                      연령대 · 관심사 · 받는 분 단서 · 제외 조건{advancedCount > 0 && ` (${advancedCount}개 선택됨)`}
                    </span>
                  </span>
                  <span aria-hidden className={`text-sub transition-transform ${advancedOpen ? "rotate-180" : ""}`}>
                    ▾
                  </span>
                </button>
              </div>
              {advancedOpen && (
                <div id="advanced-conditions" className="rounded-2xl bg-cream/70 px-4 pt-4 sm:px-5">
                  <Question title="받는 분의 연령대" hint="기본값: 상관없음">
                    {AGE_OPTIONS.map((age) => (
                      <Pill key={age} label={age} selected={conditions.age === age} onClick={() => set("age", age)} />
                    ))}
                  </Question>
                  <Question
                    title="관심사"
                    hint={`선택 사항 · 최대 ${MAX_INTERESTS}개 (${conditions.interests.length}/${MAX_INTERESTS}) · 선택하지 않으면 전체 관심사에서 찾아요. 여러 개 선택하면 하나 이상 맞는 선물을 찾아요`}
                  >
                    {INTERESTS.map((interest) => (
                      <Pill
                        key={interest}
                        label={interest}
                        emoji={INTEREST_EMOJI[interest]}
                        selected={conditions.interests.includes(interest)}
                        onClick={() => toggleInterest(interest)}
                      />
                    ))}
                  </Question>
                  <ClueQuestion
                    selected={conditions.clues}
                    onToggle={toggleClue}
                    text={clueText}
                    onTextChange={setClueText}
                    onRecognize={recognizeClueText}
                    feedback={clueFeedback}
                  />
                  <Question title="제외 조건" hint="향 여부·사이즈 선택이 제품마다 다른 선물은 남기고 ‘확인 필요’로 알려드려요">
                    <Pill
                      label="향 제품 제외"
                      selected={conditions.excludeScent}
                      onClick={() => set("excludeScent", !conditions.excludeScent)}
                    />
                    <Pill
                      label="사이즈 선택 없는 선물"
                      selected={conditions.excludeSize}
                      onClick={() => set("excludeSize", !conditions.excludeSize)}
                    />
                  </Question>
                </div>
              )}

              <div className="border-t border-line pt-6">
                {Object.keys(errors).length > 0 && (
                  <p className="mb-3 text-center text-sm font-medium text-coral-hover">
                    필수 항목({REQUIRED_FIELDS.filter((f) => errors[f.key]).map((f) => f.label).join(", ")})을 선택해주세요.
                  </p>
                )}
                {formDiffers && (
                  <p className="mb-3 text-center text-[13px] text-sub" data-testid="form-differs">
                    바꾼 조건은 아직 결과에 반영되지 않았어요. ‘선물 추천받기’를 누르면 다시 찾아요.
                  </p>
                )}
                <button
                  type="submit"
                  className="h-13 w-full rounded-full bg-coral text-base font-semibold text-white transition-colors hover:bg-coral-hover"
                >
                  선물 추천받기
                </button>
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex min-h-11 items-center px-3 text-[13px] text-sub/80 underline-offset-4 transition-colors hover:text-ink hover:underline"
                  >
                    모든 조건 초기화
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>

        {/* Results */}
        <section id="results" className={`${CONTAINER} scroll-mt-16 pt-12`}>
          {results && submitted ? (
            <div className="rounded-3xl bg-blush/40 p-4 sm:p-8">
              <SectionTitle title={`🎁 ${resultTitle}`} />

              {/* Toolbar: 조건 요약 · 바로 적용 필터 · 조건 수정 / 초기화 */}
              <div className="mb-6 space-y-3 rounded-2xl border border-line bg-white p-4" data-testid="result-toolbar">
                <p className="flex flex-wrap gap-1.5 text-xs" data-testid="applied-conditions">
                  <span className="mr-1 text-sub/80">적용한 조건</span>
                  {submittedSummary.map((label) => (
                    <span key={label} className="rounded-full bg-cream px-2 py-0.5 font-medium text-ink">
                      {label}
                    </span>
                  ))}
                  {submitted.clues.map((id) => (
                    <button
                      key={id}
                      type="button"
                      data-testid="applied-clue"
                      onClick={() => refine({ clues: submitted.clues.filter((c) => c !== id) })}
                      aria-label={`단서 ‘${clueLabel(id)}’ 해제하고 다시 찾기`}
                      className="rounded-full bg-blush px-2 py-0.5 font-medium text-ink hover:bg-coral/20"
                    >
                      단서 · {clueLabel(id)} <span aria-hidden>✕</span>
                    </button>
                  ))}
                </p>
                {submitted.clues.length > 0 && (
                  <p className="text-xs leading-5 text-sub" data-testid="clue-note">
                    단서는 예산·관심사·제외 조건에 맞는 후보 안에서 순서만 바꿔요.
                    {unmatchedClues.length > 0 &&
                      ` ${unmatchedClues.map((id) => `‘${clueLabel(id)}’`).join(", ")}와 연결된 선물은 이 조건에 없어서, 기존 조건에 맞는 선물을 그대로 보여드려요.`}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  <span className="text-xs text-sub/80" id="quick-toggles-label">
                    결과에서 바로 켜고 끄기
                  </span>
                  {filterToggles.map((toggle) => (
                    <Pill
                      key={toggle.key}
                      size="sm"
                      label={toggle.label}
                      selected={submitted[toggle.key]}
                      onClick={() => refine({ [toggle.key]: !submitted[toggle.key] })}
                    />
                  ))}
                  <span className="ml-auto flex gap-2">
                    <button
                      type="button"
                      onClick={editConditions}
                      className="h-8 rounded-full border border-coral/40 px-3 text-[13px] font-semibold text-coral-hover hover:bg-blush"
                    >
                      조건 수정
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="h-8 rounded-full px-3 text-[13px] text-sub hover:bg-line/50 hover:text-ink"
                    >
                      초기화
                    </button>
                  </span>
                </div>
              </div>

              {categoryCounts && (
                <div className="mb-6" data-testid="category-filter">
                  <div role="group" aria-label="결과 카테고리로 좁혀보기" className="flex flex-wrap gap-2">
                    {CATEGORY_OPTIONS.map((category) => {
                      const isAll = category === ANY_CATEGORY;
                      const count = isAll ? allCategoryTotal : categoryCounts[category];
                      const selected = resultCategory === category;
                      const disabled = !isAll && count === 0 && !selected;
                      return (
                        <button
                          key={category}
                          type="button"
                          aria-pressed={selected}
                          disabled={disabled}
                          data-category={category}
                          onClick={() => selectResultCategory(category)}
                          className={`inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[13px] font-medium transition-colors ${
                            selected
                              ? "border-coral bg-coral text-white"
                              : disabled
                                ? "cursor-not-allowed border-line bg-white/60 text-sub/50"
                                : "border-line bg-white text-ink hover:border-coral/40 hover:bg-blush"
                          }`}
                        >
                          {!isAll && <span aria-hidden>{CATEGORY_EMOJI[category]}</span>}
                          {isAll ? "전체" : category}
                          <span className={selected ? "text-white/85" : "text-sub/80"}>{count}개</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-sub/80">
                    카테고리별 기본 추천 후보 수예요(카드 표시 제한 전, 대안 제외). 고르면 관심사·예산 등 다른 조건은 그대로 두고 다시 찾아요.
                    {submittedCategory && (
                      <>
                        {" "}
                        <button
                          type="button"
                          onClick={() => selectResultCategory(ANY_CATEGORY)}
                          className="font-semibold text-coral-hover underline-offset-2 hover:underline"
                        >
                          전체 카테고리로 보기
                        </button>
                      </>
                    )}
                  </p>
                </div>
              )}

              {selectionTips.length > 0 && (
                <div data-testid="selection-tips" className="mb-6 rounded-2xl border border-line bg-white px-5 py-3 text-[13px] leading-6 text-sub">
                  <p className="font-semibold text-ink">선택할 때 참고하세요</p>
                  <p>{selectionTips.join(" ")}</p>
                </div>
              )}

              {shortage && (
                <div role="status" data-testid="shortage" className="mb-6 rounded-2xl border border-line bg-white px-5 py-4 text-sm leading-6 text-sub">
                  <p className="font-semibold text-ink">{shortage.headline}</p>
                  {shortage.reasons.length > 0 && (
                    <ul className="mt-1 list-outside list-disc pl-5">
                      {shortage.reasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  )}
                  {submitted.interests.length > 0 && (
                    <p className="mt-1 text-xs text-sub/80">관심사 태그가 일치하지 않는 선물로 기본 추천을 채우지 않아요.</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {budgetStep && (
                      <Pill
                        size="sm"
                        label={`${budgetStep.action} (새 후보 ${budgetStep.newCandidates}개)`}
                        selected={false}
                        onClick={() => refine(budgetStep.patch)}
                      />
                    )}
                    {submitted.interests.length > 0 && removedByInterest > 0 && (
                      <Pill size="sm" label="관심사 조건 없이 보기" selected={false} onClick={() => refine({ interests: [] })} />
                    )}
                    {submittedCategory && (
                      <Pill size="sm" label="전체 카테고리로 보기" selected={false} onClick={() => selectResultCategory(ANY_CATEGORY)} />
                    )}
                    {submittedAge && (
                      <Pill size="sm" label="연령대 상관없음으로 보기" selected={false} onClick={() => refine({ age: ANY_AGE })} />
                    )}
                    {(submitted.excludeScent || submitted.excludeSize) && (
                      <Pill size="sm" label="제외 조건 해제" selected={false} onClick={() => refine({ excludeScent: false, excludeSize: false })} />
                    )}
                    <Pill size="sm" label="조건 수정" selected={false} onClick={editConditions} />
                  </div>
                </div>
              )}

              {best && (
                <div className="mb-4 text-[13px] leading-6 text-sub" data-testid="primary-summary">
                  <p>
                    <span className="font-semibold text-ink">기본 추천</span>{" "}
                    {results.primaryTotal > results.primary.length
                      ? `후보 ${results.primaryTotal}개 중 ${results.primary.length}개를 보여드려요.`
                      : `후보 ${results.primaryTotal}개`}
                  </p>
                  {primaryRule.length > 0 && (
                    <p className="text-xs text-sub/80">
                      지킨 조건: {primaryRule.join(" · ")}. 관계·선물 목적은 추천 순서에 반영했어요.
                    </p>
                  )}
                </div>
              )}
              {best && (
                <IdeaCard
                  item={best}
                  badge="추천 1"
                  featured
                  open={openDetailId === best.gift.id}
                  onToggle={() => toggleDetail(best.gift.id)}
                  {...cardActions}
                />
              )}
              {rest.length > 0 && (
                <div id="other-results" className="scroll-mt-20 pt-8">
                  <div className="grid items-start gap-4 md:grid-cols-3">
                    {visibleRest.map((item, index) => (
                      <IdeaCard
                        key={item.gift.id}
                        item={item}
                        badge={`추천 ${index + 2}`}
                        open={openDetailId === item.gift.id}
                        onToggle={() => toggleDetail(item.gift.id)}
                        {...cardActions}
                      />
                    ))}
                  </div>
                  {rest.length > INITIAL_OTHERS && (
                    <div className="mt-4 text-center">
                      <button
                        type="button"
                        onClick={() => setShowAllOthers((v) => !v)}
                        className="h-10 rounded-full px-5 text-sm font-semibold text-coral-hover transition-colors hover:bg-white"
                      >
                        {showAllOthers ? "접기" : `${rest.length - INITIAL_OTHERS}개 더 보기`}
                      </button>
                    </div>
                  )}
                </div>
              )}
              {ageFallback.length > 0 && (
                <div className={best ? "mt-10 border-t border-line pt-8" : ""} data-testid="other-ages">
                  <h3 className="text-lg font-bold tracking-tight text-ink sm:text-[19px]">다른 연령대 추천</h3>
                  <p className="mt-1 text-[13px] text-sub">
                    추천 데이터에 {submittedAge} 추천 연령으로 등록되지 않은 선물이에요. 카테고리·예산·관심사·제외 조건은 기본 추천과 같은 기준으로 골랐고,
                    관계·목적은 선물마다 다를 수 있어요.
                    {results.otherAgesTotal > ageFallback.length &&
                      ` (후보 ${results.otherAgesTotal}개 중 ${ageFallback.length}개 표시)`}
                  </p>
                  <div className="mt-4 grid items-start gap-4 md:grid-cols-3">
                    {ageFallback.map((item) => (
                      <IdeaCard
                        key={item.gift.id}
                        item={item}
                        badge="다른 연령대"
                        open={openDetailId === item.gift.id}
                        onToggle={() => toggleDetail(item.gift.id)}
                        {...cardActions}
                      />
                    ))}
                  </div>
                </div>
              )}
              {results.scentCheckTotal > 0 && (
                <details data-testid="scent-unknown" className="mt-10 rounded-2xl border border-line bg-white/70 p-5 sm:p-6">
                  <summary className="cursor-pointer text-base font-bold tracking-tight text-ink">
                    향 여부 확인이 필요한 선물 {results.scentCheckTotal}개
                    <span className="ml-2 text-xs font-normal text-sub/80">기본 추천 수에 포함하지 않아요</span>
                  </summary>
                  <p className="mt-2 text-[13px] text-sub">
                    ‘향 제품 제외’를 켜서 기본 추천에서 뺀 선물이에요. 제품에 따라 향이 있는 것도 없는 것도 있어서, 무향인지 확인한 뒤 골라 주세요. 다른 조건은 기본 추천과 같아요.
                    {results.scentCheckTotal > results.scentCheck.length &&
                      ` (후보 ${results.scentCheckTotal}개 중 ${results.scentCheck.length}개 표시)`}
                  </p>
                  <div className="mt-4 grid items-start gap-4 md:grid-cols-3">
                    {results.scentCheck.map((item) => (
                      <div key={item.gift.id}>
                        <IdeaCard
                          item={item}
                          badge={`향 확인 필요${item.ageFit === "miss" ? " · 다른 연령대" : ""}`}
                          open={openDetailId === item.gift.id}
                          onToggle={() => toggleDetail(item.gift.id)}
                          {...cardActions}
                        />
                        {item.scentFreeProducts.length > 0 && (
                          <p className="mt-2 text-xs text-sub">
                            향 없음이 확인된 상품:{" "}
                            {item.scentFreeProducts.map((p) => `${p.brand} ${p.model} (근거: ${p.scentSource})`).join(", ")}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              )}
              {alternatives.length > 0 && (
                <div data-testid="alternatives" className="mt-10 rounded-2xl border border-dashed border-coral/40 bg-white/70 p-5 sm:p-6">
                  <h3 className="text-base font-bold tracking-tight text-ink">조건 하나를 바꾸면 볼 수 있는 선물</h3>
                  <p className="mt-1 text-[13px] text-sub">
                    기본 추천 조건 밖의 선물이라 위 추천과 따로 보여드려요. 무엇을 바꿨는지 함께 표시해요.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {alternatives.map((widening) => (
                      <Pill
                        key={widening.id}
                        label={`${widening.label} · 후보 ${widening.total}개`}
                        selected={openWidening === widening.id}
                        onClick={() => setOpenWidening((prev) => (prev === widening.id ? null : widening.id))}
                      />
                    ))}
                  </div>
                  {activeWidening && (
                    <div className="mt-5">
                      <AlternativeBody
                        alternative={activeWidening}
                        openDetailId={openDetailId}
                        onToggleDetail={toggleDetail}
                        onApply={refine}
                        {...cardActions}
                      />
                    </div>
                  )}
                </div>
              )}
              {lowerBudget && (
                <section
                  data-testid="lower-budget"
                  aria-labelledby="lower-budget-title"
                  className="mt-6 rounded-2xl border border-dashed border-coral/40 bg-white/70 p-5 sm:p-6"
                >
                  <h3 id="lower-budget-title" className="text-base font-bold tracking-tight text-ink">
                    {lowerBudget.label} <span className="text-sm font-semibold text-sub">· 후보 {lowerBudget.total}개</span>
                  </h3>
                  <div className="mt-2">
                    <AlternativeBody
                      alternative={lowerBudget}
                      openDetailId={openDetailId}
                      onToggleDetail={toggleDetail}
                      onApply={refine}
                      {...cardActions}
                    />
                  </div>
                </section>
              )}
              <p className="mt-6 text-center text-xs leading-5 text-sub/80">
                ‘실제 제품 사진’ 표시가 있는 사진은 표시된 모델의 실제 사진이고, 그 밖의 사진은 선물 종류를 보여주는 예시 이미지예요. ‘참고 예산’은 선물 종류의 대략적인 가격대이고, 확인된 판매 가격이 아니에요.
                검색 링크는 검색 결과로 연결되며 최저가나 구매 가능 여부를 보장하지 않아요.
                지금 연결된 구매 링크에는 제휴(수수료) 링크가 없어요. 추천 순서는 조건 일치와 선물 데이터로만 정하고, 페이지의 광고는 추천 순서에 반영하지 않아요.
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-3 py-4 text-left">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush text-coral">
                <Icon name="gift" className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">아직 추천 결과가 없어요</p>
                <p className="text-[13px] text-sub/80">조건을 선택하고 선물을 찾아보세요.</p>
              </div>
            </div>
          )}
        </section>

        {/* Featured ideas */}
        <section id="popular" className={`${CONTAINER} scroll-mt-16 pt-20 md:pt-28`}>
          <SectionTitle title="🎁 선물 아이디어 둘러보기">
            <p className="text-[13px] text-sub/80">
              처음 고르기 좋은 기본 선물 종류예요. 판매량 순위는 아니고, 위에서 고른 추천 조건(향 제품 제외 등)은 적용하지 않은 목록이에요.
            </p>
          </SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {FEATURED_GIFTS.map((gift) => (
              <article
                key={gift.id}
                data-gift-id={gift.id}
                className="overflow-hidden rounded-[18px] border border-line bg-white shadow-card"
              >
                <div className="relative">
                  <GiftPhoto gift={gift} sizes="(min-width: 1024px) 270px, 50vw" className="aspect-square" />
                  <SaveButton
                    saved={wishlist.has(gift.id)}
                    name={gift.name}
                    onToggle={() => wishlist.toggle(gift.id)}
                    className="absolute right-2.5 top-2.5 h-8 w-8 shadow-card before:absolute before:-inset-1.5 before:content-['']"
                  />
                </div>
                <div className="p-4">
                  <p className="text-xs text-sub/80">{gift.category} › {gift.subcategory}</p>
                  <h3 className="mt-0.5 truncate text-[15px] font-semibold text-ink sm:text-base">{gift.name}</h3>
                  <p className="mt-1 text-[13px] font-medium text-ink sm:text-sm">
                    <span className="mr-1 text-xs font-normal text-sub/80">참고 예산</span>
                    {formatPrice(gift)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Occasions */}
        <section id="occasions" className={`${CONTAINER} scroll-mt-16 pt-20 md:pt-28`}>
          <SectionTitle title="🎉 상황별 추천" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {OCCASION_CARDS.map((card) => {
              const selected = conditions.occasion === card.occasion;
              return (
                <button
                  key={card.occasion}
                  type="button"
                  onClick={() => applyOccasion(card.occasion)}
                  aria-pressed={selected}
                  className={`flex items-center gap-3 rounded-[18px] border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-coral/40 ${
                    selected ? "border-coral" : "border-line"
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blush text-coral">
                    <span aria-hidden className="text-lg">{OCCASION_EMOJI[card.occasion]}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{card.occasion}</span>
                    <span className="block truncate text-xs text-sub/80">{card.text}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* How to use */}
        <section id="how" className={`${CONTAINER} py-20 md:py-28`}>
          <div className="rounded-3xl bg-[linear-gradient(135deg,#fff0ed_0%,#fff9f5_100%)] px-5 py-10 sm:px-10">
            <SectionTitle center title="GiftFinder 이용 방법" />
            <ol className="relative grid gap-6 sm:grid-cols-3 sm:gap-4">
              <span
                aria-hidden
                className="absolute left-[16.66%] right-[16.66%] top-5 hidden h-px bg-line sm:block"
              />
              {STEPS.map((step, index) => (
                <li key={step.title} className="relative flex flex-col items-center text-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-sm font-bold text-coral">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 text-[13px] text-sub">{step.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => scrollToId("recommend")}
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-coral px-6 text-sm font-semibold text-white transition-colors hover:bg-coral-hover"
              >
                지금 추천받기
                <Icon name="arrow" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* 본문 아래 광고 (AdSense 스크립트는 layout.tsx에서 한 번만 불러옴) */}
        <AdUnit slot="5570423156" className={`${CONTAINER} pb-16 md:pb-20`} />
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-white">
        <div className={`${CONTAINER} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]`}>
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-3 max-w-[300px] text-[13px] leading-6 text-sub">
              누구에게, 어떤 날, 얼마 정도인지만 고르면 어울리는 선물을 추천해드려요. 고민되는 선물을 더 쉽게 찾는 방법, GiftFinder.
            </p>
            <button
              type="button"
              onClick={() => scrollToId("recommend")}
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full bg-coral px-5 text-[13px] font-semibold text-white transition-colors hover:bg-coral-hover"
            >
              선물 추천받기
              <Icon name="arrow" className="h-3.5 w-3.5" />
            </button>
          </div>

          <FooterColumn title="서비스">
            {[...NAV_ITEMS, { label: "이용 방법", href: "#how" }].map((item) => (
              <li key={item.href}>
                <a href={item.href} className={FOOTER_LINK}>
                  {item.label}
                </a>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="상황별 선물">
            {OCCASION_CARDS.map((card) => (
              <li key={card.occasion}>
                <button type="button" onClick={() => applyOccasion(card.occasion)} className={FOOTER_LINK}>
                  {card.occasion} 선물
                </button>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title="구독 · 정보">
            <li>
              <a href="/rss.xml" className={FOOTER_LINK}>
                RSS 피드
              </a>
            </li>
            <li>
              <a href="/sitemap.xml" className={FOOTER_LINK}>
                사이트맵
              </a>
            </li>
          </FooterColumn>
        </div>

        <div className="border-t border-line">
          <div className={`${CONTAINER} py-5 text-xs text-sub/80`}>
            <p>‘실제 제품 사진’ 표시가 없는 사진은 선물 종류를 보여주는 예시 이미지이며, 참고 예산은 확인된 판매 가격이 아니에요.</p>
          </div>
        </div>
      </footer>

      {wishlistOpen && (
        <WishlistPanel
          items={savedItems}
          compareIds={compareIds}
          onToggleCompare={(id) => setCompareSelection((prev) => toggleCompareId(prev.filter((v) => wishlist.ids.includes(v)), id))}
          onRemove={wishlist.remove}
          onCompare={() => {
            setWishlistOpen(false);
            if (wishlist.removedNotice !== null) wishlist.dismissRemovedNotice();
            setCompareOpen(true);
          }}
          onClose={() => {
            setWishlistOpen(false);
            if (wishlist.removedNotice !== null) wishlist.dismissRemovedNotice();
          }}
          removedNotice={wishlist.removedNotice}
        />
      )}
      {compareOpen && compareItems.length >= 2 && (
        <CompareDialog items={compareItems} conditions={applied} onClose={() => setCompareOpen(false)} />
      )}
    </div>
  );
}
