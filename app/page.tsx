"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import {
  AGES,
  BUDGETS,
  INTERESTS,
  INTEREST_EMOJI,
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
  { label: "카테고리", href: "#category" },
  { label: "서비스 소개", href: "#about" },
];

const MAX_INTERESTS = 3;

const EMPTY_CONDITIONS: Conditions = {
  age: null,
  relation: null,
  interests: [],
  budgetId: null,
  occasion: null,
};

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

type ChipProps = {
  label: string;
  selected: boolean;
  onClick: () => void;
  emoji?: string;
};

function Chip({ label, selected, onClick, emoji }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
        selected
          ? "border-violet-500 bg-violet-500 text-white shadow-sm"
          : "border-gray-200 bg-white text-gray-700 hover:border-violet-300 hover:bg-violet-50"
      }`}
    >
      {emoji && <span className="mr-1">{emoji}</span>}
      {label}
    </button>
  );
}

function FormField({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 flex items-baseline gap-2">
        <span className="text-base font-semibold text-gray-900">{title}</span>
        {hint && <span className="text-xs text-gray-400">{hint}</span>}
      </legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

function SectionHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description?: string }) {
  return (
    <div className="mb-10 text-center">
      <p className="mb-2 text-sm font-semibold tracking-wide text-pink-500">{eyebrow}</p>
      <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">{title}</h2>
      {description && <p className="mt-3 text-gray-500">{description}</p>}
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
    <article className="flex flex-col rounded-3xl border border-violet-100 bg-white p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-soft-lg">
      <div className="mb-4 flex items-start justify-between">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-100 to-pink-100 text-3xl">
          {gift.emoji}
        </div>
        <span className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-600">
          {gift.category}
        </span>
      </div>
      <h3 className="text-lg font-bold text-gray-900">{gift.name}</h3>
      <p className="mt-1 text-sm font-semibold text-pink-500">{formatPrice(gift)}</p>
      <p className="mt-3 flex-1 text-sm leading-6 text-gray-600">{reason}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {gift.interests.map((interest) => (
          <span
            key={interest}
            className={`rounded-full px-2.5 py-1 text-xs ${
              matchedInterests.includes(interest)
                ? "bg-pink-100 font-semibold text-pink-600"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            #{interest}
          </span>
        ))}
      </div>
      {open && (
        <div className="mt-4 rounded-2xl bg-violet-50 p-4 text-sm leading-6 text-violet-900">
          <p className="mb-1 font-semibold">💡 고르는 팁</p>
          <p>{gift.detail}</p>
          <p className="mt-2 text-xs text-violet-500">추천 대상: {gift.ages.join(", ")}</p>
        </div>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="mt-5 w-full rounded-full border border-violet-200 py-2.5 text-sm font-semibold text-violet-600 transition-colors hover:bg-violet-600 hover:text-white"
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
    setResults(recommendGifts(conditions));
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

  return (
    <div className="flex min-h-full flex-col bg-white">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-violet-100 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <a href="#" className="flex items-center gap-2 text-xl font-extrabold text-violet-600">
            <span aria-hidden>🎁</span>
            Gift<span className="text-pink-500">Finder</span>
          </a>
          <ul className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-sm font-medium text-gray-600 transition-colors hover:text-violet-600">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-full bg-violet-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-700"
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="메뉴 열기"
              aria-expanded={menuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full text-gray-600 hover:bg-violet-50 md:hidden"
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <ul className="border-t border-violet-100 bg-white px-5 py-3 md:hidden">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-xl px-3 py-3 text-sm font-medium text-gray-700 hover:bg-violet-50 hover:text-violet-600"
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
        <section className="bg-gradient-to-b from-violet-50 via-pink-50/60 to-white">
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-10 px-5 py-20 text-center md:flex-row md:py-28 md:text-left">
            <div className="flex-1">
              <span className="mb-5 inline-block rounded-full bg-white px-4 py-1.5 text-sm font-medium text-violet-600 shadow-soft">
                ✨ 조건 기반 맞춤 선물 추천
              </span>
              <h1 className="text-3xl font-extrabold leading-tight text-gray-900 sm:text-4xl lg:text-5xl">
                무슨 선물을 해야 할지
                <br />
                <span className="bg-gradient-to-r from-violet-600 to-pink-500 bg-clip-text text-transparent">
                  고민되시나요?
                </span>
              </h1>
              <p className="mt-5 text-lg leading-8 text-gray-600">
                몇 가지 정보만 알려주세요.
                <br className="sm:hidden" /> GiftFinder가 딱 맞는 선물을 찾아드릴게요.
              </p>
              <button
                type="button"
                onClick={() => scrollToId("recommend")}
                className="mt-8 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 px-8 py-4 text-base font-bold text-white shadow-soft-lg transition hover:opacity-90"
              >
                🎁 선물 추천받기
              </button>
            </div>
            <div className="grid w-full max-w-sm grid-cols-2 gap-4">
              {[
                { emoji: "🎧", label: "무선 이어폰", tag: "#음악" },
                { emoji: "🌸", label: "향수", tag: "#뷰티" },
                { emoji: "☕", label: "커피 세트", tag: "#요리" },
                { emoji: "⌨️", label: "키보드", tag: "#IT" },
              ].map((item, index) => (
                <div
                  key={item.label}
                  className={`rounded-3xl bg-white p-5 text-center shadow-soft ${index % 2 === 1 ? "translate-y-6" : ""}`}
                >
                  <div className="text-4xl">{item.emoji}</div>
                  <p className="mt-3 text-sm font-semibold text-gray-800">{item.label}</p>
                  <p className="mt-1 text-xs text-pink-500">{item.tag}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Recommendation Form */}
        <section id="recommend" className="px-5 py-20">
          <div className="mx-auto max-w-4xl">
            <SectionHeading
              eyebrow="STEP 1"
              title="선물 받을 분에 대해 알려주세요"
              description="선택한 조건을 바탕으로 가장 잘 맞는 선물을 골라드려요."
            />
            <form
              onSubmit={handleSubmit}
              className="space-y-8 rounded-3xl border border-violet-100 bg-white p-6 shadow-soft sm:p-10"
            >
              <FormField title="나이">
                {AGES.map((age) => (
                  <Chip key={age} label={age} selected={conditions.age === age} onClick={() => update("age", age)} />
                ))}
              </FormField>
              <FormField title="관계">
                {RELATIONS.map((relation) => (
                  <Chip
                    key={relation}
                    label={relation}
                    selected={conditions.relation === relation}
                    onClick={() => update("relation", relation)}
                  />
                ))}
              </FormField>
              <FormField title="관심사" hint={`최대 ${MAX_INTERESTS}개 선택 (${conditions.interests.length}/${MAX_INTERESTS})`}>
                {INTERESTS.map((interest) => (
                  <Chip
                    key={interest}
                    label={interest}
                    emoji={INTEREST_EMOJI[interest]}
                    selected={conditions.interests.includes(interest)}
                    onClick={() => toggleInterest(interest)}
                  />
                ))}
              </FormField>
              <FormField title="예산">
                {BUDGETS.map((budget) => (
                  <Chip
                    key={budget.id}
                    label={budget.label}
                    selected={conditions.budgetId === budget.id}
                    onClick={() => update("budgetId", budget.id)}
                  />
                ))}
              </FormField>
              <FormField title="선물 목적">
                {OCCASIONS.map((occasion) => (
                  <Chip
                    key={occasion}
                    label={occasion}
                    selected={conditions.occasion === occasion}
                    onClick={() => update("occasion", occasion)}
                  />
                ))}
              </FormField>

              {error && (
                <p role="alert" className="rounded-2xl bg-pink-50 px-4 py-3 text-sm font-medium text-pink-600">
                  {error}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-gradient-to-r from-violet-600 to-pink-500 py-4 text-base font-bold text-white shadow-soft-lg transition hover:opacity-90"
                >
                  🔍 선물 찾기
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-full border border-gray-200 px-8 py-4 text-base font-semibold text-gray-600 transition-colors hover:bg-gray-50"
                >
                  초기화
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Results */}
        <section id="results" className="bg-violet-50/50 px-5 py-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeading eyebrow="STEP 2" title="GiftFinder의 추천 결과" />
            {results && submitted ? (
              <>
                <div className="mb-8 flex flex-wrap justify-center gap-2">
                  {[
                    submitted.age,
                    submitted.relation,
                    ...submitted.interests.map((i) => `#${i}`),
                    submittedBudget?.label,
                    submitted.occasion,
                  ]
                    .filter(Boolean)
                    .map((label) => (
                      <span
                        key={label}
                        className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-violet-600 shadow-soft"
                      >
                        {label}
                      </span>
                    ))}
                </div>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
              <div className="mx-auto max-w-md rounded-3xl border-2 border-dashed border-violet-200 bg-white p-10 text-center">
                <div className="text-5xl">🎀</div>
                <p className="mt-4 font-semibold text-gray-800">아직 추천 결과가 없어요</p>
                <p className="mt-2 text-sm text-gray-500">위에서 조건을 선택하고 선물 찾기 버튼을 눌러보세요.</p>
              </div>
            )}
          </div>
        </section>

        {/* Popular */}
        <section id="popular" className="px-5 py-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeading eyebrow="POPULAR" title="요즘 많이 선택되는 선물" description="GiftFinder 사용자들이 가장 많이 고른 선물이에요." />
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {POPULAR_GIFTS.map((gift, index) => (
                <article
                  key={gift.id}
                  className="relative rounded-3xl bg-white p-6 text-center shadow-soft transition hover:-translate-y-1 hover:shadow-soft-lg"
                >
                  <span className="absolute left-4 top-4 flex h-7 w-7 items-center justify-center rounded-full bg-pink-500 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-pink-100 text-4xl">
                    {gift.emoji}
                  </div>
                  <h3 className="mt-4 font-bold text-gray-900">{gift.name}</h3>
                  <p className="mt-1 text-xs text-gray-400">{gift.category}</p>
                  <p className="mt-2 text-sm font-semibold text-violet-600">{formatPrice(gift)}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Category */}
        <section id="category" className="bg-pink-50/40 px-5 py-20">
          <div className="mx-auto max-w-6xl">
            <SectionHeading eyebrow="CATEGORY" title="관심사로 찾아보기" description="카테고리를 누르면 추천 조건에 바로 추가돼요." />
            <div className="grid grid-cols-3 gap-3 sm:gap-4 md:grid-cols-5 lg:grid-cols-9">
              {INTERESTS.map((interest) => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => pickCategory(interest)}
                  className="flex flex-col items-center gap-2 rounded-3xl bg-white p-4 shadow-soft transition hover:-translate-y-1 hover:shadow-soft-lg"
                >
                  <span className="text-3xl">{INTEREST_EMOJI[interest]}</span>
                  <span className="text-sm font-medium text-gray-700">{interest}</span>
                </button>
              ))}
            </div>

            <h3 className="mb-6 mt-16 text-center text-xl font-bold text-gray-900">상황별 추천</h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {SITUATIONS.map((situation) => (
                <button
                  key={situation.title}
                  type="button"
                  onClick={() => applySituation(situation)}
                  className="group rounded-3xl bg-white p-6 text-left shadow-soft transition hover:-translate-y-1 hover:shadow-soft-lg"
                >
                  <span className="text-3xl">{situation.emoji}</span>
                  <h4 className="mt-3 font-bold text-gray-900 group-hover:text-violet-600">{situation.title}</h4>
                  <p className="mt-1 text-sm text-gray-500">{situation.description}</p>
                  <p className="mt-3 text-xs text-pink-500">{situation.examples.join(" · ")}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="px-5 py-20">
          <div className="mx-auto max-w-5xl">
            <SectionHeading eyebrow="ABOUT" title="GiftFinder는 이렇게 추천해요" />
            <div className="grid gap-6 md:grid-cols-3">
              {[
                { step: "01", emoji: "📝", title: "조건 입력", text: "나이, 관계, 관심사, 예산, 목적을 골라주세요." },
                { step: "02", emoji: "🧮", title: "맞춤 분석", text: "조건별 적합도를 계산해 어울리는 선물을 골라요." },
                { step: "03", emoji: "🎁", title: "선물 선택", text: "추천 이유와 팁을 확인하고 마음에 드는 선물을 고르세요." },
              ].map((item) => (
                <div key={item.step} className="rounded-3xl border border-violet-100 bg-white p-8 shadow-soft">
                  <p className="text-sm font-bold text-pink-500">{item.step}</p>
                  <div className="mt-3 text-4xl">{item.emoji}</div>
                  <h3 className="mt-4 text-lg font-bold text-gray-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-violet-100 bg-gray-50 px-5 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
          <div className="text-center md:text-left">
            <p className="text-lg font-extrabold text-violet-600">
              🎁 Gift<span className="text-pink-500">Finder</span>
            </p>
            <p className="mt-1 text-sm text-gray-400">마음을 전하는 가장 쉬운 방법</p>
          </div>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-500">
            {["서비스 소개", "이용약관", "개인정보처리방침", "문의하기"].map((label) => (
              <li key={label}>
                <a href={label === "서비스 소개" ? "#about" : "#"} className="transition-colors hover:text-violet-600">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-8 text-center text-xs text-gray-400">© 2026 GiftFinder. All rights reserved.</p>
      </footer>
    </div>
  );
}
