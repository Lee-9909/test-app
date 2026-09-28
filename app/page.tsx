"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import {
  AGES,
  BUDGETS,
  INTERESTS,
  OCCASIONS,
  POPULAR_GIFTS,
  RELATIONS,
  SITUATIONS,
  formatPrice,
  recommendGifts,
  type Conditions,
  type Interest,
  type Recommendation,
  type Situation,
} from "./data/gifts";

const NAV_ITEMS = [
  { label: "추천받기", href: "#recommend" },
  { label: "인기 선물", href: "#popular" },
  { label: "서비스 소개", href: "#about" },
];

const MAX_INTERESTS = 3;
const RESULT_COUNT = 3;

const EMPTY_CONDITIONS: Conditions = {
  age: null,
  relation: null,
  interests: [],
  budgetId: null,
  occasion: null,
};

const STEPS = [
  { title: "조건 입력", text: "받는 분의 나이, 관계, 관심사, 예산을 골라요." },
  { title: "맞춤 분석", text: "조건별 적합도를 계산해 어울리는 선물을 찾아요." },
  { title: "선물 선택", text: "추천 이유와 가격을 비교하고 마음에 드는 선물을 골라요." },
];

const CONTAINER = "mx-auto w-full max-w-[1150px] px-5 sm:px-8";

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Logo() {
  return (
    <a href="#" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-zinc-900">
      <span aria-hidden className="relative h-7 w-7 overflow-hidden rounded-lg bg-violet-600">
        <span className="absolute inset-y-0 left-1/2 w-1.5 -translate-x-1/2 bg-violet-200" />
        <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-violet-200" />
      </span>
      GiftFinder
    </a>
  );
}

type ChipProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
  size?: "md" | "sm";
};

function Chip({ label, selected, onClick, size = "md" }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`inline-flex items-center justify-center rounded-xl border font-medium transition-colors ${
        size === "md" ? "h-10 px-4 text-[15px]" : "h-9 px-3.5 text-sm"
      } ${
        selected
          ? "border-violet-600 bg-violet-600 text-white"
          : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
      }`}
    >
      {label}
    </button>
  );
}

