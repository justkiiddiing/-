export type QuizCategory = '핵심 단어' | '실전 문장';

export type QuizQuestion = {
  id: number;
  category: QuizCategory;
  question: string;
  hint: string;
  options: string[];
  answerIndex: number;
  word: string;
  meaning: string;
  explanation: string;
};

export type ShortQuiz = {
  videoId: string;
  title: string;
  channel: string;
  usedTranscript: boolean;
  questions: QuizQuestion[];
};

export const SAMPLE_SHORT_URL = 'https://www.youtube.com/watch?v=jNQXAC9IVRw';
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-3.5-flash-lite'];

const VIDEO_PATTERNS = [
  /youtu\.be\/([A-Za-z0-9_-]{11})/,
  /youtube\.com\/shorts\/([A-Za-z0-9_-]{11})/,
  /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/,
  /youtube\.com\/live\/([A-Za-z0-9_-]{11})/,
  /[?&]v=([A-Za-z0-9_-]{11})/,
];

export function extractVideoId(input: string): string | null {
  const trimmed = input.trim();
  for (const pattern of VIDEO_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match?.[1]) return match[1];
  }
  return null;
}

export function isYoutubeUrl(input: string): boolean {
  return /youtu\.be|youtube\.com/i.test(input) && extractVideoId(input) !== null;
}

function readJsonArray(source: string, start: number): string | null {
  if (source[start] !== '[') return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  const limit = Math.min(source.length, start + 200_000);
  for (let index = start; index < limit; index += 1) {
    const char = source[index];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === '[' || char === '{') depth += 1;
    else if (char === ']' || char === '}') {
      depth -= 1;
      if (depth === 0 && char === ']') return source.slice(start, index + 1);
    }
  }
  return null;
}

type CaptionTrack = {
  baseUrl?: string;
  languageCode?: string;
  kind?: string;
};

