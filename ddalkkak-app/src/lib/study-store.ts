import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import type { QuizCategory, QuizQuestion } from '@/lib/extract-shorts';

const STORAGE_KEY = 'ddalkkak.study.v1';

export type SavedQuestion = {
  key: string;
  category: QuizCategory;
  question: string;
  hint: string;
  options: string[];
  answerIndex: number;
  word: string;
  meaning: string;
  explanation: string;
};

export type StudyLog = {
  id: string;
  date: string;
  title: string;
  videoId: string;
  studiedAt: string;
  questions: SavedQuestion[];
};

export type Bookmark = SavedQuestion & {
  savedAt: string;
  sourceTitle: string;
};

export type WrongAnswer = SavedQuestion & {
  wrongAt: string;
  sourceTitle: string;
};

export type StudyState = {
  studyLogs: StudyLog[];
  bookmarks: Bookmark[];
  wrongAnswers: WrongAnswer[];
};

const emptyState = (): StudyState => ({ studyLogs: [], bookmarks: [], wrongAnswers: [] });

let state: StudyState = emptyState();
let dirty = false;
let loadPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function dateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function shiftDateKey(key: string, days: number) {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, (month || 1) - 1, day || 1);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export function studyDateLabel(key: string, today = dateKey()) {
  if (key === today) return '오늘';
  if (key === shiftDateKey(today, -1)) return '어제';
  return key;
}

export function questionKey(question: Pick<QuizQuestion, 'word' | 'question'>) {
  return `${question.word.trim().toLowerCase()}|${question.question.trim()}`;
}

export function toSavedQuestion(question: QuizQuestion): SavedQuestion {
  return {
    key: questionKey(question),
    category: question.category === '실전 문장' ? '실전 문장' : '핵심 단어',
    question: question.question,
    hint: question.hint,
    options: question.options.slice(0, 4),
    answerIndex: question.answerIndex,
    word: question.word,
    meaning: question.meaning,
    explanation: question.explanation,
  };
}

export function savedToQuiz(items: SavedQuestion[]): QuizQuestion[] {
  return items.map((item, index) => ({
    id: index + 1,
    category: item.category,
    question: item.question,
    hint: item.hint,
    options: item.options,
    answerIndex: item.answerIndex,
    word: item.word,
    meaning: item.meaning,
    explanation: item.explanation,
  }));
}

export function shuffle<T>(items: readonly T[]) {
  const next = [...items];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    const current = next[index];
    next[index] = next[swap];
    next[swap] = current;
  }
  return next;
}

export function withinLastDays(iso: string, days: number, now = Date.now()) {
  const time = Date.parse(iso);
  return Number.isFinite(time) && time <= now + 1000 && now - time <= days * 24 * 60 * 60 * 1000;
}

function asCategory(value: unknown): QuizCategory {
  return String(value ?? '').includes('문장') ? '실전 문장' : '핵심 단어';
}

function asSaved(value: unknown): SavedQuestion | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Partial<SavedQuestion>;
  if (typeof row.question !== 'string' || typeof row.word !== 'string' || typeof row.meaning !== 'string') return null;
  if (!Array.isArray(row.options) || row.options.length < 4) return null;
  const options = row.options.slice(0, 4).map((option) => String(option));
  const answerIndex = Number(row.answerIndex);
  if (!Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex > 3) return null;
  const saved = {
    category: asCategory(row.category),
    question: row.question,
    hint: String(row.hint ?? ''),
    options,
    answerIndex,
    word: row.word,
    meaning: row.meaning,
    explanation: String(row.explanation ?? ''),
  };
  return { ...saved, key: typeof row.key === 'string' && row.key ? row.key : questionKey(saved) };
}