function FormRow({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  const labelId = useId();
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="grid gap-3 border-t border-zinc-100 py-6 first:border-t-0 first:pt-0 md:grid-cols-[140px_1fr] md:gap-6"
    >
      <div className="flex items-baseline gap-2 md:flex-col md:gap-0.5 md:pt-2">
        <span id={labelId} className="text-[15px] font-semibold text-zinc-900">
          {title}
        </span>
        {hint && <span className="text-xs text-zinc-400">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="mb-10">
      <p className="mb-3 text-sm font-semibold text-violet-600">{eyebrow}</p>
      <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-[28px]">{title}</h2>
      {description && <p className="mt-3 text-[15px] text-zinc-500">{description}</p>}
    </div>
  );
}

function GiftBoxIllustration() {
  return (
    <div aria-hidden className="relative mx-auto h-[300px] w-[300px] sm:h-[360px] sm:w-[360px]">
      <div className="absolute inset-0 rounded-full bg-violet-100/70" />
      <div className="absolute inset-10 rounded-full bg-violet-50" />
      <div className="absolute bottom-[18%] left-1/2 h-[46%] w-[58%] -translate-x-1/2">
        {/* Bow */}
        <div className="absolute -top-[34px] left-1/2 z-30 h-10 w-24 -translate-x-1/2">
          <span className="absolute left-0 top-1 h-9 w-12 -rotate-12 rounded-[50%] border-[7px] border-violet-300" />
          <span className="absolute right-0 top-1 h-9 w-12 rotate-12 rounded-[50%] border-[7px] border-violet-300" />
          <span className="absolute left-1/2 top-3 h-6 w-6 -translate-x-1/2 rounded-full bg-violet-300" />
        </div>
        {/* Lid */}
        <div className="absolute inset-x-0 top-0 z-20 h-[28%] rounded-xl bg-violet-600" />
        {/* Body */}
        <div className="absolute inset-x-[6%] bottom-0 top-[22%] z-10 rounded-b-2xl bg-violet-500" />
        {/* Ribbon */}
        <div className="absolute bottom-0 left-1/2 top-0 z-20 w-[14%] -translate-x-1/2 bg-violet-300" />
      </div>
      <div className="absolute bottom-[10%] left-1/2 h-3 w-[52%] -translate-x-1/2 rounded-[50%] bg-violet-900/10 blur-sm" />
    </div>
  );
}

function RecommendationCard({
  item,
  open,
  onToggle,
}: {
  item: Recommendation;
  open: boolean;
  onToggle: () => void;
}) {
  const { gift, reason, matchedInterests } = item;
  return (
    <article className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-card-hover">
      <p className="text-xs font-medium text-zinc-400">{gift.category}</p>
      <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">{gift.name}</h3>
      <p className="mt-1 text-xl font-bold tracking-tight text-violet-700">{formatPrice(gift)}</p>
      <p className="mt-4 flex-1 text-[15px] leading-7 text-zinc-600">{reason}</p>
      <div className="mt-5 flex flex-wrap gap-1.5">
        {gift.interests.map((interest) => (
          <span
            key={interest}
            className={`rounded-md px-2 py-0.5 text-xs ${
              matchedInterests.includes(interest) ? "bg-violet-50 font-medium text-violet-700" : "bg-zinc-100 text-zinc-500"
            }`}
          >
            #{interest}
          </span>
        ))}
      </div>
      {open && (
        <div className="mt-5 rounded-xl bg-zinc-50 p-4 text-sm leading-6 text-zinc-600">
          <p className="mb-1 font-semibold text-zinc-900">고르는 팁</p>
          <p>{gift.detail}</p>
          <p className="mt-2 text-xs text-zinc-400">추천 연령: {gift.ages.join(", ")}</p>
        </div>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="mt-5 h-10 w-full rounded-xl border border-zinc-200 text-sm font-medium text-zinc-700 transition-colors hover:border-violet-300 hover:text-violet-700"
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
    scrollToId("results");
  };

  const handleReset = () => {
    setConditions(EMPTY_CONDITIONS);
    setResults(null);
    setSubmitted(null);
    setError(null);
  };

  const applySituation = (situation: Situation) => {
    setConditions((prev) => ({ ...prev, ...situation.preset }));
    setError(null);
    scrollToId("recommend");
  };

  const pickCategory = (interest: Interest) => {
    setConditions((prev) =>
      prev.interests.includes(interest)
        ? prev
        : { ...prev, interests: [...prev.interests, interest].slice(-MAX_INTERESTS) },
    );
    setError(null);
    scrollToId("recommend");
  };

  const submittedBudget = BUDGETS.find((b) => b.id === submitted?.budgetId);
  const submittedSummary = submitted
    ? [
        submitted.age,
        submitted.relation,
        ...submitted.interests,
        submittedBudget?.label,
        submitted.occasion,
      ].filter(Boolean)
    : [];

  return (
    <div className="flex min-h-full flex-col bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-zinc-200/70 bg-background/85 backdrop-blur">
        <nav className={`${CONTAINER} flex h-[70px] items-center justify-between`}>
          <Logo />
          <ul className="hidden items-center gap-9 md:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-sm font-medium text-zinc-500 transition-colors hover:text-zinc-900">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-1">
            <button
              type="button"
              className="h-9 rounded-lg border border-zinc-300 px-4 text-sm font-medium text-zinc-700 transition-colors hover:border-violet-600 hover:text-violet-700"
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "메뉴 닫기" : "메뉴 열기"}
              aria-expanded={menuOpen}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 md:hidden"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <ul className={`${CONTAINER} border-t border-zinc-200/70 py-2 md:hidden`}>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-2 py-3 text-[15px] font-medium text-zinc-700 hover:bg-zinc-100"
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
        <section className={`${CONTAINER} grid items-center gap-12 py-20 md:grid-cols-[1.1fr_1fr] md:py-28`}>
          <div className="text-center md:text-left">
            <p className="mb-5 inline-flex h-8 items-center rounded-full border border-violet-200 bg-white px-3.5 text-[13px] font-medium text-violet-700">
              조건 기반 맞춤 선물 추천
            </p>
            <h1 className="text-[36px] font-bold leading-[1.25] tracking-tight text-zinc-900 sm:text-5xl sm:leading-[1.2]">
              고민되는 선물,
              <br />
              <span className="text-violet-600">30초 만에</span> 찾아드릴게요.
            </h1>
            <p className="mt-6 text-base leading-7 text-zinc-500 sm:text-lg">
              관계, 관심사, 예산만 알려주세요.
              <br className="sm:hidden" /> 딱 맞는 선물을 추천해드려요.
            </p>
            <button
              type="button"
              onClick={() => scrollToId("recommend")}
              className="mt-10 h-13 rounded-xl bg-violet-600 px-7 text-base font-semibold text-white transition-colors hover:bg-violet-700"
            >
              선물 추천받기
            </button>
          </div>
          <GiftBoxIllustration />
        </section>

        {/* Recommendation Form */}
        <section id="recommend" className={`${CONTAINER} py-16 md:py-20`}>
          <div className="mx-auto max-w-[900px]">
            <div className="mb-8 text-center">
              <h2 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-[32px]">
                선물 받을 분에 대해 알려주세요
              </h2>
              <p className="mt-3 text-[15px] text-zinc-500">선택한 조건을 바탕으로 가장 잘 맞는 선물을 골라드려요.</p>
            </div>
            <form
              onSubmit={handleSubmit}
              className="rounded-[20px] border border-zinc-200 bg-white p-6 shadow-panel sm:p-10"
            >
              <FormRow title="나이">
                {AGES.map((age) => (
                  <Chip key={age} label={age} selected={conditions.age === age} onClick={() => update("age", age)} />
                ))}
              </FormRow>
              <FormRow title="관계">
                {RELATIONS.map((relation) => (
                  <Chip
                    key={relation}
                    label={relation}
                    selected={conditions.relation === relation}
                    onClick={() => update("relation", relation)}
                  />
                ))}
              </FormRow>
              <FormRow title="관심사" hint={`최대 ${MAX_INTERESTS}개 · ${conditions.interests.length}개 선택됨`}>
                {INTERESTS.map((interest) => (
                  <Chip
                    key={interest}
                    label={interest}
                    selected={conditions.interests.includes(interest)}
                    onClick={() => toggleInterest(interest)}
                  />
                ))}
              </FormRow>
              <FormRow title="예산">
                {BUDGETS.map((budget) => (
                  <Chip
                    key={budget.id}
                    label={budget.label}
                    selected={conditions.budgetId === budget.id}
                    onClick={() => update("budgetId", budget.id)}
                  />
                ))}
              </FormRow>
              <FormRow title="선물 목적">
                {OCCASIONS.map((occasion) => (
                  <Chip
                    key={occasion}
                    label={occasion}
                    selected={conditions.occasion === occasion}
                    onClick={() => update("occasion", occasion)}
                  />
                ))}
              </FormRow>

              <div className="mt-4 border-t border-zinc-100 pt-8">
                {error && (
                  <p role="alert" className="mb-4 text-center text-sm font-medium text-red-500">
                    {error}
                  </p>
                )}
                <button
                  type="submit"
                  className="h-14 w-full rounded-xl bg-violet-600 text-base font-semibold text-white transition-colors hover:bg-violet-700"
                >
                  선물 찾기
                </button>
                <div className="mt-4 text-center">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-sm text-zinc-400 underline-offset-4 transition-colors hover:text-zinc-700 hover:underline"
                  >
                    조건 초기화
                  </button>
                </div>
              </div>
            </form>
          </div>
        </section>

        {/* Results */}
        <section id="results" className={`${CONTAINER} pb-24 pt-8 md:pb-32`}>
          {results && submitted ? (
            <>
              <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mb-2 text-sm font-semibold text-violet-600">추천 결과</p>
                  <h2 className="text-2xl font-bold tracking-tight text-zinc-900">이런 선물은 어떠세요?</h2>
                </div>
                <p className="text-sm text-zinc-400">{submittedSummary.join(" · ")} 기준</p>
              </div>
              <div className="grid gap-5 md:grid-cols-3">
                {results.map((item) => (
                  <RecommendationCard
                    key={item.gift.id}
                    item={item}
                    open={openDetailId === item.gift.id}
                    onToggle={() => setOpenDetailId((prev) => (prev === item.gift.id ? null : item.gift.id))}
                  />
                ))}
              </div>
            </>
          ) : (
            <p className="py-6 text-center text-[15px] text-zinc-400">
              조건을 선택하고 <span className="font-medium text-zinc-600">선물 찾기</span>를 누르면 이곳에 추천 선물이 표시돼요.
            </p>
          )}
        </section>

        {/* Popular */}
        <section id="popular" className="border-t border-zinc-200/70 bg-white py-24 md:py-28">
          <div className={CONTAINER}>
            <SectionHeading eyebrow="인기 선물" title="요즘 많이 선택되는 선물" />
            <div className="grid gap-5 md:grid-cols-3">
              {POPULAR_GIFTS.map((gift) => (
                <article
                  key={gift.id}
                  className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-card transition-transform hover:-translate-y-1"
                >
                  <p className="text-xs font-medium text-zinc-400">{gift.category}</p>
                  <h3 className="mt-1.5 text-lg font-semibold text-zinc-900">{gift.name}</h3>
                  <p className="mt-3 text-[15px] font-semibold text-violet-700">{formatPrice(gift)}</p>
                </article>
              ))}
            </div>

            {/* Quick start: interests & situations */}
            <div id="category" className="mt-16 rounded-2xl border border-zinc-200 bg-background p-6 sm:p-8">
              <p className="text-[15px] font-semibold text-zinc-900">빠르게 시작하기</p>
              <p className="mt-1 text-sm text-zinc-500">누르면 추천 조건에 바로 반영돼요.</p>
              <div className="mt-6 grid gap-5 md:grid-cols-[100px_1fr] md:items-center">
                <p className="text-sm font-medium text-zinc-500">관심사</p>
                <div className="flex flex-wrap gap-2">
                  {INTERESTS.map((interest) => (
                    <Chip
                      key={interest}
                      size="sm"
                      label={interest}
                      selected={conditions.interests.includes(interest)}
                      onClick={() => pickCategory(interest)}
                    />
                  ))}
                </div>
                <p className="text-sm font-medium text-zinc-500">상황별</p>
                <div className="flex flex-wrap gap-2">
                  {SITUATIONS.map((situation) => (
                    <Chip
                      key={situation.title}
                      size="sm"
                      label={situation.title}
                      selected={false}
                      onClick={() => applySituation(situation)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-24 md:py-28">
          <div className={CONTAINER}>
            <SectionHeading eyebrow="서비스 소개" title="GiftFinder는 이렇게 추천해요" />
            <ol className="grid gap-5 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <li key={step.title} className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-card">
                  <span className="text-sm font-semibold text-violet-600">0{index + 1}</span>
                  <h3 className="mt-3 text-lg font-semibold text-zinc-900">{step.title}</h3>
                  <p className="mt-1.5 text-sm text-zinc-500">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-200/70 bg-white py-10">
        <div className={`${CONTAINER} flex flex-col items-center justify-between gap-5 md:flex-row`}>
          <Logo />
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-zinc-500">
            {["서비스 소개", "이용약관", "개인정보처리방침", "문의하기"].map((label) => (
              <li key={label}>
                <a href={label === "서비스 소개" ? "#about" : "#"} className="transition-colors hover:text-zinc-900">
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <p className="text-xs text-zinc-400">© 2026 GiftFinder</p>
        </div>
      </footer>
    </div>
  );
}
