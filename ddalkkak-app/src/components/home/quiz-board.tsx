import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import type { QuizQuestion } from '@/lib/extract-shorts';
import { questionKey } from '@/lib/study-store';

const FONT = 'Jua_400Regular';

type QuizBoardProps = {
  title: string;
  questions: QuizQuestion[];
  bookmarkKeys?: ReadonlySet<string>;
  onToggleBookmark?: (question: QuizQuestion) => void;
  onGrade?: (question: QuizQuestion, correct: boolean) => void;
  onFinished?: (score: number) => void;
  reward?: string;
  resultNote?: (score: number, total: number) => string;
  finishLabel: string;
  onFinish: () => void;
  fill?: boolean;
};

export function QuizBoard({
  title,
  questions,
  bookmarkKeys,
  onToggleBookmark,
  onGrade,
  onFinished,
  reward,
  resultNote,
  finishLabel,
  onFinish,
  fill = false,
}: QuizBoardProps) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const reported = useRef(false);
  const onGradeRef = useRef(onGrade);
  const onFinishedRef = useRef(onFinished);
  onGradeRef.current = onGrade;
  onFinishedRef.current = onFinished;
  const signature = questions.map((item) => questionKey(item)).join('||');

  useEffect(() => {
    setStep(0);
    setPicked(null);
    setScore(0);
    setFinished(false);
    setShowHint(false);
    reported.current = false;
  }, [signature]);

  useEffect(() => {
    if (!finished || reported.current) return;
    reported.current = true;
    onFinishedRef.current?.(score);
  }, [finished, score]);

  const question = questions[step];
  const total = questions.length;

  const choose = (index: number) => {
    if (!question || picked !== null) return;
    setPicked(index);
    const correct = index === question.answerIndex;
    if (correct) setScore((current) => current + 1);
    onGradeRef.current?.(question, correct);
    void Haptics.notificationAsync(
      correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
    ).catch(() => undefined);
  };

  if (!question) return null;

  if (finished) {
    return (
      <View style={styles.form}>
        <Text style={styles.videoTitle}>{title}</Text>
        <Text style={styles.score}>
          {total}문제 중 {score}문제 정답!
        </Text>
        {reward ? <Text style={styles.reward}>{reward}</Text> : null}
        {resultNote ? <Text style={styles.note}>{resultNote(score, total)}</Text> : null}
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
            onFinish();
          }}
          style={styles.primary}>
          <Text style={styles.primaryLabel}>{finishLabel}</Text>
        </Pressable>
      </View>
    );
  }

  const marked = bookmarkKeys?.has(questionKey(question)) ?? false;

  return (
    <ScrollView
      style={fill ? styles.scrollFill : styles.scroll}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.videoTitle}>{title}</Text>
      <View style={styles.progressRow}>
        <Text style={styles.progressLabel}>
          {step + 1} / {total}
        </Text>
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              question.category === '실전 문장' ? styles.fillSentence : styles.fillWord,
              { width: `${((step + 1) / total) * 100}%` },
            ]}
          />
        </View>
      </View>
      <View style={styles.cardHead}>
        <Text style={[styles.badge, question.category === '실전 문장' ? styles.badgeSentence : styles.badgeWord]}>
          [{question.category}]
        </Text>
        {onToggleBookmark ? (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: marked }}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
              onToggleBookmark(question);
            }}
            style={[styles.star, marked && styles.starOn]}>
            <Text style={[styles.starLabel, marked && styles.starLabelOn]}>{marked ? '★ 즐겨찾기' : '☆ 즐겨찾기'}</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.question}>{question.question}</Text>
      {question.hint ? (
        <View style={styles.hintBlock}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showHint }}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
              setShowHint((current) => !current);
            }}
            style={styles.hintButton}>
            <Text style={styles.hintButtonLabel}>💡 힌트 보기</Text>
          </Pressable>
          {showHint ? <Text style={styles.hint}>{question.hint}</Text> : null}
        </View>
      ) : null}
      {question.options.map((option, index) => {
        const revealed = picked !== null;
        const isAnswer = index === question.answerIndex;
        const isPicked = index === picked;
        const tone = !revealed ? styles.option : isAnswer ? styles.optionCorrect : isPicked ? styles.optionWrong : styles.optionDim;
        return (
          <Pressable
            key={`${question.id}-${option}`}
            accessibilityRole="button"
            disabled={revealed}
            onPress={() => choose(index)}
            style={[styles.option, tone]}>
            <Text style={styles.optionLabel}>{option}</Text>
          </Pressable>
        );
      })}
      {picked !== null ? (
        <View style={styles.explain}>
          <Text style={styles.word}>{question.word}</Text>
          <Text style={styles.meaning}>{question.meaning}</Text>
          {question.explanation ? <Text style={styles.explanation}>{question.explanation}</Text> : null}
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (step + 1 >= total) setFinished(true);
              else {
                setStep((current) => current + 1);
                setPicked(null);
                setShowHint(false);
              }
            }}
            style={styles.primary}>
            <Text style={styles.primaryLabel}>{step + 1 >= total ? '결과 보기' : '다음 문제'}</Text>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 12,
    paddingBottom: 8,
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollFill: {
    flex: 1,
  },
  scrollContent: {
    gap: 10,
    paddingBottom: 8,
  },
  videoTitle: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 18,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressLabel: {
    fontFamily: FONT,
    color: '#E4E4E7',
    fontSize: 16,
    width: 52,
  },
  track: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#27272A',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 4,
  },
  fillWord: {
    backgroundColor: '#22C55E',
  },
  fillSentence: {
    backgroundColor: '#22D3EE',
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badge: {
    overflow: 'hidden',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontFamily: FONT,
    fontSize: 14,
  },
  badgeWord: {
    color: '#4ADE80',
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34,197,94,0.12)',
  },
  badgeSentence: {
    color: '#67E8F9',
    borderColor: '#22D3EE',
    backgroundColor: 'rgba(34,211,238,0.12)',
  },
  star: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#3F3F46',
    backgroundColor: '#1A1D26',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  starOn: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34,197,94,0.16)',
  },
  starLabel: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 13,
  },
  starLabelOn: {
    color: '#4ADE80',
  },
  question: {
    fontFamily: FONT,
    color: '#F4F4F5',
    fontSize: 20,
  },
  hintBlock: {
    gap: 8,
    alignItems: 'flex-start',
  },
  hintButton: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(161,161,170,0.4)',
    backgroundColor: '#1A1D26',
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  hintButtonLabel: {
    fontFamily: FONT,
    color: '#E4E4E7',
    fontSize: 13,
  },
  hint: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(161,161,170,0.28)',
    backgroundColor: '#14161D',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  option: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3F3F46',
    backgroundColor: '#14161D',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  optionCorrect: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34,197,94,0.2)',
  },
  optionWrong: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239,68,68,0.18)',
  },
  optionDim: {
    opacity: 0.45,
  },
  optionLabel: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 16,
  },
  explain: {
    gap: 6,
    marginTop: 4,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.35)',
    backgroundColor: '#0B0D11',
    padding: 14,
  },
  word: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 22,
  },
  meaning: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 16,
  },
  explanation: {
    fontFamily: FONT,
    color: '#D4D4D8',
    fontSize: 14,
  },
  score: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 28,
    textAlign: 'center',
  },
  reward: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 18,
    textAlign: 'center',
  },
  note: {
    fontFamily: FONT,
    color: '#D4D4D8',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  primary: {
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    shadowColor: '#22C55E',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  primaryLabel: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 20,
    textAlign: 'center',
  },
});