function parseState(raw: string): StudyState {
  try {
    const parsed = JSON.parse(raw) as Partial<StudyState>;
    const studyLogs = Array.isArray(parsed.studyLogs)
      ? parsed.studyLogs.flatMap((item) => {
          if (!item || typeof item !== 'object') return [];
          const row = item as Partial<StudyLog>;
          const questions = Array.isArray(row.questions) ? row.questions.map(asSaved).filter((q) => q !== null) : [];
          if (!questions.length || typeof row.date !== 'string' || typeof row.title !== 'string') return [];
          return [
            {
              id: typeof row.id === 'string' ? row.id : `${row.date}-${row.title}`,
              date: row.date,
              title: row.title,
              videoId: typeof row.videoId === 'string' ? row.videoId : '',
              studiedAt: typeof row.studiedAt === 'string' ? row.studiedAt : row.date,
              questions,
            },
          ];
        })
      : [];
    const bookmarks = Array.isArray(parsed.bookmarks)
      ? parsed.bookmarks.flatMap((item) => {
          const saved = asSaved(item);
          if (!saved || !item || typeof item !== 'object') return [];
          const row = item as Partial<Bookmark>;
          return [{ ...saved, savedAt: String(row.savedAt ?? ''), sourceTitle: String(row.sourceTitle ?? '') }];
        })
      : [];
    const wrongAnswers = Array.isArray(parsed.wrongAnswers)
      ? parsed.wrongAnswers.flatMap((item) => {
          const saved = asSaved(item);
          if (!saved || !item || typeof item !== 'object') return [];
          const row = item as Partial<WrongAnswer>;
          return [{ ...saved, wrongAt: String(row.wrongAt ?? ''), sourceTitle: String(row.sourceTitle ?? '') }];
        })
      : [];
    return { studyLogs, bookmarks, wrongAnswers };
  } catch {
    return emptyState();
  }
}

function canUseAsyncStorage() {
  if (typeof window !== 'undefined') return true;
  const os = process.env.EXPO_OS;
  return os === 'ios' || os === 'android';
}

async function persist() {
  if (!canUseAsyncStorage()) return;
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 저장 실패여도 이번 실행의 화면 상태는 유지한다.
  }
}

let cloudSync: ((snapshot: StudyState) => void) | null = null;
let applyingCloud = false;

export function setStudySyncHandler(handler: ((snapshot: StudyState) => void) | null) {
  cloudSync = handler;
}

export function getStudyState() {
  return state;
}

export async function replaceStudyState(next: StudyState) {
  applyingCloud = true;
  dirty = true;
  state = parseState(JSON.stringify(next));
  emit();
  await persist();
  applyingCloud = false;
}

function commit(recipe: (prev: StudyState) => StudyState) {
  dirty = true;
  state = recipe(state);
  emit();
  void persist();
  if (!applyingCloud) cloudSync?.(state);
}

export function loadStudyState() {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        if (!canUseAsyncStorage()) return;
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!dirty && raw) state = parseState(raw);
      } catch {
        if (!dirty) state = emptyState();
      }
      emit();
    })();
  }
  return loadPromise;
}

export function useStudyState() {
  const [snapshot, setSnapshot] = useState(state);
  useEffect(() => {
    const sync = () => setSnapshot(state);
    const unsubscribe = subscribe(sync);
    void loadStudyState().then(sync);
    return () => {
      unsubscribe();
    };
  }, []);
  return snapshot;
}

export function toggleBookmark(question: QuizQuestion, sourceTitle: string) {
  const saved = toSavedQuestion(question);
  commit((prev) => {
    const exists = prev.bookmarks.some((item) => item.key === saved.key);
    return {
      ...prev,
      bookmarks: exists
        ? prev.bookmarks.filter((item) => item.key !== saved.key)
        : [{ ...saved, savedAt: new Date().toISOString(), sourceTitle }, ...prev.bookmarks],
    };
  });
}

export function rememberWrongAnswer(question: QuizQuestion, sourceTitle: string) {
  const saved = toSavedQuestion(question);
  const wrongAt = new Date().toISOString();
  commit((prev) => {
    const rest = prev.wrongAnswers.filter((item) => item.key !== saved.key);
    return { ...prev, wrongAnswers: [{ ...saved, wrongAt, sourceTitle }, ...rest] };
  });
}

export function resolveWrongAnswer(question: QuizQuestion, sourceTitle: string, correct: boolean) {
  const saved = toSavedQuestion(question);
  commit((prev) => {
    if (correct) {
      return { ...prev, wrongAnswers: prev.wrongAnswers.filter((item) => item.key !== saved.key) };
    }
    const rest = prev.wrongAnswers.filter((item) => item.key !== saved.key);
    return {
      ...prev,
      wrongAnswers: [{ ...saved, wrongAt: new Date().toISOString(), sourceTitle }, ...rest],
    };
  });
}

export function saveStudyLog(input: { title: string; videoId: string; questions: QuizQuestion[] }) {
  const studiedAt = new Date().toISOString();
  const log: StudyLog = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    date: dateKey(),
    title: input.title,
    videoId: input.videoId,
    studiedAt,
    questions: input.questions.map(toSavedQuestion),
  };
  commit((prev) => ({ ...prev, studyLogs: [log, ...prev.studyLogs] }));
}

export function recentWrongAnswers(items: WrongAnswer[], now = Date.now()) {
  return items.filter((item) => withinLastDays(item.wrongAt, 7, now));
}
