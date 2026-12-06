'use client';

import { useState, type ReactNode } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  Check,
  ChevronsRight,
  Lightbulb,
  MoonStar,
  Play,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*  공통 레이아웃 / 버튼                                                       */
/* -------------------------------------------------------------------------- */

function Container({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}

function SectionTitle({
  eyebrow,
  title,
  desc,
}: {
  eyebrow: string;
  title: string;
  desc?: string;
}) {
  return (
    <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
      <p className="mb-2 text-sm font-bold tracking-wide text-indigo-600">{eyebrow}</p>
      <h2 className="text-2xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
        {title}
      </h2>
      {desc && <p className="mt-3 text-base text-slate-600 sm:text-lg">{desc}</p>}
    </div>
  );
}

const btnBase =
  'inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-base font-bold transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600';
const btnPrimary = `${btnBase} bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-700`;
const btnOutline = `${btnBase} bg-white text-indigo-700 ring-1 ring-inset ring-indigo-200 hover:bg-indigo-50`;

/* -------------------------------------------------------------------------- */
/*  1. Sticky Navbar                                                          */
/* -------------------------------------------------------------------------- */

function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 bg-white/80 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-2">
        <a href="#top" className="flex items-center gap-2 font-extrabold text-slate-900">
          <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-white">
            <Zap className="size-5" />
          </span>
          <span className="text-lg">숏런</span>
        </a>

        <nav className="flex items-center gap-2">
          <a
            href="#quiz"
            className={`${btnOutline} px-3 text-sm sm:px-5 sm:text-base`}
          >
            미리 체험하기
          </a>
          <a href="#cta" className={`${btnPrimary} px-3 text-sm sm:px-5 sm:text-base`}>
            앱 시작하기
          </a>
        </nav>
      </Container>
    </header>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Hero                                                                   */
/* -------------------------------------------------------------------------- */

function HeroMock() {
  return (
    <div className="mx-auto w-full max-w-xs sm:max-w-sm">
      <div className="rounded-[2rem] bg-slate-900 p-3 shadow-2xl shadow-indigo-900/20">
        {/* 방금 끝난 숏폼 */}
        <div className="relative flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-3xl bg-linear-to-br from-fuchsia-500 via-indigo-500 to-sky-500 text-white">
          <span className="grid size-12 place-items-center rounded-full bg-white/25 backdrop-blur">
            <Play className="size-6 fill-white" />
          </span>
          <p className="px-4 text-center text-sm font-semibold">
            &ldquo;He&apos;s a real one.&rdquo;
          </p>
          <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2 py-0.5 text-xs">
            Shorts 종료
          </span>
        </div>

        {/* 즉시 나타나는 퀴즈 */}
        <div className="mt-3 rounded-3xl bg-white p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-indigo-600">
            <Sparkles className="size-3.5" />
            방금 본 영상 · 1분 퀴즈
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            &lsquo;a real one&rsquo;은 어떤 사람일까요?
          </p>
          <div className="mt-3 space-y-2">
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
              진짜 믿을 만한 사람
            </div>
            <div className="rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
              진짜 한 명뿐인 사람
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section
      id="top"
      className="relative overflow-hidden bg-linear-to-b from-indigo-50 via-white to-white"
    >
      <Container className="grid items-center gap-10 py-12 sm:py-20 lg:grid-cols-2 lg:gap-12">
        <div className="text-center lg:text-left">
          <p className="mx-auto mb-4 inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-sm font-bold text-indigo-700 lg:mx-0">
            <MoonStar className="size-4" />
            숏폼 시간을 영어 실력으로
          </p>
          <h1 className="text-3xl font-extrabold leading-tight text-slate-900 sm:text-5xl lg:text-6xl">
            밤마다 끄던 쇼츠,
            <br />
            이제는{' '}
            <span className="bg-linear-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
              영어 자신감
            </span>
            으로
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg lg:mx-0">
            숏폼을 끄는 바로 그 순간, 방금 본 현지 표현이 퀴즈로 찾아와요.
            <br className="hidden sm:block" />
            버리던 시간이 영어 실력과 성취감으로 쌓입니다.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <a href="#cta" className={`${btnPrimary} w-full sm:w-auto`}>
              앱 시작하기
              <ArrowRight className="size-5" />
            </a>
            <a href="#quiz" className={`${btnOutline} w-full sm:w-auto`}>
              10초 퀴즈 먼저 해보기
            </a>
          </div>
        </div>

        <HeroMock />
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  3. 공감 체크리스트                                                         */
/* -------------------------------------------------------------------------- */

const CHECK_ITEMS = [
  '밤 12시에 5분만 보려다 새벽 2시가 된 적 있다',
  '쇼츠를 끄고 나서 현타가 온 적 있다',
  '따로 영어 공부할 시간을 내기가 막막했던 적 있다',
];

const EMPATHY_MESSAGES = [
  '해당되는 걸 눌러 보세요. 정직하게 체크해도 괜찮아요.',
  '누구나 한 번쯤 겪는 일이에요. 그 시간, 조금만 방향을 바꿔 볼까요?',
  '꽤 공감하시네요! 숏폼 시간만 영어로 바꿔도 하루가 달라질 수 있어요.',
  '완전 내 이야기죠? 숏런은 바로 이런 분을 위해 만들었어요. 오늘 밤부터 바꿔 봐요.',
];

function EmpathyChecklist() {
  const [checked, setChecked] = useState<boolean[]>(CHECK_ITEMS.map(() => false));
  const count = checked.filter(Boolean).length;

  const toggle = (index: number) =>
    setChecked((prev) => prev.map((value, i) => (i === index ? !value : value)));

  return (
    <section className="bg-white py-14 sm:py-20">
      <Container>
        <SectionTitle eyebrow="공감 체크" title="혹시 내 이야기인가요?" />

        <div className="mx-auto w-full max-w-2xl">
          <div className="space-y-3" role="group" aria-label="공감 체크리스트">
            {CHECK_ITEMS.map((label, index) => {
              const on = checked[index];
              return (
                <button
                  key={label}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  onClick={() => toggle(index)}
                  className={`flex min-h-14 w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition active:scale-[0.99] ${
                    on
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 bg-white hover:border-indigo-300'
                  }`}
                >
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-lg border-2 transition ${
                      on
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {on && <Check className="size-4" strokeWidth={3} />}
                  </span>
                  <span className="text-base font-semibold text-slate-800 sm:text-lg">
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            aria-live="polite"
            className="mt-5 rounded-2xl bg-slate-900 p-5 text-center text-white"
          >
            <p className="text-sm font-bold text-indigo-300">{count} / 3 공감</p>
            <p className="mt-1 text-base font-semibold leading-relaxed sm:text-lg">
              {EMPATHY_MESSAGES[count]}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  4. 인터랙티브 10초 퀴즈                                                    */
/* -------------------------------------------------------------------------- */

const QUIZ = {
  creator: '@nyc.daily',
  line: "Dude, I'm beat. Let's call it a night.",
  question: "'call it a night'은 어떤 뜻일까요?",
  options: [
    {
      text: '밤새도록 통화하자',
      correct: false,
      nuance:
        "'call'을 전화로 해석하기 쉬운 함정이에요. 여기서 call은 '(~라고) 정하다, 선언하다'에 가까워서 통화와는 전혀 상관없어요.",
    },
    {
      text: '오늘은 여기까지 하고 마무리하자',
      correct: true,
      nuance:
        "정답이에요! 'call it a night'은 '오늘은 이만 접자'라는 뜻이에요. 원어민은 모임, 작업, 게임을 마칠 때 가볍게 이렇게 말해요. 낮이라면 'call it a day'를 써요.",
    },
    {
      text: '야간 근무를 시작하자',
      correct: false,
      nuance:
        "'night'가 들어가서 밤 작업을 떠올리기 쉽지만, 오히려 반대예요. 하던 걸 끝내고 쉬자는 뉘앙스랍니다.",
    },
  ],
};

function QuizDemo() {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const chosen = answered ? QUIZ.options[selected] : null;
  const correctOption = QUIZ.options.find((o) => o.correct)!;

  return (
    <section id="quiz" className="scroll-mt-20 bg-slate-50 py-14 sm:py-20">
      <Container>
        <SectionTitle
          eyebrow="10초 퀴즈 체험"
          title="숏폼을 끄자마자, 이런 퀴즈가 떠요"
          desc="방금 본 영상 속 대사로 바로 풀어 보세요."
        />

        <div className="grid items-start gap-6 lg:grid-cols-2">
          {/* 숏폼 영상 속 대사 카드 */}
          <div className="rounded-3xl bg-slate-900 p-4 text-white shadow-xl">
            <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden rounded-2xl bg-linear-to-br from-indigo-500 via-fuchsia-500 to-orange-400">
              <span className="grid size-14 place-items-center rounded-full bg-white/25 backdrop-blur">
                <Play className="size-7 fill-white" />
              </span>
              <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-xs font-semibold">
                {QUIZ.creator}
              </span>
            </div>
            <div className="px-1 pb-1 pt-4">
              <p className="text-xs font-bold text-indigo-300">영상 속 대사</p>
              <p className="mt-1 text-lg font-bold leading-snug sm:text-xl">
                &ldquo;{QUIZ.line}&rdquo;
              </p>
            </div>
          </div>

          {/* 퀴즈 카드 */}
          <div className="rounded-3xl bg-white p-5 shadow-xl ring-1 ring-slate-200 sm:p-6">
            <p className="flex items-center gap-1.5 text-sm font-bold text-indigo-600">
              <Sparkles className="size-4" />
              방금 본 영상 · 퀴즈
            </p>
            <h3 className="mt-2 text-lg font-extrabold text-slate-900 sm:text-xl">
              {QUIZ.question}
            </h3>

            <div className="mt-4 space-y-3">
              {QUIZ.options.map((option, index) => {
                const isSelected = selected === index;
                let style = 'border-slate-200 bg-white hover:border-indigo-300';
                if (answered && option.correct) {
                  style = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                } else if (isSelected && !option.correct) {
                  style = 'border-rose-500 bg-rose-50 text-rose-900';
                } else if (answered) {
                  style = 'border-slate-200 bg-white opacity-60';
                }

                return (
                  <button
                    key={option.text}
                    type="button"
                    disabled={answered}
                    onClick={() => setSelected(index)}
                    className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border-2 p-4 text-left text-base font-semibold text-slate-800 transition active:scale-[0.99] ${style}`}
                  >
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
                      {index + 1}
                    </span>
                    <span className="flex-1">{option.text}</span>
                    {answered && option.correct && (
                      <Check className="size-5 shrink-0 text-emerald-600" strokeWidth={3} />
                    )}
                    {isSelected && !option.correct && (
                      <X className="size-5 shrink-0 text-rose-600" strokeWidth={3} />
                    )}
                  </button>
                );
              })}
            </div>

            {chosen && (
              <div
                aria-live="polite"
                className={`mt-4 rounded-2xl p-4 ${
                  chosen.correct ? 'bg-emerald-50' : 'bg-rose-50'
                }`}
              >
                <p
                  className={`flex items-center gap-1.5 text-base font-extrabold ${
                    chosen.correct ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {chosen.correct ? (
                    <Check className="size-5" strokeWidth={3} />
                  ) : (
                    <X className="size-5" strokeWidth={3} />
                  )}
                  {chosen.correct ? '정답이에요!' : '아쉬워요, 오답이에요'}
                </p>
                <p className="mt-2 flex gap-2 text-sm leading-relaxed text-slate-700 sm:text-base">
                  <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
                  <span>{chosen.nuance}</span>
                </p>
                {!chosen.correct && (
                  <p className="mt-3 rounded-xl bg-white p-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                    <span className="font-bold text-emerald-700">
                      정답: {correctOption.text}
                    </span>
                    <br />
                    {correctOption.nuance}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className={`${btnOutline} mt-4 w-full`}
                >
                  다시 풀어보기
                </button>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  5. 4컷 웹툰 (모바일: 가로 스와이프 / PC: 4열 그리드)                        */
/* -------------------------------------------------------------------------- */

function Bubble({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`w-fit max-w-[88%] rounded-2xl px-3 py-2 text-sm font-semibold leading-snug shadow ${className}`}
    >
      {children}
    </p>
  );
}

const PANEL = 'relative flex aspect-[4/5] w-full flex-col justify-between overflow-hidden rounded-2xl p-4';

const CUTS: {
  title: string;
  desc: string;
  scene: ReactNode;
}[] = [
  {
    title: '새벽 2시, 밀려오는 현타',
    desc: '침대에서 쇼츠를 끄고 나니 허무함과 우울함이 몰려와요.',
    scene: (
      <div className={`${PANEL} bg-slate-900 text-white`}>
        <div className="flex items-start justify-between">
          <span className="text-3xl font-extrabold tracking-tight text-slate-300">02:07</span>
          <span className="text-3xl leading-none" aria-hidden>
            🌙
          </span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-5xl leading-none" aria-hidden>
            📱
          </span>
          <span className="text-4xl leading-none" aria-hidden>
            😩
          </span>
        </div>
        <Bubble className="bg-white/10 text-slate-200">
          하... 또 이러고 있네 😵‍💫 내일 아침 어떡하지
        </Bubble>
      </div>
    ),
  },
  {
    title: '그런데, 퀴즈가 떴다',
    desc: '숏폼을 끄자마자 방금 본 영상 기반의 1분 퀴즈가 등장해요.',
    scene: (
      <div className={`${PANEL} bg-linear-to-b from-indigo-600 to-indigo-800 text-white`}>
        <Bubble className="bg-white text-slate-800">어? 퀴즈가 떴네? 😮✨</Bubble>
        <div className="mx-auto w-full rounded-2xl bg-white p-4 text-slate-900 shadow-xl">
          <p className="flex items-center gap-1 text-xs font-bold text-indigo-600">
            <Sparkles className="size-3.5" />
            방금 본 영상 · 1분 퀴즈 🧠
          </p>
          <p className="mt-1 text-sm font-bold">&lsquo;call it a night&rsquo;의 뜻은?</p>
          <span className="mt-3 inline-flex h-9 items-center rounded-full bg-indigo-600 px-4 text-sm font-bold text-white">
            시작하기 👉
          </span>
        </div>
        <span className="self-end text-xs font-semibold text-indigo-200">딱 1분이면 끝! ⚡</span>
      </div>
    ),
  },
  {
    title: '침대 위의 작은 성취감',
    desc: '누운 채로 퀴즈를 맞히고, 소소하게 뿌듯해져요.',
    scene: (
      <div className={`${PANEL} bg-linear-to-b from-amber-100 to-emerald-100 text-slate-900`}>
        <Bubble className="bg-white text-slate-800">오, 맞혔다! 😎 나 좀 하는데?</Bubble>
        <div className="flex flex-col items-center gap-2">
          <span className="text-6xl leading-none" aria-hidden>
            🏆
          </span>
          <div className="flex gap-2 text-2xl leading-none" aria-hidden>
            <span>✅</span>
            <span>✅</span>
            <span>⬜</span>
          </div>
        </div>
        <p className="text-center text-sm font-bold text-emerald-700">오늘의 스탬프 +1 🎉</p>
      </div>
    ),
  },
  {
    title: '해외에서, 막힘없이 대화',
    desc: '여행지에서 외국인과 자연스럽게 대화하는 나를 만나요.',
    scene: (
      <div className={`${PANEL} bg-linear-to-b from-sky-300 to-sky-500 text-slate-900`}>
        <div className="flex items-start justify-between text-3xl leading-none" aria-hidden>
          <span>✈️</span>
          <span>🌍</span>
        </div>
        <div className="space-y-2">
          <Bubble className="bg-white text-slate-800">
            Excuse me, where can I get good coffee? ☕
          </Bubble>
          <Bubble className="ml-auto bg-slate-900 text-white">
            Right around the corner. Enjoy! 😊
          </Bubble>
        </div>
        <p className="text-center text-sm font-bold text-white">술술 나오는 영어, 자신감 UP 💬</p>
      </div>
    ),
  },
];

function Webtoon() {
  return (
    <section className="bg-white py-14 sm:py-20">
      <Container>
        <SectionTitle
          eyebrow="Before & After"
          title="숏런과 함께한 하루, 4컷 이야기"
          desc="늘 같던 밤이, 이렇게 달라져요."
        />

        {/* 모바일: 가로 스와이프 캐러셀 / md 이상: 4열 그리드 */}
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CUTS.map((cut) => (
            <article
              key={cut.title}
              className="w-[78%] shrink-0 snap-center sm:w-[56%] md:w-auto"
            >
              {cut.scene}
              <div className="mt-3">
                <h3 className="text-lg font-extrabold text-slate-900">{cut.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{cut.desc}</p>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-2 flex items-center justify-center gap-1 text-sm font-semibold text-slate-500 md:hidden">
          옆으로 밀어서 보기
          <ChevronsRight className="size-4" />
        </p>
      </Container>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  6. 핵심 기능 3가지 & 하단 CTA                                              */
/* -------------------------------------------------------------------------- */

const FEATURES = [
  {
    icon: Sparkles,
    title: '숏폼 직후 맞춤 퀴즈',
    desc: '방금 본 영상 속 현지 표현과 슬랭으로 빈칸 채우기, 객관식, 상황별 퀴즈를 바로 풀어요.',
    color: 'bg-indigo-100 text-indigo-600',
  },
  {
    icon: BookOpen,
    title: '실전 단어장 & 오답 노트',
    desc: '썸네일과 맥락째로 표현을 저장하고, 틀렸거나 약한 표현만 모아 다시 복습해요.',
    color: 'bg-emerald-100 text-emerald-600',
  },
  {
    icon: CalendarCheck,
    title: '디톡스 캘린더 & 시간 환급',
    desc: '절약한 숏폼 시간을 계산하고, 3색 스탬프와 연속 달성 보상으로 성취감을 쌓아요.',
    color: 'bg-amber-100 text-amber-600',
  },
];

function Features() {
  return (
    <section className="bg-slate-50 py-14 sm:py-20">
      <Container>
        <SectionTitle eyebrow="핵심 기능" title="버린 시간을, 남는 시간으로" />
        <div className="grid gap-4 sm:gap-6 md:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, desc, color }) => (
            <div
              key={title}
              className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
            >
              <span className={`grid size-12 place-items-center rounded-2xl ${color}`}>
                <Icon className="size-6" />
              </span>
              <h3 className="mt-4 text-lg font-extrabold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {desc}
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function BottomCta() {
  const [started, setStarted] = useState(false);

  return (
    <section id="cta" className="scroll-mt-20 bg-white py-14 sm:py-20">
      <Container>
        <div className="rounded-[2rem] bg-linear-to-br from-indigo-600 via-indigo-700 to-fuchsia-700 px-5 py-12 text-center text-white sm:px-10 sm:py-16">
          <h2 className="text-2xl font-extrabold leading-tight sm:text-4xl">
            오늘 밤 쇼츠, 영어로 바꿔볼까요?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-indigo-100 sm:text-lg">
            숏폼을 끄는 순간 시작되는 1분 학습. 오늘의 첫 스탬프를 찍어 보세요.
          </p>

          <button
            type="button"
            onClick={() => setStarted(true)}
            className={`${btnBase} mt-8 w-full bg-white text-indigo-700 shadow-lg hover:bg-indigo-50 sm:w-auto sm:px-10`}
          >
            앱 시작하기
            <ArrowRight className="size-5" />
          </button>

          <p aria-live="polite" className="mt-4 min-h-6 text-sm font-semibold text-indigo-100">
            {started && '앱을 열심히 준비 중이에요! 곧 만나요.'}
          </p>
        </div>
      </Container>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8">
      <Container className="flex flex-col items-center justify-between gap-2 text-sm text-slate-500 sm:flex-row">
        <span className="font-bold text-slate-700">숏런</span>
        <span>숏폼 시간을 실전 영어와 디톡스 성취로</span>
      </Container>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

export default function Home() {
  return (
    <main className="w-full overflow-x-hidden bg-white text-slate-900">
      <Navbar />
      <Hero />
      <EmpathyChecklist />
      <QuizDemo />
      <Webtoon />
      <Features />
      <BottomCta />
      <Footer />
    </main>
  );
}
