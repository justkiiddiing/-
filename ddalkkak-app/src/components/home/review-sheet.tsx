import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { QuizBoard } from '@/components/home/quiz-board';
import { StudySheet } from '@/components/home/study-sheet';
import type { QuizQuestion } from '@/lib/extract-shorts';
import {
  savedToQuiz,
  shuffle,
  studyDateLabel,
  toggleBookmark,
  useStudyState,
  type SavedQuestion,
  type StudyLog,
} from '@/lib/study-store';

const FONT = 'Jua_400Regular';

export function ReviewSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const study = useStudyState();
  const [filter, setFilter] = useState<'all' | 'star'>('all');
  const [notice, setNotice] = useState('');
  const [replay, setReplay] = useState<QuizQuestion[] | null>(null);
  const bookmarkKeys = useMemo(() => new Set(study.bookmarks.map((item) => item.key)), [study.bookmarks]);

  const groups = useMemo(() => {
    const ordered = [...study.studyLogs].sort((a, b) => b.studiedAt.localeCompare(a.studiedAt));
    const map = new Map<string, StudyLog[]>();
    for (const log of ordered) {
      const questions = filter === 'star' ? log.questions.filter((item) => bookmarkKeys.has(item.key)) : log.questions;
      if (!questions.length) continue;
      const current = map.get(log.date) ?? [];
      current.push({ ...log, questions });
      map.set(log.date, current);
    }
    return [...map.entries()];
  }, [study.studyLogs, filter, bookmarkKeys]);

  const loggedKeys = useMemo(
    () => new Set(study.studyLogs.flatMap((log) => log.questions.map((item) => item.key))),
    [study.studyLogs],
  );
  const looseBookmarks = filter === 'star' ? study.bookmarks.filter((item) => !loggedKeys.has(item.key)) : [];

  const startReplay = () => {
    if (!study.bookmarks.length) {
      setNotice('먼저 복습노트에서 어려운 문제에 별표(★)를 눌러주세요');
      return;
    }
    setNotice('');
    setReplay(savedToQuiz(shuffle(study.bookmarks)));
  };

  return (
    <StudySheet visible={visible} title="복습노트" onClose={onClose}>
      {replay ? (
        <QuizBoard
          title="즐겨찾기 복습"
          questions={replay}
          bookmarkKeys={bookmarkKeys}
          onToggleBookmark={(question) => toggleBookmark(question, '즐겨찾기')}
          reward="즐겨찾기 복습 완료"
          finishLabel="목록으로 돌아가기"
          fill
          onFinish={() => setReplay(null)}
        />
      ) : (
        <>
          <View style={styles.filters}>
            <FilterChip label="전체 학습 내역" active={filter === 'all'} onPress={() => setFilter('all')} />
            <FilterChip label="★ 즐겨찾기만 보기" active={filter === 'star'} onPress={() => setFilter('star')} />
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
              startReplay();
            }}
            style={styles.action}>
            <Text style={styles.actionLabel}>★ 즐겨찾기 문제만 다시 풀기</Text>
          </Pressable>
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          <ScrollView style={styles.scroll} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {looseBookmarks.length ? (
              <View style={styles.block}>
                <Text style={styles.date}>즐겨찾기</Text>
                {looseBookmarks.map((item) => (
                  <QuestionCard
                    key={item.key}
                    item={item}
                    marked
                    onToggle={() => toggleBookmark(savedToQuiz([item])[0], item.sourceTitle)}
                  />
                ))}
              </View>
            ) : null}
            {groups.length === 0 && looseBookmarks.length === 0 ? (
              <Text style={styles.empty}>
                {filter === 'star' ? '아직 별표한 일상표현이 없어요.' : '아직 완료한 쇼츠 학습이 없어요.'}
              </Text>
            ) : (
              groups.map(([date, logs]) => (
                <View key={date} style={styles.block}>
                  <Text style={styles.date}>{studyDateLabel(date)}</Text>
                  {logs.map((log) => (
                    <View key={log.id} style={styles.session}>
                      <Text style={styles.sessionTitle}>{log.title}</Text>
                      {log.questions.map((item) => (
                        <QuestionCard
                          key={`${log.id}-${item.key}`}
                          item={item}
                          marked={bookmarkKeys.has(item.key)}
                          onToggle={() => toggleBookmark(savedToQuiz([item])[0], log.title)}
                        />
                      ))}
                    </View>
                  ))}
                </View>
              ))
            )}
          </ScrollView>
        </>
      )}
    </StudySheet>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.chip, active && styles.chipOn]}>
      <Text style={[styles.chipLabel, active && styles.chipLabelOn]}>{label}</Text>
    </Pressable>
  );
}

function QuestionCard({
  item,
  marked,
  onToggle,
}: {
  item: SavedQuestion;
  marked: boolean;
  onToggle: () => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardBody}>
        <Text style={styles.word}>{item.word}</Text>
        <Text style={styles.meaning}>{item.meaning}</Text>
        <Text style={styles.question}>{item.question}</Text>
        {item.explanation ? <Text style={styles.explanation}>{item.explanation}</Text> : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={marked ? '즐겨찾기 해제' : '즐겨찾기'}
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
          onToggle();
        }}
        style={styles.star}>
        <Text style={[styles.starLabel, marked && styles.starOn]}>{marked ? '★' : '☆'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  chip: {
    flex: 1,
    minHeight: 40,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#3F3F46',
    backgroundColor: '#1A1D26',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  chipOn: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34,197,94,0.16)',
  },
  chipLabel: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 13,
    textAlign: 'center',
  },
  chipLabelOn: {
    color: '#4ADE80',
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
    fontSize: 17,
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
    gap: 16,
    paddingBottom: 16,
  },
  block: {
    gap: 10,
  },
  date: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 18,
  },
  session: {
    gap: 8,
  },
  sessionTitle: {
    fontFamily: FONT,
    color: '#E4E4E7',
    fontSize: 15,
  },
  empty: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 15,
    textAlign: 'center',
    paddingVertical: 24,
  },
  card: {
    flexDirection: 'row',
    gap: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.28)',
    backgroundColor: '#0B0D11',
    padding: 12,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  word: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 18,
  },
  meaning: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 14,
  },
  question: {
    fontFamily: FONT,
    color: '#D4D4D8',
    fontSize: 14,
  },
  explanation: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 13,
  },
  star: {
    width: 36,
    alignItems: 'center',
  },
  starLabel: {
    fontFamily: FONT,
    color: '#71717A',
    fontSize: 22,
  },
  starOn: {
    color: '#4ADE80',
  },
});
