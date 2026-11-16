"use client";

import Image from "next/image";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import {
  AGE_OPTIONS,
  ANY_AGE,
  ANY_CATEGORY,
  BUDGETS,
  CATEGORY_EMOJI,
  CATEGORY_OPTIONS,
  INTERESTS,
  INTEREST_EMOJI,
  OCCASIONS,
  OCCASION_EMOJI,
  POPULAR_GIFTS,
  RELATIONS,
  RELATION_EMOJI,
  formatPrice,
  formatPriceRange,
  getKakaoGiftUrl,
  getPriceCompareUrl,
  getRecommendations,
  isVerifiedProduct,
  type AgeOption,
  type CategoryOption,
  type Conditions,
  type Gift,
  type Interest,
  type Occasion,
  type Product,
  type Recommendation,
  type RecommendationResult,
  type Relation,
  type Widening,
} from "./data/gifts";

const NAV_ITEMS = [
  { label: "선물 추천", href: "#recommend" },
  { label: "인기 선물", href: "#popular" },
  { label: "상황별 추천", href: "#occasions" },
];

// 버튼 문구용 조사 (웃어른에게는 "께")
const RELATION_PARTICLE: Record<Relation, string> = {
  친구: "에게",
  연인: "에게",
  부모님: "께",
  형제자매: "에게",
  직장동료: "에게",
  선생님: "께",
};

const MAX_INTERESTS = 3;
const RESULT_COUNT = 7;
const INITIAL_OTHERS = 3;

const EMPTY_CONDITIONS: Conditions = {
  age: ANY_AGE,
  category: ANY_CATEGORY,
  relation: null,
  interests: [],
  budgetId: null,
  occasion: null,
};

const QUICK_RELATIONS: { label: string; value: Relation; emoji: string }[] = [
  { label: "연인", value: "연인", emoji: "💖" },
  { label: "친구", value: "친구", emoji: "🤝" },
  { label: "부모님", value: "부모님", emoji: "🌷" },
  { label: "직장동료", value: "직장동료", emoji: "💼" },
  { label: "가족", value: "형제자매", emoji: "🏡" },
];

type IconName = "check" | "arrow" | "gift" | "external";

const OCCASION_CARDS: { occasion: Occasion; text: string }[] = [
  { occasion: "생일", text: "특별한 하루를 위해" },
  { occasion: "기념일", text: "함께한 시간을 담아" },
  { occasion: "감사", text: "부담 없이 마음 전하기" },
  { occasion: "집들이", text: "새 공간을 채우는 선물" },
  { occasion: "졸업", text: "새 출발을 응원하며" },
  { occasion: "크리스마스", text: "따뜻한 연말을 위해" },
];

const STEPS = [
  { title: "조건 선택", text: "나이, 관계, 취향, 예산을 골라요." },
  { title: "추천 확인", text: "추천 이유와 가격을 비교해요." },
  { title: "선물 선택", text: "마음에 드는 선물을 골라요." },
];

const CONTAINER = "mx-auto w-full max-w-[1160px] px-5 sm:px-8";

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function openPriceCompare(target: Product | Gift) {
  window.open(getPriceCompareUrl(target), "_blank", "noopener,noreferrer");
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
};

function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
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

