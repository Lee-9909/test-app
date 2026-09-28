"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import {
  AGES,
  BUDGETS,
  INTERESTS,
  OCCASIONS,
  POPULAR_GIFTS,
  RELATIONS,
  formatPrice,
  recommendGifts,
  type Conditions,
  type Interest,
  type Occasion,
  type Recommendation,
  type Relation,
} from "./data/gifts";

const NAV_ITEMS = [
  { label: "선물 추천", href: "#recommend" },
  { label: "상황별 추천", href: "#occasions" },
  { label: "인기 선물", href: "#popular" },
  { label: "서비스 소개", href: "#about" },
];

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

const QUICK_RELATIONS: { label: string; value: Relation }[] = [
  { label: "연인", value: "연인" },
  { label: "친구", value: "친구" },
  { label: "부모님", value: "부모님" },
  { label: "직장동료", value: "직장동료" },
  { label: "가족", value: "형제자매" },
];

type IconName =
  | "cake"
  | "heart"
  | "letter"
  | "house"
  | "cap"
  | "tree"
  | "target"
  | "wallet"
  | "check"
  | "arrow";

const OCCASION_CARDS: { occasion: Occasion; icon: IconName; text: string }[] = [
  { occasion: "생일", icon: "cake", text: "취향을 담은 특별한 하루의 선물" },
  { occasion: "기념일", icon: "heart", text: "함께한 시간을 기억하는 선물" },
  { occasion: "감사", icon: "letter", text: "고마운 마음을 부담 없이 전하기" },
  { occasion: "집들이", icon: "house", text: "새로운 공간을 채워줄 실용템" },
  { occasion: "졸업", icon: "cap", text: "새 출발을 응원하는 선물" },
  { occasion: "크리스마스", icon: "tree", text: "연말을 따뜻하게 만드는 선물" },
];

const REASONS: { icon: IconName; title: string; text: string }[] = [
  { icon: "target", title: "조건에 맞춘 추천", text: "나이, 관계, 관심사까지 고려해 추천합니다." },
  { icon: "wallet", title: "예산 걱정 없이", text: "원하는 가격대 안에서 선물을 찾을 수 있습니다." },
  { icon: "check", title: "선택은 더 간단하게", text: "수많은 상품을 직접 비교하지 않아도 됩니다." },
];

const STEPS = [
  { title: "받는 사람 알려주기", text: "나이와 관계를 선택해요." },
  { title: "취향과 예산 선택하기", text: "관심사, 예산, 선물 목적을 골라요." },
  { title: "추천 선물 확인하기", text: "추천 이유와 함께 선물을 비교해요." },
];

const CONTAINER = "mx-auto w-full max-w-[1200px] px-5 sm:px-8";

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const ICON_PATHS: Record<IconName, ReactNode> = {
  cake: (
    <>
      <path d="M4 20h16M5 20v-6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6" />
      <path d="M5 15.5c1.4 1 2.8 1 4.2 0s2.8-1 4.2 0 2.8 1 4.2 0" />
      <path d="M12 12V8.5M12 6.5a1 1 0 0 0 1-1c0-.8-1-2-1-2s-1 1.2-1 2a1 1 0 0 0 1 1Z" />
    </>
  ),
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  letter: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  house: <path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5" />,
  cap: (
    <>
      <path d="m2.5 9 9.5-5 9.5 5-9.5 5-9.5-5Z" />
      <path d="M6.5 11.5v4.5c3 2 8 2 11 0v-4.5M21.5 9v5" />
    </>
  ),
  tree: <path d="m12 3 5 6.5h-3l4.5 6.5h-13L10 9.5H7L12 3ZM12 16v5" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" />
    </>
  ),
  wallet: (
    <>
      <path d="M4 7.5h14a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7.5Z" />
      <path d="M4 7.5V7a2 2 0 0 1 2-2h9.5M16 14h.01" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m8.5 12.2 2.4 2.4 4.8-5" />
    </>
  ),
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
};

function Icon({ name, className = "h-6 w-6" }: { name: IconName; className?: string }) {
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
    <a href="#" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-ink">
      <span aria-hidden className="relative h-7 w-7 overflow-hidden rounded-[9px] bg-violet-600">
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
};

