import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { QuizBoard } from '@/components/home/quiz-board';
import { createShortQuiz, isYoutubeUrl, SAMPLE_SHORT_URL, type ShortQuiz } from '@/lib/extract-shorts';
import { rememberWrongAnswer, saveStudyLog, toggleBookmark, useStudyState } from '@/lib/study-store';

const FONT = 'Jua_400Regular';

type ShortsScannerProps = {
  visible: boolean;
  onDismiss: () => void;
  onFinish: () => void;
};

export function ShortsScanner({ visible, onDismiss, onFinish }: ShortsScannerProps) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [url, setUrl] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [quiz, setQuiz] = useState<ShortQuiz | null>(null);
  const requestId = useRef(0);
  const loggedQuiz = useRef<ShortQuiz | null>(null);
  const study = useStudyState();
  const bookmarkKeys = new Set(study.bookmarks.map((item) => item.key));

  useEffect(() => {
    if (!visible) {
      requestId.current += 1;
      setLoading(false);
      return;
    }
    setQuiz(null);
    setNotice('');
    loggedQuiz.current = null;
    let cancelled = false;
    void Clipboard.getStringAsync()
      .then((text) => {
        if (!cancelled && isYoutubeUrl(text)) setUrl(text.trim());
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [visible]);

  const run = async (target: string) => {
    const id = ++requestId.current;
    setUrl(target);
    setNotice('');
    setQuiz(null);
    loggedQuiz.current = null;
    setLoading(true);
    try {
      const next = await createShortQuiz(target);
      if (id !== requestId.current) return;
      setQuiz(next);
    } catch (error) {
      if (id !== requestId.current) return;
      setNotice(error instanceof Error ? error.message : '퀴즈를 만들지 못했어요.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  const paste = async () => {
    try {
      const text = (await Clipboard.getStringAsync()).trim();
      if (!text) {
        setNotice('클립보드가 비어 있어요.');
        return;
      }
      setUrl(text);
      setNotice(isYoutubeUrl(text) ? '' : '유튜브 링크가 아니에요.');
    } catch {
      setNotice('클립보드를 읽지 못했어요.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} accessibilityLabel="퀴즈 닫기" />
        <View
          style={[
            styles.sheet,
            quiz ? { height: Math.round(height * 0.88) } : null,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}>
          <View style={styles.handle} />
          <Text style={styles.title}>쇼츠 퀵 퀴즈</Text>
          {quiz ? (
            <QuizBoard
              title={quiz.title}
              questions={quiz.questions}
              bookmarkKeys={bookmarkKeys}
              onToggleBookmark={(question) => toggleBookmark(question, quiz.title)}
              onGrade={(question, correct) => {
                if (!correct) rememberWrongAnswer(question, quiz.title);
              }}
              onFinished={() => {
                if (loggedQuiz.current === quiz) return;
                loggedQuiz.current = quiz;
                saveStudyLog({ title: quiz.title, videoId: quiz.videoId, questions: quiz.questions });
              }}
              reward="쇼츠 학습 완료! (+1 갓생)"
              fill
              finishLabel="학습 완료하고 스위치 끄기"
              onFinish={onFinish}
            />
          ) : (
            <View style={styles.form}>
              <Text style={styles.guide}>방금 본 쇼츠 링크로 일상표현 6문제 풀기</Text>
              <View style={styles.urlRow}>
                <TextInput
                  value={url}
                  onChangeText={setUrl}
                  placeholder="유튜브 쇼츠 링크"
                  placeholderTextColor="#71717A"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="url"
                  style={styles.input}
                />
                <Pressable accessibilityRole="button" onPress={() => void paste()} style={styles.paste}>
                  <Text style={styles.pasteLabel}>클립보드 붙여넣기</Text>
                </Pressable>
              </View>
              {notice ? <Text style={styles.notice}>{notice}</Text> : null}
              {loading ? (
                <View style={styles.loading}>
                  <ActivityIndicator color="#22C55E" size="large" />
                  <Text style={styles.loadingText}>쇼츠 속 일상표현 분석 중...</Text>
                </View>
              ) : (
                <>
                  <Pressable accessibilityRole="button" onPress={() => void run(url)} style={styles.primary}>
                    <Text style={styles.primaryLabel}>딸깍! 실전 퀴즈 만들기</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void run(SAMPLE_SHORT_URL)}
                    style={styles.secondary}>
                    <Text style={styles.secondaryLabel}>샘플 쇼츠로 테스트하기</Text>
                  </Pressable>
                </>
              )}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: '#101218',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: 'rgba(34,197,94,0.45)',
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 48,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#3F3F46',
    marginBottom: 14,
  },
  title: {
    fontFamily: FONT,
    fontSize: 28,
    color: '#ECFDF5',
    textAlign: 'center',
    marginBottom: 12,
  },
  guide: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 4,
  },
  form: {
    gap: 12,
    paddingBottom: 8,
  },
  urlRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'stretch',
  },
  input: {
    flex: 1,
    minHeight: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.45)',
    backgroundColor: '#0B0D11',
    color: '#ECFDF5',
    fontFamily: FONT,
    fontSize: 16,
    paddingHorizontal: 14,
  },
  paste: {
    width: 148,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3F3F46',
    backgroundColor: '#18181B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  pasteLabel: {
    fontFamily: FONT,
    color: '#E4E4E7',
    fontSize: 14,
    textAlign: 'center',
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
  secondary: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLabel: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 16,
  },
  notice: {
    fontFamily: FONT,
    color: '#FCA5A5',
    fontSize: 14,
  },
  loading: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 28,
  },
  loadingText: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 16,
    textAlign: 'center',
  },
});