function GiftPhoto({ gift, className, sizes }: { gift: Gift; className: string; sizes: string }) {
  return (
    <div className={`relative overflow-hidden bg-blush ${className}`}>
      {gift.image ? (
        <>
          <Image src={gift.image} alt={gift.name} fill sizes={sizes} className="object-cover" />
          <span className="absolute bottom-2 left-2 rounded bg-black/55 px-1.5 py-px text-[10px] font-medium text-white">
            예시 이미지
          </span>
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[linear-gradient(135deg,#fff0ed_0%,#fff9f5_100%)]">
          <span aria-hidden className="text-5xl">
            {gift.emoji}
          </span>
          <span className="text-xs font-medium text-sub/80">{gift.subcategory}</span>
        </div>
      )}
    </div>
  );
}

function GiftKind({ gift, withName }: { gift: Gift; withName: boolean }) {
  return (
    <>
      {withName && `${gift.name} · `}
      {gift.category} › {gift.subcategory}
      {gift.custom && (
        <span className="ml-1.5 rounded bg-blush px-1.5 py-px text-[10px] font-medium text-coral-hover">맞춤제작</span>
      )}
    </>
  );
}

function ProductName({ product, size = "md" }: { product: Product; size?: "lg" | "md" }) {
  return (
    <div>
      <p className="text-xs font-medium text-sub/80">
        {product.brand}
        {!isVerifiedProduct(product) && (
          <span className="ml-1.5 rounded bg-line/70 px-1.5 py-px text-[10px] font-medium text-sub">예시 상품</span>
        )}
      </p>
      <h3 className={`font-bold leading-snug tracking-tight text-ink ${size === "lg" ? "text-[22px]" : "text-[17px]"}`}>
        {product.model}
      </h3>
    </div>
  );
}

function ProductOptions({ products }: { products: Product[] }) {
  if (products.length === 0) return null;
  return (
    <div>
      <p className="mb-2 text-[13px] font-semibold text-ink">비슷한 선택지</p>
      <ul className="divide-y divide-line rounded-xl border border-line bg-white">
        {products.map((product) => (
          <li key={product.model} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
            <span className="min-w-0 truncate">
              <span className="text-sub/80">{product.brand}</span>{" "}
              <span className="font-medium text-ink">{product.model}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              <span className="text-[13px] font-semibold text-ink">{formatPriceRange(product.priceRange)}</span>
              <button
                type="button"
                onClick={() => openPriceCompare(product)}
                aria-label={`${product.brand} ${product.model} 가격 비교하기 (새 탭)`}
                className="flex h-7 w-7 items-center justify-center rounded-full text-sub transition-colors hover:bg-blush hover:text-coral"
              >
                <Icon name="external" className="h-3.5 w-3.5" />
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EstimatedPrice({ item, size = "md" }: { item: Recommendation; size?: "lg" | "md" }) {
  const main = item.products[0];
  const verified = main && isVerifiedProduct(main);
  return (
    <p className={`mt-2 font-bold text-ink ${size === "lg" ? "text-lg" : "text-[15px]"}`}>
      <span className="mr-1.5 text-xs font-medium text-sub/80">{verified ? `${main.checkedAt} 확인 가격` : "참고 예산"}</span>
      {main ? formatPriceRange(main.priceRange) : formatPrice(item.gift)}
    </p>
  );
}

function PriceCompareButton({ item, className }: { item: Recommendation; className: string }) {
  const main = item.products[0];
  const target = main ?? item.gift;
  const name = main ? `${main.brand} ${main.model}` : item.gift.name;
  return (
    <button
      type="button"
      onClick={() => openPriceCompare(target)}
      aria-label={`${name} 가격 비교하기 (새 탭)`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-coral text-sm font-semibold text-white transition-colors hover:bg-coral-hover ${className}`}
    >
      가격 비교하기
      <Icon name="external" className="h-3.5 w-3.5" />
    </button>
  );
}

function ProductNote({ product }: { product: Product }) {
  if (!product.recommendReason && !product.source && !product.checkedAt) return null;
  return (
    <div className="rounded-xl border border-line bg-white px-3.5 py-3 text-[13px] leading-6 text-sub">
      {product.recommendReason && (
        <p>
          <span className="font-semibold text-ink">직접 확인한 상품</span> · {product.recommendReason}
        </p>
      )}
      {(product.source || product.checkedAt) && (
        <p className="text-xs text-sub/80">
          참고: {[product.source, product.checkedAt && `${product.checkedAt} 확인`].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
  );
}

function KakaoGiftLink({ product }: { product: Product }) {
  const url = getKakaoGiftUrl(product);
  if (!url) return null;
  return (
    <div>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${product.brand} ${product.model} 카카오 선물하기에서 보기 (새 탭)`}
        className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-coral/40 bg-white text-sm font-semibold text-coral-hover transition-colors hover:bg-blush"
      >
        카카오 선물하기에서 보기
        <Icon name="external" className="h-3.5 w-3.5" />
      </a>
      <p className="mt-1.5 text-center text-xs text-sub/80">현재 가격과 구매 가능 여부는 연결된 페이지에서 확인해 주세요.</p>
    </div>
  );
}

function ProductExtras({ product }: { product?: Product }) {
  if (!product) return null;
  const hasNote = Boolean(product.recommendReason || product.source || product.checkedAt);
  const hasLink = Boolean(getKakaoGiftUrl(product));
  if (!hasNote && !hasLink) return null;
  return (
    <div className="mt-4 space-y-3">
      <ProductNote product={product} />
      <KakaoGiftLink product={product} />
    </div>
  );
}

function Question({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="border-t border-line py-5 first:border-t-0 first:pt-0">
      <div className="mb-3 flex items-baseline gap-2">
        <span id={labelId} className="text-[15px] font-semibold text-ink">
          {title}
        </span>
        {hint && <span className="text-xs text-sub/80">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function QuickGroup({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="py-6 sm:py-7">
      <h2 id={labelId} className="text-lg font-bold tracking-tight text-ink sm:text-[19px]">
        {title}
      </h2>
      <p className="mt-1 text-[13px] text-sub/80 sm:text-sm">{description}</p>
      <div className="mt-4 flex flex-wrap gap-2.5">{children}</div>
    </div>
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
    <div className={`mb-7 flex items-end gap-4 ${center ? "justify-center text-center" : "justify-between"}`}>
      <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">{title}</h2>
      {children}
    </div>
  );
}

function HeroIllustration() {
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[340px] lg:max-w-[380px]">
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

      {/* Match chip */}
      <div className="absolute bottom-[8%] right-[8%] flex items-center gap-1.5 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3 shadow-card">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-coral text-white">
          <Icon name="check" className="h-3.5 w-3.5" />
        </span>
        <span className="text-[11px] font-semibold text-ink">취향 일치 98%</span>
      </div>
    </div>
  );
}

function InterestTags({ item }: { item: Recommendation }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {item.gift.interests.map((interest) => (
        <span
          key={interest}
          className={`rounded-full px-2 py-0.5 text-xs ${
            item.matchedInterests.includes(interest)
              ? "bg-blush font-medium text-coral-hover"
              : "bg-line/60 text-sub"
          }`}
        >
          #{interest}
        </span>
      ))}
    </div>
  );
}

function GiftTips({ gift }: { gift: Gift }) {
  return (
    <div className="text-sm leading-6 text-sub">
      <p className="mb-0.5 font-semibold text-ink">💡 고르는 팁</p>
      <p>{gift.detail}</p>
      <p className="mt-1.5 text-xs text-sub/80">
        추천 연령: {gift.ages ? gift.ages.join(", ") : "모든 연령"}
        {gift.findAt && ` · 비슷한 상품은 ${gift.findAt}에서도 찾아볼 수 있어요`}
      </p>
    </div>
  );
}

function GiftDetail({ item }: { item: Recommendation }) {
  return (
    <div className="space-y-4 rounded-2xl bg-cream p-4">
      <ProductOptions products={item.products.slice(1)} />
      <GiftTips gift={item.gift} />
    </div>
  );
}

function BestMatchCard({
  item,
  open,
  onToggle,
  onShowOthers,
}: {
  item: Recommendation;
  open: boolean;
  onToggle: () => void;
  onShowOthers: () => void;
}) {
  const { gift, reason } = item;
  const main = item.products[0];
  return (
    <article className="grid gap-6 rounded-[22px] border border-coral/30 bg-white p-5 shadow-panel sm:p-7 md:grid-cols-[1fr_1.3fr]">
      <div>
        <div className="relative">
          <GiftPhoto gift={gift} sizes="(min-width: 768px) 440px, 100vw" className="aspect-[4/3] rounded-2xl" />
          <span className="absolute left-3 top-3 inline-flex h-6 items-center rounded-full bg-coral px-2.5 text-[10px] font-bold tracking-wider text-white">
            🏆 BEST MATCH
          </span>
        </div>
        <div className="mt-4">
          {main ? <ProductName product={main} size="lg" /> : <h3 className="text-[22px] font-bold text-ink">{gift.name}</h3>}
          <p className="mt-1 text-sm text-sub">
            <GiftKind gift={gift} withName={Boolean(main)} />
          </p>
          <EstimatedPrice item={item} size="lg" />
        </div>
      </div>
      <div className="flex flex-col">
        <div className="rounded-2xl bg-blush p-5">
          <p className="mb-1.5 text-[13px] font-semibold text-coral-hover">✨ 추천 이유</p>
          <p className="text-[15px] leading-7 text-ink">{reason}</p>
        </div>
        <div className="mt-4">
          <InterestTags item={item} />
        </div>
        <ProductExtras product={main} />
        <div className="mt-5">
          <ProductOptions products={item.products.slice(1)} />
        </div>
        {open && (
          <div className="mt-4 rounded-2xl bg-cream p-4">
            <GiftTips gift={gift} />
          </div>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row">
          <PriceCompareButton item={item} className="h-11 flex-1 px-5" />
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="h-11 flex-1 rounded-full border border-line px-5 text-sm font-semibold text-ink transition-colors hover:border-coral/40 hover:bg-blush"
          >
            {open ? "접기" : "자세히 보기"}
          </button>
          <button
            type="button"
            onClick={onShowOthers}
            className="h-11 flex-1 rounded-full border border-line px-5 text-sm font-semibold text-ink transition-colors hover:border-coral/40 hover:bg-blush"
          >
            추천 더 보기
          </button>
        </div>
      </div>
    </article>
  );
}

function RecommendationCard({
  item,
  badge,
  open,
  onToggle,
}: {
  item: Recommendation;
  badge: string;
  open: boolean;
  onToggle: () => void;
}) {
  const { gift, reason } = item;
  const main = item.products[0];
  return (
    <article className="flex flex-col overflow-hidden rounded-[20px] border border-line bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover">
      <div className="relative">
        <GiftPhoto gift={gift} sizes="(min-width: 768px) 360px, 100vw" className="aspect-[16/10]" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink">
          {badge}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        {main ? <ProductName product={main} /> : <h3 className="text-[17px] font-bold text-ink">{gift.name}</h3>}
        <p className="mt-0.5 text-xs text-sub/80">
          <GiftKind gift={gift} withName={Boolean(main)} />
        </p>
        <EstimatedPrice item={item} />
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-sub">{reason}</p>
        <div className="mt-4">
          <InterestTags item={item} />
        </div>
        <ProductExtras product={main} />
        {open && (
          <div className="mt-4">
            <GiftDetail item={item} />
          </div>
        )}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="h-10 flex-1 rounded-full border border-line text-sm font-semibold text-ink transition-colors hover:border-coral/40 hover:bg-blush"
          >
            {open ? "접기" : "자세히 보기"}
          </button>
          <PriceCompareButton item={item} className="h-10 flex-1" />
        </div>
      </div>
    </article>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [conditions, setConditions] = useState<Conditions>(EMPTY_CONDITIONS);
  const [results, setResults] = useState<RecommendationResult | null>(null);
  const [submitted, setSubmitted] = useState<Conditions | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openDetailId, setOpenDetailId] = useState<string | null>(null);
  const [showAllOthers, setShowAllOthers] = useState(false);
  const [openWidening, setOpenWidening] = useState<Widening["id"] | null>(null);

  const update = <K extends keyof Conditions>(key: K, value: Conditions[K]) => {
    setConditions((prev) => ({ ...prev, [key]: prev[key] === value ? null : value }));
    setError(null);
  };

  const toggleInterest = (interest: Interest) => {
    setConditions((prev) => {
      if (prev.interests.includes(interest)) {
        return { ...prev, interests: prev.interests.filter((i) => i !== interest) };
      }
      if (prev.interests.length >= MAX_INTERESTS) {
        return prev;
      }
      return { ...prev, interests: [...prev.interests, interest] };
    });
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missing: string[] = [];
    if (!conditions.relation) missing.push("관계");
    if (!conditions.budgetId) missing.push("예산");
    if (!conditions.occasion) missing.push("선물 목적");
    if (missing.length > 0) {
      setError(`${missing.join(", ")}을(를) 선택해주세요.`);
      return;
    }
    setResults(getRecommendations(conditions, RESULT_COUNT));
    setSubmitted(conditions);
    setOpenDetailId(null);
    setShowAllOthers(false);
    setOpenWidening(null);
    scrollToId("results");
  };

  const handleReset = () => {
    setConditions(EMPTY_CONDITIONS);
    setResults(null);
    setSubmitted(null);
    setError(null);
    setShowAllOthers(false);
  };

  const applyRelation = (relation: Relation) => {
    setConditions((prev) => ({ ...prev, relation }));
    setError(null);
    scrollToId("recommend");
  };

  const applyOccasion = (occasion: Occasion) => {
    setConditions((prev) => ({ ...prev, occasion }));
    setError(null);
    scrollToId("recommend");
  };

  const pickInterest = (interest: Interest) => {
    setConditions((prev) =>
      prev.interests.includes(interest)
        ? prev
        : { ...prev, interests: [...prev.interests, interest].slice(-MAX_INTERESTS) },
    );
    setError(null);
    scrollToId("recommend");
  };

  const showOthers = () => {
    setShowAllOthers(true);
    scrollToId("other-results");
  };

  const selectAge = (age: AgeOption) => {
    setConditions((prev) => ({ ...prev, age }));
    setError(null);
  };

  const selectCategory = (category: CategoryOption) => {
    setConditions((prev) => ({ ...prev, category }));
    setError(null);
  };

  const toggleDetail = (id: string) => setOpenDetailId((prev) => (prev === id ? null : id));

  const submittedBudget = BUDGETS.find((b) => b.id === submitted?.budgetId);
  const submittedAge = submitted && submitted.age !== ANY_AGE ? submitted.age : null;
  const submittedCategory = submitted && submitted.category !== ANY_CATEGORY ? submitted.category : null;
  const submittedSummary = submitted
    ? [
        submittedAge,
        submitted.relation,
        submittedCategory,
        ...submitted.interests,
        submittedBudget?.label,
        submitted.occasion,
      ].filter(Boolean)
    : [];
  // 예: "20대 연인 생일 패션 선물 추천"
  const resultTitle = submitted
    ? `${[submittedAge, submitted.relation, submitted.occasion, submittedCategory].filter(Boolean).join(" ")} 선물 추천`
    : "";
  const baseSummary = submitted
    ? [submittedCategory, submittedBudget?.label, submitted.relation, submitted.occasion].filter(Boolean).join(" · ")
    : "";

  const [best, ...others] = results?.matched ?? [];
  const ageFallback = results?.others ?? [];
  const widenings = results?.widenings ?? [];
  const noBaseResult = !best && ageFallback.length === 0;
  const activeWidening = widenings.find((w) => w.id === openWidening);
  const visibleOthers = showAllOthers ? others : others.slice(0, INITIAL_OTHERS);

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
          <div className="flex items-center md:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "메뉴 닫기" : "메뉴 열기"}
              aria-expanded={menuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-full text-sub hover:bg-line/60"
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
          <div className={`${CONTAINER} grid items-center gap-6 pb-20 pt-10 md:grid-cols-[1.2fr_1fr] md:pb-24 md:pt-14`}>
            <div className="text-center md:text-left">
              <h1 className="text-[34px] font-bold leading-[1.3] tracking-tight text-ink sm:text-[40px] lg:text-[48px]">
                선물 고민,
                <br />
                더 쉽게 해결해보세요
              </h1>
              <p className="mt-4 text-[15px] leading-7 text-sub sm:text-base">
                몇 가지 조건만 선택하면 어울리는 선물을 추천해드려요.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row md:justify-start">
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
                  인기 선물 보기
                </button>
              </div>
            </div>
            <HeroIllustration />
          </div>
        </section>

        {/* Quick start */}
        <section className={`${CONTAINER} relative z-10 -mt-12`}>
          <div className="mx-auto max-w-[1080px] divide-y divide-line rounded-[20px] border border-line bg-white px-5 shadow-panel sm:px-8">
            <QuickGroup title="누구를 위한 선물인가요?" description="가장 가까운 관계를 선택해주세요.">
              {QUICK_RELATIONS.map((item) => (
                <Pill
                  key={item.label}
                  label={item.label}
                  emoji={item.emoji}
                  selected={conditions.relation === item.value}
                  onClick={() => applyRelation(item.value)}
                />
              ))}
            </QuickGroup>
            <QuickGroup title="어떤 것에 관심이 있나요?" description={`최대 ${MAX_INTERESTS}개까지 선택할 수 있어요.`}>
              {INTERESTS.map((interest) => (
                <Pill
                  key={interest}
                  label={interest}
                  emoji={INTEREST_EMOJI[interest]}
                  selected={conditions.interests.includes(interest)}
                  onClick={() => pickInterest(interest)}
                />
              ))}
            </QuickGroup>
          </div>
        </section>

        {/* Recommendation Form */}
        <section id="recommend" className={`${CONTAINER} pt-20 md:pt-24`}>
          <div className="mx-auto max-w-[760px]">
            <SectionTitle center title="선물 받을 분을 알려주세요" />
            <form
              onSubmit={handleSubmit}
              className="rounded-[22px] border border-line bg-white p-5 shadow-panel sm:p-8"
            >
              <Question title="관계">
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
              <Question title="받는 분의 연령대" hint="기본값: 상관없음">
                {AGE_OPTIONS.map((age) => (
                  <Pill key={age} label={age} selected={conditions.age === age} onClick={() => selectAge(age)} />
                ))}
              </Question>
              <Question title="선물 카테고리" hint="고르면 이 카테고리 안에서만 찾아요">
                {CATEGORY_OPTIONS.map((category) => (
                  <Pill
                    key={category}
                    label={category}
                    emoji={category === ANY_CATEGORY ? undefined : CATEGORY_EMOJI[category]}
                    selected={conditions.category === category}
                    onClick={() => selectCategory(category)}
                  />
                ))}
              </Question>
              <Question title="관심사" hint={`최대 ${MAX_INTERESTS}개 (${conditions.interests.length}/${MAX_INTERESTS})`}>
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
              <Question title="예산">
                {BUDGETS.map((budget) => (
                  <Pill
                    key={budget.id}
                    label={budget.label}
                    selected={conditions.budgetId === budget.id}
                    onClick={() => update("budgetId", budget.id)}
                  />
                ))}
              </Question>
              <Question title="선물 목적">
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

              <div className="border-t border-line pt-6">
                {error && (
                  <p role="alert" className="mb-3 text-center text-sm font-medium text-coral-hover">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="h-13 w-full rounded-full bg-coral text-base font-semibold text-white transition-colors hover:bg-coral-hover"
                >
                  {conditions.relation ? `${conditions.relation}${RELATION_PARTICLE[conditions.relation]} 맞는 선물 찾기` : "나에게 맞는 선물 찾기"}
                </button>
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-2 py-1 text-[13px] text-sub/80 underline-offset-4 transition-colors hover:text-ink hover:underline"
                  >
                    초기화
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>

        {/* Results */}
        <section id="results" className={`${CONTAINER} pt-12`}>
          {results && submitted ? (
            <div className="rounded-3xl bg-blush/40 p-4 sm:p-8">
              <SectionTitle title={`🎁 ${resultTitle}`}>
                <p className="hidden text-[13px] text-sub sm:block">{submittedSummary.join(" · ")}</p>
              </SectionTitle>
              {noBaseResult && (
                <div role="status" className="mb-6 rounded-2xl border border-line bg-white px-5 py-4 text-sm leading-6 text-sub">
                  <p className="font-semibold text-ink">선택한 조건({baseSummary})에 맞는 상품이 아직 없어요.</p>
                  <p>아래에서 조건을 넓혀 찾아볼 수 있어요.</p>
                </div>
              )}
              {!best && !noBaseResult && submittedAge && (
                <div role="status" className="mb-6 rounded-2xl border border-line bg-white px-5 py-4 text-sm leading-6 text-sub">
                  <p className="font-semibold text-ink">{submittedAge}에게 딱 맞는 추천 상품이 아직 없어요.</p>
                  <p>대신 연령대와 관계없이 나머지 조건에 어울리는 선물을 아래 ‘다른 추천’으로 보여드릴게요.</p>
                </div>
              )}
              {best && (
                <BestMatchCard
                  item={best}
                  open={openDetailId === best.gift.id}
                  onToggle={() => toggleDetail(best.gift.id)}
                  onShowOthers={showOthers}
                />
              )}
              {others.length > 0 && (
                <div id="other-results" className="scroll-mt-20 pt-8">
                  <div className="grid gap-4 md:grid-cols-3">
                    {visibleOthers.map((item, index) => (
                      <RecommendationCard
                        key={item.gift.id}
                        item={item}
                        badge={`추천 ${index + 2}`}
                        open={openDetailId === item.gift.id}
                        onToggle={() => toggleDetail(item.gift.id)}
                      />
                    ))}
                  </div>
                  {others.length > INITIAL_OTHERS && (
                    <div className="mt-4 text-center">
                      <button
                        type="button"
                        onClick={() => setShowAllOthers((v) => !v)}
                        className="h-10 rounded-full px-5 text-sm font-semibold text-coral-hover transition-colors hover:bg-white"
                      >
                        {showAllOthers ? "접기" : `${others.length - INITIAL_OTHERS}개 더 보기`}
                      </button>
                    </div>
                  )}
                </div>
              )}
              {ageFallback.length > 0 && (
                <div className={best ? "mt-10 border-t border-line pt-8" : ""}>
                  <h3 className="text-lg font-bold tracking-tight text-ink sm:text-[19px]">다른 추천</h3>
                  <p className="mt-1 text-[13px] text-sub">
                    {submittedAge} 추천은 아니지만{baseSummary && ` ${baseSummary}`} 조건에 어울리는 선물이에요.
                  </p>
                  <div className="mt-4 grid gap-4 md:grid-cols-3">
                    {ageFallback.map((item) => (
                      <RecommendationCard
                        key={item.gift.id}
                        item={item}
                        badge="다른 추천"
                        open={openDetailId === item.gift.id}
                        onToggle={() => toggleDetail(item.gift.id)}
                      />
                    ))}
                  </div>
                </div>
              )}
              {widenings.length > 0 && (
                <div className="mt-10 rounded-2xl border border-dashed border-coral/40 bg-white/70 p-5 sm:p-6">
                  <h3 className="text-base font-bold tracking-tight text-ink">
                    {noBaseResult ? "조건을 넓혀서 찾아볼까요?" : "후보가 적어요. 조건을 넓혀 볼까요?"}
                  </h3>
                  <p className="mt-1 text-[13px] text-sub">
                    아래 결과는 선택한 조건을 일부 넓힌 것이라 기본 추천과 따로 보여드려요.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {widenings.map((widening) => (
                      <Pill
                        key={widening.id}
                        label={`${widening.label} (${widening.items.length})`}
                        selected={openWidening === widening.id}
                        onClick={() => setOpenWidening((prev) => (prev === widening.id ? null : widening.id))}
                      />
                    ))}
                  </div>
                  {activeWidening && (
                    <div className="mt-5">
                      <p className="mb-3 text-[13px] text-sub">{activeWidening.description}</p>
                      <div className="grid gap-4 md:grid-cols-3">
                        {activeWidening.items.map((item) => (
                          <RecommendationCard
                            key={item.gift.id}
                            item={item}
                            badge="조건 넓힘"
                            open={openDetailId === item.gift.id}
                            onToggle={() => toggleDetail(item.gift.id)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
              <p className="mt-6 text-center text-xs text-sub/80">사진은 선물 종류를 보여주는 예시 이미지예요. ‘예시 상품’과 ‘참고 예산’은 확인된 판매 정보가 아니며, 실제 가격은 가격 비교 사이트(다나와)에서 확인할 수 있어요. 카카오 선물하기 링크가 있는 상품은 연결된 페이지에서 현재 가격을 확인해 주세요.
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

        {/* Popular */}
        <section id="popular" className={`${CONTAINER} pt-20 md:pt-28`}>
          <SectionTitle title="🔥 인기 선물" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {POPULAR_GIFTS.map((gift, index) => (
              <article
                key={gift.id}
                className="overflow-hidden rounded-[18px] border border-line bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="relative">
                  <GiftPhoto gift={gift} sizes="(min-width: 1024px) 270px, 50vw" className="aspect-square" />
                  <span className="absolute left-2.5 top-2.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-white/90 px-1.5 text-[11px] font-bold text-ink">
                    {index + 1}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-xs text-sub/80">
                    {gift.products[0]?.brand ?? gift.category} · {gift.name}
                  </p>
                  <h3 className="mt-0.5 truncate text-[15px] font-semibold text-ink sm:text-base">
                    {gift.products[0]?.model ?? gift.name}
                  </h3>
                  <p className="mt-1 text-[13px] font-medium text-ink sm:text-sm">{formatPrice(gift)}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Occasions */}
        <section id="occasions" className={`${CONTAINER} pt-20 md:pt-28`}>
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
      </main>

      {/* Footer */}
      <footer className="border-t border-line bg-white">
        <div className={`${CONTAINER} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]`}>
          <div className="sm:col-span-2 lg:col-span-1">
            <Logo />
            <p className="mt-3 max-w-[300px] text-[13px] leading-6 text-sub">
              나이, 관계, 관심사, 예산, 목적만 고르면 어울리는 선물을 추천해드려요. 고민되는 선물을 더 쉽게 찾는 방법, GiftFinder.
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
          <div className={`${CONTAINER} flex flex-col gap-1.5 py-5 text-xs text-sub/80 sm:flex-row sm:items-center sm:justify-between`}>
            <p>© 2026 GiftFinder. All rights reserved.</p>
            <p>사진은 선물 종류를 보여주는 예시 이미지이며, 가격은 참고용이에요.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