function captionTracksFromHtml(html: string): CaptionTrack[] {
  const markers = ['"captionTracks":', '\\"captionTracks\\":'];
  for (const marker of markers) {
    const at = html.indexOf(marker);
    if (at < 0) continue;
    const start = html.indexOf('[', at);
    const raw = start < 0 ? null : readJsonArray(html, start);
    if (!raw) continue;
    const candidates = [raw];
    if (marker.includes('\\"')) {
      candidates.push(raw.replace(/\\"/g, '"').replace(/\\\\/g, '\\'));
    }
    for (const candidate of candidates) {
      try {
        const parsed = JSON.parse(candidate) as CaptionTrack[];
        if (Array.isArray(parsed)) return parsed;
      } catch {
        // Try the next caption payload shape.
      }
    }
  }
  return [];
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function transcriptFromPayload(body: string): string {
  const trimmed = body.trim();
  if (trimmed.startsWith('{')) {
    const data = JSON.parse(trimmed) as { events?: { segs?: { utf8?: string }[] }[] };
    return (data.events ?? [])
      .flatMap((event) => event.segs ?? [])
      .map((segment) => segment.utf8 ?? '')
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  const pieces: string[] = [];
  const pattern = /<text[^>]*>([\s\S]*?)<\/text>/g;
  let match = pattern.exec(trimmed);
  while (match) {
    pieces.push(decodeEntities(match[1].replace(/<[^>]+>/g, '')));
    match = pattern.exec(trimmed);
  }
  return pieces.join(' ').replace(/\s+/g, ' ').trim();
}

async function fetchWithTimeout(url: string, init: RequestInit = {}, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function readApiError(response: Response, fallback: string) {
  try {
    const body = (await response.json()) as { error?: { message?: string } };
    if (body.error?.message) return `${fallback} ${body.error.message}`.replace(/key=[^&\s]+/gi, 'key=***');
  } catch {
    // Keep the short fallback when the error body is not JSON.
  }
  return `${fallback} (${response.status})`;
}

async function loadTranscript(videoId: string): Promise<string | null> {
  try {
    const page = await fetchWithTimeout(`https://www.youtube.com/watch?v=${videoId}`, {
      headers: { 'Accept-Language': 'en' },
    }, 7000);
    if (!page.ok) return null;
    const html = await page.text();
    const tracks = captionTracksFromHtml(html).filter((track) => track.baseUrl);
    const english =
      tracks.find((track) => track.languageCode?.toLowerCase().startsWith('en') && track.kind !== 'asr') ??
      tracks.find((track) => track.languageCode?.toLowerCase().startsWith('en')) ??
      tracks[0];
    if (!english?.baseUrl) return null;
    const base = english.baseUrl.startsWith('http') ? english.baseUrl : `https://www.youtube.com${english.baseUrl}`;
    const captionUrl = base.includes('fmt=') ? base : `${base}&fmt=json3`;
    const caption = await fetchWithTimeout(captionUrl, {}, 7000);
    if (!caption.ok) return null;
    const text = transcriptFromPayload(await caption.text());
    return text ? text.slice(0, 6000) : null;
  } catch {
    return null;
  }
}

function asCategory(value: unknown): QuizCategory | null {
  const text = String(value ?? '');
  if (text.includes('문장')) return '실전 문장';
  if (text.includes('단어') || text.includes('숙어')) return '핵심 단어';
  return null;
}

function asQuestions(value: unknown): QuizQuestion[] {
  const list = Array.isArray(value)
    ? value
    : value && typeof value === 'object'
      ? ((value as { questions?: unknown; items?: unknown; result?: unknown }).questions ??
        (value as { items?: unknown }).items ??
        (value as { result?: unknown }).result)
      : null;
  if (!Array.isArray(list)) throw new Error('퀴즈 목록을 읽지 못했어요.');
  const parsed: QuizQuestion[] = [];
  for (const item of list) {
    const row = item as Partial<QuizQuestion>;
    const category = asCategory(row.category);
    const options = Array.isArray(row.options) ? row.options.map((option) => String(option)).slice(0, 4) : [];
    const answerIndex = Number(row.answerIndex);
    if (!category || !row.question || !row.word || !row.meaning || options.length !== 4) continue;
    if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3) continue;
    parsed.push({
      id: parsed.length + 1,
      category,
      question: String(row.question),
      hint: String(row.hint ?? ''),
      options,
      answerIndex,
      word: String(row.word),
      meaning: String(row.meaning),
      explanation: String(row.explanation ?? ''),
    });
  }
  const words = parsed.filter((item) => item.category === '핵심 단어').slice(0, 3);
  const sentences = parsed.filter((item) => item.category === '실전 문장').slice(0, 3);
  if (words.length < 3 || sentences.length < 3) return [];
  return words.flatMap((word, index) => [word, sentences[index]]).map((item, index) => ({ ...item, id: index + 1 }));
}

function safeError(error: unknown, fallback: string) {
  const message = error instanceof Error ? error.message : fallback;
  return message.replace(/key=[^&\s]+/gi, 'key=***');
}

async function requestQuestions(prompt: string, geminiKey: string): Promise<QuizQuestion[]> {
  let lastError = '퀴즈를 만들지 못했어요.';
  for (const model of GEMINI_MODELS) {
    const geminiResponse = await fetchWithTimeout(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      },
      25000,
    );
    if (!geminiResponse.ok) {
      lastError = await readApiError(geminiResponse, '퀴즈를 만들지 못했어요.');
      if (geminiResponse.status === 404) continue;
      throw new Error(lastError);
    }
    const geminiJson = (await geminiResponse.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = (geminiJson.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('') ?? '')
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```$/, '');
    return asQuestions(JSON.parse(text));
  }
  throw new Error(lastError);
}

export async function createShortQuiz(input: string): Promise<ShortQuiz> {
  const videoId = extractVideoId(input);
  if (!videoId) throw new Error('유튜브 주소에서 영상 ID를 찾지 못했어요.');

  const youtubeKey = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;
  const geminiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!youtubeKey || !geminiKey) throw new Error('API 키가 설정되어 있지 않아요.');

  const videoResponse = await fetchWithTimeout(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${youtubeKey}`,
    {},
    12000,
  );
  if (!videoResponse.ok) throw new Error(await readApiError(videoResponse, '유튜브 영상 정보를 가져오지 못했어요.'));
  const videoJson = (await videoResponse.json()) as {
    items?: { snippet?: { title?: string; description?: string; channelTitle?: string } }[];
  };
  const snippet = videoJson.items?.[0]?.snippet;
  if (!snippet?.title) throw new Error('영상을 찾지 못했어요. 링크를 다시 확인해 주세요.');

  const transcript = await loadTranscript(videoId);
  const description = (snippet.description ?? '').slice(0, 2000);
  const source = [
    `제목: ${snippet.title}`,
    `채널: ${snippet.channelTitle ?? ''}`,
    `설명: ${description || '(없음)'}`,
    `자막: ${transcript || '(없음)'}`,
  ].join('\n');
  const prompt = [
    '너는 한국인 숏폼 영어 퀴즈 출제자다. 설명 없이 JSON 배열만 출력하라.',
    '총 6문제를 내라. 핵심 단어·숙어 퀴즈 3문제와 실전 문장 퀴즈 3문제를 섞어라.',
    '중학교 수준의 너무 쉬운 기초 단어는 절대 내지 마라.',
    '쇼츠 내용과 맥락에 연결된 구동사, 뉘앙스 어휘, 한국인 학습자가 어려워할 일상표현만 골라라.',
    '자막이 비어 있으면 제목과 설명만 사용하라.',
    '핵심 단어 3문제: 쇼츠 맥락 속 핵심 단어나 구동사의 정확한 뉘앙스 뜻을 고르게 하거나, 영영·상황 설명에 맞는 어휘나 숙어를 고르게 하라.',
    '실전 문장 3문제: 회화 문장의 핵심 구간 빈칸을 채우게 하거나, 주어진 한국어 상황을 자연스러운 영어 문장으로 고르게 하라.',
    'question, hint, meaning, explanation에는 "원어민들이 자주 쓰는", "원어민이 실생활에서 쓰는", "원어민들이 일상에서 자주 쓰는 표현으로" 같은 상투적인 서론을 절대 쓰지 마라.',
    '해설은 바로 핵심 뜻과 그 상황에서 어떻게 쓰이는지만 짧고 직관적으로 쓰고, 오답 포인트를 한 줄로 덧붙여라.',
    '표현을 부를 때는 "일상표현"이라고만 하라.',
    '각 문제는 보기 4개와 정답 인덱스 1개만 둔다. answerIndex는 0부터 3이다.',
    '형식: [{"id":1,"category":"핵심 단어","question":"문제","hint":"한글 힌트 또는 문맥","options":["보기1","보기2","보기3","보기4"],"answerIndex":0,"word":"일상표현","meaning":"핵심 한글 뜻","explanation":"뜻, 상황에서의 쓰임, 오답 포인트"}]',
    'category는 "핵심 단어" 또는 "실전 문장"만 써라.',
    source,
  ].join('\n');

  let questions: QuizQuestion[] = [];
  try {
    questions = await requestQuestions(prompt, geminiKey);
    if (questions.length !== 6) {
      questions = await requestQuestions(
        `${prompt}\n이전 응답은 핵심 단어 3개와 실전 문장 3개가 아니었다. 그 비율로 6문제만 다시 출력하라.`,
        geminiKey,
      );
    }
  } catch (error) {
    throw new Error(safeError(error, '퀴즈를 만들지 못했어요.'));
  }
  if (questions.length !== 6) throw new Error('실전 단어 3문제와 문장 3문제를 만들지 못했어요. 다시 시도해 주세요.');

  return {
    videoId,
    title: snippet.title,
    channel: snippet.channelTitle ?? '',
    usedTranscript: Boolean(transcript),
    questions,
  };
}
