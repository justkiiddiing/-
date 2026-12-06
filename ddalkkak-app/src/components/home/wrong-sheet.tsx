import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { QuizBoard } from '@/components/home/quiz-board';
import { StudySheet } from '@/components/home/study-sheet';
import type { QuizQuestion } from '@/lib/extract-shorts';
import {
  recentWrongAnswers,
  resolveWrongAnswer,
  savedToQuiz,
  shuffle,
  studyDateLabel,
  dateKey,
  useStudyState,
} from '@/lib/study-store';

const FONT = 'Jua_400Regular';

function wrongDay(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return studyDateLabel(dateKey(date));
}

export function WrongSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const study = useStudyState();
  const [notice, setNotice] = useState('');
  const [replay, setReplay] = useState<QuizQuestion[] | null>(null);
  const recent = useMemo(() => recentWrongAnswers(study.wrongAnswers), [study.wrongAnswers]);
  const bookmarkKeys = useMemo(() => new Set(study.bookmarks.map((item) => item.key)), [study.bookmarks]);

  const startReplay = () => {
    if (!recent.length) {
      setNotice('최근 7일 안에 틀린 문제가 없어요.');
      return;
    }
    setNotice('');
    setReplay(savedToQuiz(shuffle(recent).slice(0, 10)));
  };

  return (
    <StudySheet visible={visible} title="오답노트" onClose={onClose}>
      {replay ? (
        <QuizBoard
          title="일주일 오답 복습"
          questions={replay}
          bookmarkKeys={bookmarkKeys}
          onGrade={(question, correct) => resolveWrongAnswer(question, '오답노트', correct)}
          resultNote={(score, total) =>
            `맞힌 ${score}문제는 오답노트에서 지웠고, 틀린 ${total - score}문제는 다시 복습할 수 있게 남겨뒀어요!`
          }
          finishLabel="목록으로 돌아가기"
          fill
          onFinish={() => setReplay(null)}
        />
      ) : (
        <>
          <Text style={styles.count}>최근 7일 오답 {recent.length}개</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
              startReplay();
            }}
            style={styles.action}>
            <Text style={styles.actionLabel}>🔥 일주일 오답 랜덤 10문제 도전</Text>
          </Pressable>
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          <ScrollView style={styles.scroll} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {recent.length === 0 ? (
              <Text style={styles.empty}>최근 일주일 동안 틀린 문제가 없어요.</Text>
            ) : (
              recent.map((item) => (
                <View key={item.key} style={styles.card}>
                  <Text style={styles.word}>{item.word}</Text>
                  <Text style={styles.meaning}>{item.meaning}</Text>
                  <Text style={styles.question}>{item.question}</Text>
                  <Text style={styles.meta}>
                    {wrongDay(item.wrongAt)}
                    {item.sourceTitle ? ` · ${item.sourceTitle}` : ''}
                  </Text>
                </View>
              ))
            )}
          </ScrollView>
        </>
      )}
    </StudySheet>
  );
}

const styles = StyleSheet.create({
  count: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 10,
  },
  action: {
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    marginBottom: 10,
    shadowColor: '#22C55E',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  actionLabel: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 16,
    textAlign: 'center',
  },
  scroll: {
    flex: 1,
  },
  notice: {
    fontFamily: FONT,
    color: '#FCA5A5',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  list: {
    gap: 10,
    paddingBottom: 16,
  },
  empty: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 15,
    textAlign: 'center',
    paddingVertical: 24,
  },
  card: {
    gap: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.35)',
    backgroundColor: '#0B0D11',
    padding: 12,
  },
  word: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 18,
  },
  meaning: {
    fontFamily: FONT,
    color: '#FCA5A5',
    fontSize: 14,
  },
  question: {
    fontFamily: FONT,
    color: '#D4D4D8',
    fontSize: 14,
  },
  meta: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 12,
  },
});