function Pill({ label, selected, onClick }: PillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex h-12 items-center justify-center rounded-full border px-5 text-[15px] font-medium transition-colors ${
        selected
          ? "border-violet-600 bg-violet-600 text-white"
          : "border-zinc-200 bg-white text-ink hover:border-violet-300 hover:bg-lavender"
      }`}
    >
      {label}
    </button>
  );
}

function Question({
  index,
  title,
  hint,
  children,
}: {
  index: number;
  title: string;
  hint?: string;
  children: ReactNode;
}) {
  const labelId = useId();
  return (
    <div role="group" aria-labelledby={labelId} className="border-t border-zinc-100 py-8 first:border-t-0 first:pt-0">
      <div className="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-sm font-semibold text-violet-600">Q{index}</span>
        <span id={labelId} className="text-lg font-semibold text-ink">
          {title}
        </span>
        {hint && <span className="text-sm text-zinc-400">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-2.5">{children}</div>
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  description,
  center = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  center?: boolean;
}) {
  return (
    <div className={`mb-12 ${center ? "text-center" : ""}`}>
      <p className="mb-3 text-sm font-semibold text-violet-600">{eyebrow}</p>
      <h2 className="text-[26px] font-bold leading-snug tracking-tight text-ink sm:text-[34px]">{title}</h2>
      {description && <p className="mt-3 text-base text-zinc-500">{description}</p>}
    </div>
  );
}

function HeroIllustration() {
  return (
    <div aria-hidden className="relative mx-auto aspect-square w-full max-w-[460px]">
      <div className="absolute inset-[6%] rounded-full bg-white/70" />
      <div className="absolute inset-[18%] rounded-full bg-violet-100/60" />

      {/* Gift box */}
      <div className="absolute bottom-[20%] left-[20%] h-[40%] w-[46%]">
        <div className="absolute -top-[13%] left-1/2 z-30 h-[20%] w-[52%] -translate-x-1/2">
          <span className="absolute left-0 top-[10%] h-[90%] w-1/2 -rotate-12 rounded-[50%] border-[7px] border-peach" />
          <span className="absolute right-0 top-[10%] h-[90%] w-1/2 rotate-12 rounded-[50%] border-[7px] border-peach" />
          <span className="absolute left-1/2 top-[35%] h-[55%] w-[24%] -translate-x-1/2 rounded-full bg-peach" />
        </div>
        <div className="absolute inset-x-0 top-0 z-20 h-[28%] rounded-2xl bg-violet-600" />
        <div className="absolute inset-x-[6%] bottom-0 top-[22%] z-10 rounded-b-[22px] bg-violet-500" />
        <div className="absolute inset-y-0 left-1/2 z-20 w-[14%] -translate-x-1/2 bg-peach" />
      </div>
      <div className="absolute bottom-[16%] left-[22%] h-3 w-[42%] rounded-[50%] bg-violet-900/10 blur-sm" />

      {/* Message card */}
      <div className="absolute right-[6%] top-[16%] w-[38%] rotate-6 rounded-[18px] border border-zinc-100 bg-white p-4 shadow-card">
        <p className="text-[11px] font-semibold text-violet-600">To. 소중한 사람에게</p>
        <div className="mt-3 space-y-1.5">
          <span className="block h-1.5 w-full rounded-full bg-zinc-100" />
          <span className="block h-1.5 w-4/5 rounded-full bg-zinc-100" />
          <span className="block h-1.5 w-3/5 rounded-full bg-zinc-100" />
        </div>
      </div>

      {/* Match chip */}
      <div className="absolute bottom-[8%] right-[8%] flex items-center gap-2 rounded-full border border-zinc-100 bg-white py-2 pl-2 pr-4 shadow-card">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-white">
          <Icon name="check" className="h-4 w-4" />
        </span>
        <span className="text-xs font-semibold text-ink">취향 일치 98%</span>
      </div>

      <span className="absolute left-[10%] top-[24%] h-3 w-3 rounded-full bg-peach" />
      <span className="absolute left-[30%] top-[10%] h-2 w-2 rounded-full bg-violet-300" />
    </div>
  );
}

function InterestTags({ item }: { item: Recommendation }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {item.gift.interests.map((interest) => (
        <span
          key={interest}
          className={`rounded-full px-2.5 py-1 text-xs ${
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
    <div className="rounded-[18px] bg-cream p-5 text-sm leading-6 text-zinc-600">
      <p className="mb-1 font-semibold text-ink">고르는 팁</p>
      <p>{item.gift.detail}</p>
      <p className="mt-2 text-xs text-zinc-400">추천 연령: {item.gift.ages.join(", ")}</p>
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
  return (
    <article className="grid gap-8 rounded-3xl border border-violet-200 bg-white p-7 shadow-panel sm:p-10 md:grid-cols-[1fr_1.4fr]">
      <div>
        <span className="inline-flex h-7 items-center rounded-full bg-violet-600 px-3 text-[11px] font-bold tracking-wider text-white">
          BEST MATCH
        </span>
        <h3 className="mt-5 text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-[32px]">{gift.name}</h3>
        <p className="mt-2 text-xl font-semibold text-violet-700">{formatPrice(gift)}</p>
        <p className="mt-1 text-sm text-zinc-400">{gift.category}</p>
      </div>
      <div className="flex flex-col">
        <div className="rounded-[20px] bg-lavender p-6">
          <p className="mb-2 text-sm font-semibold text-violet-700">이 선물을 추천하는 이유</p>
          <p className="text-base leading-7 text-ink">{reason}</p>
        </div>
        <div className="mt-5">
          <InterestTags item={item} />
        </div>
        {open && (
          <div className="mt-5">
            <GiftDetail item={item} />
          </div>
        )}
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="h-12 flex-1 rounded-full bg-violet-600 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-violet-700"
          >
            {open ? "접기" : "자세히 보기"}
          </button>
          <button
            type="button"
            onClick={onShowOthers}
            className="h-12 flex-1 rounded-full border border-zinc-200 px-6 text-[15px] font-semibold text-ink transition-colors hover:border-violet-300 hover:bg-lavender"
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
  return (
    <article className="flex flex-col rounded-[22px] border border-zinc-200/80 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-card-hover">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-violet-600">추천 {rank}</span>
        <span className="text-xs text-zinc-400">{gift.category}</span>
      </div>
      <h3 className="mt-3 text-lg font-semibold text-ink">{gift.name}</h3>
      <p className="mt-1 text-[15px] font-semibold text-violet-700">{formatPrice(gift)}</p>
      <p className="mt-4 flex-1 text-sm leading-6 text-zinc-600">{reason}</p>
      <div className="mt-5">
        <InterestTags item={item} />
      </div>
      {open && (
        <div className="mt-5">
          <GiftDetail item={item} />
        </div>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="mt-5 h-12 w-full rounded-full border border-zinc-200 text-sm font-semibold text-ink transition-colors hover:border-violet-300 hover:bg-lavender"
      >
        {open ? "접기" : "자세히 보기"}
      </button>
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
    <div className="flex min-h-full flex-col bg-background text-ink">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur">
        <nav className={`${CONTAINER} flex h-[72px] items-center justify-between`}>
          <Logo />
          <ul className="hidden items-center gap-9 lg:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-[15px] font-medium text-zinc-500 transition-colors hover:text-ink">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="h-10 rounded-full bg-lavender px-5 text-sm font-semibold text-violet-700 transition-colors hover:bg-violet-100"
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "메뉴 닫기" : "메뉴 열기"}
              aria-expanded={menuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100 lg:hidden"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <ul className={`${CONTAINER} pb-3 lg:hidden`}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-3 text-[15px] font-medium text-ink hover:bg-lavender"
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
          <div className={`${CONTAINER} grid items-center gap-10 pb-28 pt-16 md:grid-cols-2 md:pb-36 md:pt-24`}>
            <div className="text-center md:text-left">
              <p className="text-[15px] font-semibold text-violet-600">마음을 고르는 가장 쉬운 방법</p>
              <h1 className="mt-5 text-[34px] font-bold leading-[1.3] tracking-tight text-ink sm:text-[44px] lg:text-[52px]">
                누구에게 어떤 선물을
                <br />
                해야 할지 더 이상
                <br />
                고민하지 마세요.
              </h1>
              <p className="mx-auto mt-6 max-w-md text-base leading-7 text-zinc-500 sm:text-lg sm:leading-8 md:mx-0">
                받는 사람과 예산을 알려주면 GiftFinder가 어울리는 선물을 찾아드려요.
              </p>
              <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
                <button
                  type="button"
                  onClick={() => scrollToId("recommend")}
                  className="h-14 rounded-full bg-violet-600 px-8 text-base font-semibold text-white transition-colors hover:bg-violet-700"
                >
                  선물 추천받기
                </button>
                <button
                  type="button"
                  onClick={() => scrollToId("popular")}
                  className="h-14 rounded-full border border-zinc-200 bg-white px-8 text-base font-semibold text-ink transition-colors hover:border-violet-300"
                >
                  인기 선물 보기
                </button>
              </div>
            </div>
            <HeroIllustration />
          </div>
        </section>

        {/* Quick start */}
        <section className={`${CONTAINER} relative z-10 -mt-16`}>
          <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-panel sm:p-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-xl font-bold text-ink">누구를 위한 선물인가요?</h2>
                <p className="mt-1 text-sm text-zinc-500">선택하면 추천 폼에 바로 반영돼요.</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {QUICK_RELATIONS.map((item) => (
                  <Pill
                    key={item.label}
                    label={item.label}
                    selected={conditions.relation === item.value}
                    onClick={() => applyRelation(item.value)}
                  />
                ))}
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-zinc-100 pt-5 text-sm">
              <span className="text-zinc-400">관심사로 시작하기</span>
              {INTERESTS.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => pickInterest(interest)}
                  className={`transition-colors hover:text-violet-700 ${
                    conditions.interests.includes(interest) ? "font-semibold text-violet-700" : "text-zinc-500"
                  }`}
                >
                  #{interest}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Recommendation Form */}
        <section id="recommend" className={`${CONTAINER} pt-28 md:pt-36`}>
          <div className="mx-auto max-w-[880px]">
            <SectionHeading
              center
              eyebrow="맞춤 선물 추천"
              title="몇 가지만 알려주세요"
              description="조건에 맞춰 가장 어울리는 선물을 골라드릴게요."
            />
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-panel sm:p-12"
            >
              <Question index={1} title="받는 분의 나이는요?">
                {AGES.map((age) => (
                  <Pill key={age} label={age} selected={conditions.age === age} onClick={() => update("age", age)} />
                ))}
              </Question>
              <Question index={2} title="어떤 관계인가요?">
                {RELATIONS.map((relation) => (
                  <Pill
                    key={relation}
                    label={relation}
                    selected={conditions.relation === relation}
                    onClick={() => update("relation", relation)}
                  />
                ))}
              </Question>
              <Question
                index={3}
                title="관심사를 골라주세요"
                hint={`최대 ${MAX_INTERESTS}개 · ${conditions.interests.length}/${MAX_INTERESTS}`}
              >
                {INTERESTS.map((interest) => (
                  <Pill
                    key={interest}
                    label={interest}
                    selected={conditions.interests.includes(interest)}
                    onClick={() => toggleInterest(interest)}
                  />
                ))}
              </Question>
              <Question index={4} title="예산은 어느 정도인가요?">
                {BUDGETS.map((budget) => (
                  <Pill
                    key={budget.id}
                    label={budget.label}
                    selected={conditions.budgetId === budget.id}
                    onClick={() => update("budgetId", budget.id)}
                  />
                ))}
              </Question>
              <Question index={5} title="어떤 날의 선물인가요?">
                {OCCASIONS.map((occasion) => (
                  <Pill
                    key={occasion}
                    label={occasion}
                    selected={conditions.occasion === occasion}
                    onClick={() => update("occasion", occasion)}
                  />
                ))}
              </Question>

              <div className="border-t border-zinc-100 pt-8">
                {error && (
                  <p role="alert" className="mb-4 text-center text-sm font-medium text-rose-500">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="h-16 w-full rounded-full bg-violet-600 text-lg font-semibold text-white transition-colors hover:bg-violet-700"
                >
                  나에게 맞는 선물 찾기
                </button>
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-2 py-1 text-sm text-zinc-400 underline-offset-4 transition-colors hover:text-ink hover:underline"
                  >
                    초기화
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>

        {/* Results */}
        <section id="results" className={`${CONTAINER} pt-16`}>
          {best && submitted ? (
            <div className="rounded-[28px] bg-lavender/60 p-5 sm:p-10">
              <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mb-2 text-sm font-semibold text-violet-600">추천 결과</p>
                  <h2 className="text-[26px] font-bold tracking-tight text-ink">이 선물이 가장 잘 어울려요</h2>
                </div>
                <p className="text-sm text-zinc-500">{submittedSummary.join(" · ")} 기준</p>
              </div>
              <BestMatchCard
                item={best}
                open={openDetailId === best.gift.id}
                onToggle={() => toggleDetail(best.gift.id)}
                onShowOthers={showOthers}
              />
              {others.length > 0 && (
                <div id="other-results" className="scroll-mt-24 pt-10">
                  <p className="mb-5 text-lg font-semibold text-ink">함께 고려해볼 만한 선물</p>
                  <div className="grid gap-5 md:grid-cols-3">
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
                    <div className="mt-6 text-center">
                      <button
                        type="button"
                        onClick={() => setShowAllOthers((v) => !v)}
                        className="h-12 rounded-full px-6 text-sm font-semibold text-violet-700 transition-colors hover:bg-white"
                      >
                        {showAllOthers ? "추천 접기" : `추천 ${others.length - INITIAL_OTHERS}개 더 보기`}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <p className="text-center text-[15px] text-zinc-400">
              조건을 선택하면 이곳에 맞춤 추천 결과가 나타나요.
            </p>
          )}
        </section>

        {/* Occasions */}
        <section id="occasions" className={`${CONTAINER} pt-32 md:pt-40`}>
          <SectionHeading eyebrow="상황별 추천" title="이런 날에는 어떤 선물이 좋을까요?" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {OCCASION_CARDS.map((card) => {
              const selected = conditions.occasion === card.occasion;
              return (
                <button
                  key={card.occasion}
                  type="button"
                  onClick={() => applyOccasion(card.occasion)}
                  aria-pressed={selected}
                  className={`flex flex-col items-start rounded-[22px] border bg-white p-5 text-left shadow-card transition hover:-translate-y-1 hover:shadow-card-hover ${
                    selected ? "border-violet-500" : "border-zinc-200/80"
                  }`}
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lavender text-violet-600">
                    <Icon name={card.icon} />
                  </span>
                  <span className="mt-5 text-base font-semibold text-ink">{card.occasion}</span>
                  <span className="mt-1 text-sm leading-5 text-zinc-500">{card.text}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Why GiftFinder */}
        <section id="about" className={`${CONTAINER} pt-32 md:pt-40`}>
          <SectionHeading eyebrow="서비스 소개" title="GiftFinder가 좋은 이유" />
          <div className="grid gap-5 md:grid-cols-3">
            {REASONS.map((reason) => (
              <div key={reason.title} className="rounded-3xl border border-zinc-200/80 bg-white p-8 shadow-card">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 text-white">
                  <Icon name={reason.icon} />
                </span>
                <h3 className="mt-6 text-xl font-semibold text-ink">{reason.title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-zinc-500">{reason.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Popular */}
        <section id="popular" className={`${CONTAINER} pt-32 md:pt-40`}>
          <SectionHeading eyebrow="인기 선물" title="요즘 많이 찾는 선물" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {POPULAR_GIFTS.map((gift) => (
              <article
                key={gift.id}
                className="rounded-[22px] border border-zinc-200/80 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-card-hover"
              >
                <p className="text-xs font-medium text-zinc-400">{gift.category}</p>
                <h3 className="mt-2 text-lg font-semibold text-ink">{gift.name}</h3>
                <p className="mt-1 text-[15px] font-semibold text-violet-700">{formatPrice(gift)}</p>
                <p className="mt-5 border-t border-zinc-100 pt-4 text-sm text-zinc-500">
                  {gift.relations.slice(0, 2).join(", ")}에게 추천
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* How to use */}
        <section className={`${CONTAINER} py-32 md:py-40`}>
          <div className="rounded-[28px] bg-[linear-gradient(135deg,#f6f1ff_0%,#fffbf5_100%)] px-6 py-14 sm:px-12">
            <SectionHeading center eyebrow="사용 방법" title="GiftFinder는 이렇게 사용해요" />
            <ol className="relative grid gap-10 md:grid-cols-3 md:gap-6">
              <span
                aria-hidden
                className="absolute left-[16.66%] right-[16.66%] top-7 hidden h-px bg-violet-200 md:block"
              />
              {STEPS.map((step, index) => (
                <li key={step.title} className="relative flex flex-col items-center text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full border border-violet-200 bg-white text-base font-bold text-violet-600">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-zinc-500">{step.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={() => scrollToId("recommend")}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-violet-600 px-7 text-[15px] font-semibold text-white transition-colors hover:bg-violet-700"
              >
                지금 추천받기
                <Icon name="arrow" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200/70 bg-white py-12">
        <div className={`${CONTAINER} flex flex-col gap-8 md:flex-row md:items-center md:justify-between`}>
          <div>
            <Logo />
            <p className="mt-3 text-sm text-zinc-500">고민되는 선물을 더 쉽게 찾는 방법</p>
          </div>
          <ul className="flex flex-wrap gap-x-7 gap-y-3 text-sm text-zinc-500">
            {["서비스 소개", "이용약관", "개인정보처리방침", "문의하기"].map((label) => (
              <li key={label}>
                <a href={label === "서비스 소개" ? "#about" : "#"} className="transition-colors hover:text-ink">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className={`${CONTAINER} mt-10 text-xs text-zinc-400`}>© 2026 GiftFinder. All rights reserved.</p>
      </footer>
    </div>
  );
}
