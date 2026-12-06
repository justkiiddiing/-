import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import {
  getStudyState,
  loadStudyState,
  replaceStudyState,
  setStudySyncHandler,
  type StudyState,
} from '@/lib/study-store';

type AccountSnapshot = {
  email: string | null;
  nickname: string | null;
  userId: string | null;
};

const emptyAccount = (): AccountSnapshot => ({ email: null, nickname: null, userId: null });

let account: AccountSnapshot = emptyAccount();
let pushTimer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function nicknameOf(session: Session) {
  const value = session.user.user_metadata?.nickname;
  return typeof value === 'string' ? value.trim() : '';
}

function explainAuth(message: string) {
  const text = message.toLowerCase();
  if (text.includes('invalid login') || text.includes('invalid credentials')) return '이메일 또는 비밀번호가 맞지 않아요.';
  if (text.includes('already registered') || text.includes('already been registered')) return '이미 가입된 이메일이에요. 로그인해 주세요.';
  if (text.includes('email not confirmed')) return '이메일 인증을 마친 뒤 로그인해 주세요.';
  if (text.includes('password')) return '비밀번호는 6자 이상으로 입력해 주세요.';
  return '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.';
}

function progressRow(userId: string, nickname: string, snapshot: StudyState) {
  return {
    user_id: userId,
    nickname,
    study_logs: snapshot.studyLogs,
    bookmarks: snapshot.bookmarks,
    wrong_answers: snapshot.wrongAnswers,
  };
}

export async function pushProgress() {
  if (!supabase || !account.userId) return '로그인이 필요해요.';
  const { error } = await supabase.from('user_progress').upsert(progressRow(account.userId, account.nickname ?? '', getStudyState()), {
    onConflict: 'user_id',
  });
  return error ? '클라우드에 저장하지 못했어요. user_progress 테이블을 확인해 주세요.' : null;
}

function schedulePush() {
  if (!account.userId) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    void pushProgress();
  }, 400);
}

async function pullOrSeed(session: Session) {
  if (!supabase) return;
  const nickname = nicknameOf(session) || account.nickname || '학습자';
  account = { email: session.user.email ?? null, nickname, userId: session.user.id };
  emit();
  const { data, error } = await supabase
    .from('user_progress')
    .select('nickname, study_logs, bookmarks, wrong_answers')
    .eq('user_id', session.user.id)
    .maybeSingle();
  const logs = Array.isArray(data?.study_logs) ? data.study_logs : [];
  const bookmarks = Array.isArray(data?.bookmarks) ? data.bookmarks : [];
  const wrongAnswers = Array.isArray(data?.wrong_answers) ? data.wrong_answers : [];
  const local = getStudyState();
  const cloudEmpty = !logs.length && !bookmarks.length && !wrongAnswers.length;
  const localHas = local.studyLogs.length + local.bookmarks.length + local.wrongAnswers.length > 0;
  if (error || !data || (cloudEmpty && localHas)) {
    await pushProgress();
    return;
  }
  const cloudName = typeof data.nickname === 'string' && data.nickname.trim() ? data.nickname.trim() : nickname;
  account = { ...account, nickname: cloudName };
  emit();
  await replaceStudyState({ studyLogs: logs, bookmarks, wrongAnswers });
}

let accountStarted = false;

export function startAccount() {
  const client = supabase;
  if (!client || accountStarted) return;
  accountStarted = true;
  setStudySyncHandler(schedulePush);
  void loadStudyState().then(() => {
    client.auth.onAuthStateChange((event, session) => {
      if ((event === 'INITIAL_SESSION' || event === 'SIGNED_IN') && session) {
        void pullOrSeed(session);
        return;
      }
      if (event === 'SIGNED_OUT') {
        account = emptyAccount();
        emit();
      }
    });
  });
}

export function useAccount() {
  const [snapshot, setSnapshot] = useState(account);
  useEffect(() => subscribeAccount(setSnapshot), []);
  return snapshot;
}

function subscribeAccount(listener: (snapshot: AccountSnapshot) => void) {
  const wrapped = () => listener(account);
  listeners.add(wrapped);
  wrapped();
  return () => {
    listeners.delete(wrapped);
  };
}

export async function signUpWithEmail(nickname: string, email: string, password: string) {
  if (!supabase) return 'Supabase 주소와 키가 설정되어 있지 않아요.';
  const name = nickname.trim();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { nickname: name } },
  });
  if (error) return explainAuth(error.message);
  if (!data.session) return '가입 메일을 확인한 뒤 로그인해 주세요. 기기에 있던 학습 기록은 그대로 두었어요.';
  account = { ...account, nickname: name || account.nickname };
  return null;
}

export async function signInWithEmail(email: string, password: string) {
  if (!supabase) return 'Supabase 주소와 키가 설정되어 있지 않아요.';
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error ? explainAuth(error.message) : null;
}

export async function signOutAccount() {
  if (!supabase) return;
  await supabase.auth.signOut();
  account = emptyAccount();
  emit();
}
