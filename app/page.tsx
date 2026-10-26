"use client";

import Image from "next/image";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import {
  AGES,
  BUDGETS,
  INTERESTS,
  INTEREST_EMOJI,
  OCCASIONS,
  OCCASION_EMOJI,
  POPULAR_GIFTS,
  RELATIONS,
  RELATION_EMOJI,
  formatPrice,
  recommendGifts,
  type Conditions,
  type Gift,
  type Interest,
  type Occasion,
  type Product,
  type Recommendation,
  type Relation,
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
  age: null,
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

type IconName = "check" | "arrow" | "gift";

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

function formatWonExact(value: number) {
  return `${value.toLocaleString("ko-KR")}원`;
}

const ICON_PATHS: Record<IconName, ReactNode> = {
  check: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.5 12.2 2.4 2.4 4.8-5" />
    </>
  ),
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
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
      <span aria-hidden className="relative h-6 w-6 overflow-hidden rounded-lg bg-violet-600">
        <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-peach" />
        <span className="absolute inset-x-0 top-[38%] h-1.5 bg-peach" />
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
          ? "border-violet-600 bg-violet-600 text-white"
          : "border-zinc-200 bg-white text-ink hover:border-violet-300 hover:bg-lavender"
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
    <div className={`relative overflow-hidden bg-lavender ${className}`}>
      <Image src={gift.image} alt={gift.name} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

function ProductName({ product, size = "md" }: { product: Product; size?: "lg" | "md" }) {
  return (
    <div>
      <p className="text-xs font-medium text-zinc-400">{product.brand}</p>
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
      <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-100 bg-white">
        {products.map((product) => (
          <li key={product.model} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm">
            <span className="min-w-0 truncate">
              <span className="text-zinc-400">{product.brand}</span>{" "}
              <span className="font-medium text-ink">{product.model}</span>
            </span>
            <span className="shrink-0 text-[13px] font-semibold text-violet-700">{formatWonExact(product.price)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Question({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="border-t border-zinc-100 py-5 first:border-t-0 first:pt-0">
      <div className="mb-3 flex items-baseline gap-2">
        <span id={labelId} className="text-[15px] font-semibold text-ink">
          {title}
        </span>
        {hint && <span className="text-xs text-zinc-400">{hint}</span>}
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
      <p className="mt-1 text-[13px] text-zinc-400 sm:text-sm">{description}</p>
      <div className="mt-4 flex flex-wrap gap-2.5">{children}</div>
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
      <div className="absolute inset-[18%] rounded-full bg-violet-100/60" />

      {/* Gift box */}
      <div className="absolute bottom-[20%] left-[20%] h-[40%] w-[46%]">
        <div className="absolute -top-[13%] left-1/2 z-30 h-[20%] w-[52%] -translate-x-1/2">
          <span className="absolute left-0 top-[10%] h-[90%] w-1/2 -rotate-12 rounded-[50%] border-[6px] border-peach" />
          <span className="absolute right-0 top-[10%] h-[90%] w-1/2 rotate-12 rounded-[50%] border-[6px] border-peach" />
          <span className="absolute left-1/2 top-[35%] h-[55%] w-[24%] -translate-x-1/2 rounded-full bg-peach" />
        </div>
        <div className="absolute inset-x-0 top-0 z-20 h-[28%] rounded-2xl bg-violet-600" />
        <div className="absolute inset-x-[6%] bottom-0 top-[22%] z-10 rounded-b-[20px] bg-violet-500" />
        <div className="absolute inset-y-0 left-1/2 z-20 w-[14%] -translate-x-1/2 bg-peach" />
      </div>
      <div className="absolute bottom-[16%] left-[22%] h-3 w-[42%] rounded-[50%] bg-violet-900/10 blur-sm" />

      {/* Message card */}
      <div className="absolute right-[6%] top-[16%] w-[36%] rotate-6 rounded-2xl border border-zinc-100 bg-white p-3 shadow-card">
        <p className="text-[10px] font-semibold text-violet-600">To. 소중한 사람</p>
        <div className="mt-2 space-y-1.5">
          <span className="block h-1 w-full rounded-full bg-zinc-100" />
          <span className="block h-1 w-4/5 rounded-full bg-zinc-100" />
        </div>
      </div>

      <span className="absolute left-[8%] top-[20%] flex h-11 w-11 -rotate-12 items-center justify-center rounded-2xl bg-white text-xl shadow-card">
        💝
      </span>
      <span className="absolute left-[4%] bottom-[30%] flex h-9 w-9 rotate-6 items-center justify-center rounded-xl bg-white text-base shadow-card">
        ✨
      </span>

      {/* Match chip */}
      <div className="absolute bottom-[8%] right-[8%] flex items-center gap-1.5 rounded-full border border-zinc-100 bg-white py-1.5 pl-1.5 pr-3 shadow-card">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-white">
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
              ? "bg-violet-50 font-medium text-violet-700"
              : "bg-zinc-100 text-zinc-500"
          }`}
        >
          #{interest}
        </span>
      ))}
    </div>
  );
}

function GiftDetail({ item }: { item: Recommendation }) {
  return (
    <div className="space-y-4 rounded-2xl bg-cream p-4">
      <ProductOptions products={item.products.slice(1)} />
      <div className="text-sm leading-6 text-zinc-600">
        <p className="mb-0.5 font-semibold text-ink">💡 고르는 팁</p>
        <p>{item.gift.detail}</p>
        <p className="mt-1.5 text-xs text-zinc-400">추천 연령: {item.gift.ages.join(", ")}</p>
      </div>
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
    <article className="grid gap-6 rounded-[22px] border border-violet-200 bg-white p-5 shadow-panel sm:p-7 md:grid-cols-[1fr_1.3fr]">
      <div>
        <div className="relative">
          <GiftPhoto gift={gift} sizes="(min-width: 768px) 440px, 100vw" className="aspect-[4/3] rounded-2xl" />
          <span className="absolute left-3 top-3 inline-flex h-6 items-center rounded-full bg-violet-600 px-2.5 text-[10px] font-bold tracking-wider text-white">
            🏆 BEST MATCH
          </span>
        </div>
        <div className="mt-4">
          {main ? <ProductName product={main} size="lg" /> : <h3 className="text-[22px] font-bold text-ink">{gift.name}</h3>}
          <p className="mt-1 text-sm text-zinc-500">
            {gift.name} · {gift.category}
          </p>
          <p className="mt-2 text-lg font-bold text-violet-700">
            {main ? formatWonExact(main.price) : formatPrice(gift)}
            <span className="ml-1.5 text-xs font-normal text-zinc-400">참고가</span>
          </p>
        </div>
      </div>
      <div className="flex flex-col">
        <div className="rounded-2xl bg-lavender p-5">
          <p className="mb-1.5 text-[13px] font-semibold text-violet-700">✨ 추천 이유</p>
          <p className="text-[15px] leading-7 text-ink">{reason}</p>
        </div>
        <div className="mt-4">
          <InterestTags item={item} />
        </div>
        <div className="mt-5">
          <ProductOptions products={item.products.slice(1)} />
        </div>
        {open && (
          <div className="mt-4 rounded-2xl bg-cream p-4 text-sm leading-6 text-zinc-600">
            <p className="mb-0.5 font-semibold text-ink">💡 고르는 팁</p>
            <p>{gift.detail}</p>
            <p className="mt-1.5 text-xs text-zinc-400">추천 연령: {gift.ages.join(", ")}</p>
          </div>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="h-11 flex-1 rounded-full bg-violet-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
          >
            {open ? "접기" : "자세히 보기"}
          </button>
          <button
            type="button"
            onClick={onShowOthers}
            className="h-11 flex-1 rounded-full border border-zinc-200 px-5 text-sm font-semibold text-ink transition-colors hover:border-violet-300 hover:bg-lavender"
          >
            다른 추천 보기
          </button>
        </div>
      </div>
    </article>
  );
}

function RecommendationCard({
  item,
  rank,
  open,
  onToggle,
}: {
  item: Recommendation;
  rank: number;
  open: boolean;
  onToggle: () => void;
}) {
  const { gift, reason } = item;
  const main = item.products[0];
  return (
    <article className="flex flex-col overflow-hidden rounded-[20px] border border-zinc-200/80 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover">
      <div className="relative">
        <GiftPhoto gift={gift} sizes="(min-width: 768px) 360px, 100vw" className="aspect-[16/10]" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-violet-700">
          추천 {rank}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        {main ? <ProductName product={main} /> : <h3 className="text-[17px] font-bold text-ink">{gift.name}</h3>}
        <p className="mt-0.5 text-xs text-zinc-400">
          {gift.name} · {gift.category}
        </p>
        <p className="mt-2 text-[15px] font-bold text-violet-700">
          {main ? formatWonExact(main.price) : formatPrice(gift)}
        </p>
        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-zinc-600">{reason}</p>
        <div className="mt-4">
          <InterestTags item={item} />
        </div>
        {open && (
          <div className="mt-4">
            <GiftDetail item={item} />
          </div>
        )}
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          className="mt-4 h-10 w-full rounded-full border border-zinc-200 text-sm font-semibold text-ink transition-colors hover:border-violet-300 hover:bg-lavender"
        >
          {open ? "접기" : "자세히 보기"}
        </button>
      </div>
    </article>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [conditions, setConditions] = useState<Conditions>(EMPTY_CONDITIONS);
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [submitted, setSubmitted] = useState<Conditions | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openDetailId, setOpenDetailId] = useState<string | null>(null);
  const [showAllOthers, setShowAllOthers] = useState(false);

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
    if (!conditions.age) missing.push("나이");
    if (!conditions.relation) missing.push("관계");
    if (!conditions.budgetId) missing.push("예산");
    if (!conditions.occasion) missing.push("선물 목적");
    if (missing.length > 0) {
      setError(`${missing.join(", ")}을(를) 선택해주세요.`);
      return;
    }
    setResults(recommendGifts(conditions, RESULT_COUNT));
    setSubmitted(conditions);
    setOpenDetailId(null);
    setShowAllOthers(false);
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

  const toggleDetail = (id: string) => setOpenDetailId((prev) => (prev === id ? null : id));

  const submittedBudget = BUDGETS.find((b) => b.id === submitted?.budgetId);
  const submittedSummary = submitted
    ? [submitted.age, submitted.relation, ...submitted.interests, submittedBudget?.label, submitted.occasion].filter(
        Boolean,
      )
    : [];

  const [best, ...others] = results ?? [];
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
                <a href={item.href} className="text-sm font-medium text-zinc-500 transition-colors hover:text-ink">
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
              className="flex h-9 w-9 items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100"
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
                  className="block rounded-xl px-3 py-2.5 text-sm font-medium text-ink hover:bg-lavender"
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
        <section className="bg-[linear-gradient(180deg,#f6f1ff_0%,#fffbf5_100%)]">
          <div className={`${CONTAINER} grid items-center gap-6 pb-20 pt-10 md:grid-cols-[1.2fr_1fr] md:pb-24 md:pt-14`}>
            <div className="text-center md:text-left">
              <h1 className="text-[34px] font-bold leading-[1.3] tracking-tight text-ink sm:text-[40px] lg:text-[48px]">
                선물 고민,
                <br />
                더 쉽게 해결해보세요
              </h1>
              <p className="mt-4 text-[15px] leading-7 text-zinc-500 sm:text-base">
                몇 가지 조건만 선택하면 어울리는 선물을 추천해드려요.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-2.5 sm:flex-row md:justify-start">
                <button
                  type="button"
                  onClick={() => scrollToId("recommend")}
                  className="h-12 rounded-full bg-violet-600 px-7 text-[15px] font-semibold text-white transition-colors hover:bg-violet-700"
                >
                  선물 추천받기
                </button>
                <button
                  type="button"
                  onClick={() => scrollToId("popular")}
                  className="h-12 rounded-full border border-zinc-200 bg-white px-7 text-[15px] font-semibold text-ink transition-colors hover:border-violet-300"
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
          <div className="mx-auto max-w-[1080px] divide-y divide-zinc-100 rounded-[20px] border border-zinc-200/80 bg-white px-5 shadow-panel sm:px-8">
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
              className="rounded-[22px] border border-zinc-200/80 bg-white p-5 shadow-panel sm:p-8"
            >
              <Question title="나이">
                {AGES.map((age) => (
                  <Pill key={age} label={age} selected={conditions.age === age} onClick={() => update("age", age)} />
                ))}
              </Question>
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

              <div className="border-t border-zinc-100 pt-6">
                {error && (
                  <p role="alert" className="mb-3 text-center text-sm font-medium text-rose-500">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="h-13 w-full rounded-full bg-violet-600 text-base font-semibold text-white transition-colors hover:bg-violet-700"
                >
                  {conditions.relation ? `${conditions.relation}${RELATION_PARTICLE[conditions.relation]} 맞는 선물 찾기` : "나에게 맞는 선물 찾기"}
                </button>
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-2 py-1 text-[13px] text-zinc-400 underline-offset-4 transition-colors hover:text-ink hover:underline"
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
          {best && submitted ? (
            <div className="rounded-3xl bg-lavender/60 p-4 sm:p-8">
              <SectionTitle title="🎁 추천 결과">
                <p className="hidden text-[13px] text-zinc-500 sm:block">{submittedSummary.join(" · ")}</p>
              </SectionTitle>
              <BestMatchCard
                item={best}
                open={openDetailId === best.gift.id}
                onToggle={() => toggleDetail(best.gift.id)}
                onShowOthers={showOthers}
              />
              {others.length > 0 && (
                <div id="other-results" className="scroll-mt-20 pt-8">
                  <div className="grid gap-4 md:grid-cols-3">
                    {visibleOthers.map((item, index) => (
                      <RecommendationCard
                        key={item.gift.id}
                        item={item}
                        rank={index + 2}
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
                        className="h-10 rounded-full px-5 text-sm font-semibold text-violet-700 transition-colors hover:bg-white"
                      >
                        {showAllOthers ? "접기" : `${others.length - INITIAL_OTHERS}개 더 보기`}
                      </button>
                    </div>
                  )}
                </div>
              )}
              <p className="mt-6 text-center text-xs text-zinc-400">사진은 선물 종류를 보여주는 예시 이미지이며, 가격은 참고용이에요.</p>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-3 py-4 text-left">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-lavender text-violet-500">
                <Icon name="gift" className="h-[18px] w-[18px]" />
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">아직 추천 결과가 없어요</p>
                <p className="text-[13px] text-zinc-400">조건을 선택하고 선물을 찾아보세요.</p>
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
                className="overflow-hidden rounded-[18px] border border-zinc-200/80 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
              >
                <div className="relative">
                  <GiftPhoto gift={gift} sizes="(min-width: 1024px) 270px, 50vw" className="aspect-square" />
                  <span className="absolute left-2.5 top-2.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-white/90 px-1.5 text-[11px] font-bold text-violet-700">
                    {index + 1}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-xs text-zinc-400">
                    {gift.products[0]?.brand ?? gift.category} · {gift.name}
                  </p>
                  <h3 className="mt-0.5 truncate text-[15px] font-semibold text-ink sm:text-base">
                    {gift.products[0]?.model ?? gift.name}
                  </h3>
                  <p className="mt-1 text-[13px] font-medium text-violet-700 sm:text-sm">{formatPrice(gift)}</p>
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
                  className={`flex items-center gap-3 rounded-[18px] border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-violet-300 ${
                    selected ? "border-violet-500" : "border-zinc-200/80"
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-lavender text-violet-600">
                    <span aria-hidden className="text-lg">{OCCASION_EMOJI[card.occasion]}</span>
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{card.occasion}</span>
                    <span className="block truncate text-xs text-zinc-400">{card.text}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* How to use */}
        <section id="how" className={`${CONTAINER} py-20 md:py-28`}>
          <div className="rounded-3xl bg-[linear-gradient(135deg,#f6f1ff_0%,#fffbf5_100%)] px-5 py-10 sm:px-10">
            <SectionTitle center title="GiftFinder 이용 방법" />
            <ol className="relative grid gap-6 sm:grid-cols-3 sm:gap-4">
              <span
                aria-hidden
                className="absolute left-[16.66%] right-[16.66%] top-5 hidden h-px bg-violet-200 sm:block"
              />
              {STEPS.map((step, index) => (
                <li key={step.title} className="relative flex flex-col items-center text-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-violet-200 bg-white text-sm font-bold text-violet-600">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 text-[13px] text-zinc-500">{step.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => scrollToId("recommend")}
                className="inline-flex h-11 items-center gap-1.5 rounded-full bg-violet-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
              >
                지금 추천받기
                <Icon name="arrow" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200/70 bg-white py-8">
        <div className={`${CONTAINER} flex flex-col gap-5 md:flex-row md:items-center md:justify-between`}>
          <div>
            <Logo />
            <p className="mt-2 text-[13px] text-zinc-500">고민되는 선물을 더 쉽게 찾는 방법</p>
          </div>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-zinc-500">
            {["서비스 소개", "이용약관", "개인정보처리방침", "문의하기"].map((label) => (
              <li key={label}>
                <a href={label === "서비스 소개" ? "#how" : "#"} className="transition-colors hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className={`${CONTAINER} mt-6 text-xs text-zinc-400`}>© 2026 GiftFinder</p>
      </footer>
    </div>
  );
}
