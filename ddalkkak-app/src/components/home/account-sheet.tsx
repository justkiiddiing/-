import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';

import { StudySheet } from '@/components/home/study-sheet';
import { pushProgress, signInWithEmail, signOutAccount, signUpWithEmail, useAccount } from '@/lib/account';
import { useStudyState } from '@/lib/study-store';

const FONT = 'Jua_400Regular';

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function AccountSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const account = useAccount();
  const study = useStudyState();
  const [mode, setMode] = useState<'login' | 'join'>('login');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const loggedIn = Boolean(account.userId);
  const shorts = study.studyLogs.length;

  useEffect(() => {
    setErrorMessage('');
  }, [visible]);

  const submit = async () => {
    if (!email.trim()) {
      setErrorMessage('이메일을 입력해 주세요.');
      return;
    }
    if (!validEmail(email)) {
      setErrorMessage('이메일 형식을 다시 확인해 주세요.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('비밀번호는 6자 이상으로 입력해 주세요.');
      return;
    }
    if (mode === 'join' && !nickname.trim()) {
      setErrorMessage('닉네임을 입력해 주세요.');
      return;
    }
    setBusy(true);
    setErrorMessage('');
    const error = mode === 'join' ? await signUpWithEmail(nickname, email, password) : await signInWithEmail(email, password);
    setBusy(false);
    if (error) {
      setErrorMessage(error);
      return;
    }
    setPassword('');
    if (mode === 'login') onClose();
  };

  return (
    <StudySheet visible={visible} title="계정 및 설정" onClose={onClose}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {loggedIn ? (
          <>
            <View style={styles.card}>
              <Text style={styles.name}>{account.nickname}님</Text>
              <Text style={styles.email}>{account.email}</Text>
              <Text style={styles.score}>
                쇼츠 {shorts}개 · +{shorts} 갓생
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
                setBusy(true);
                void pushProgress().then((error) => {
                  setBusy(false);
                  setErrorMessage(error ?? '클라우드에 학습 기록을 저장했어요.');
                });
              }}
              style={styles.primary}>
              <Text style={styles.primaryLabel}>☁️ 지금 클라우드 동기화</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                void signOutAccount();
                setErrorMessage('');
              }}
              style={styles.secondary}>
              <Text style={styles.secondaryLabel}>로그아웃</Text>
            </Pressable>
          </>
        ) : (
          <>
            <View style={styles.tabs}>
              <Tab
                label="로그인"
                active={mode === 'login'}
                onPress={() => {
                  setMode('login');
                  setErrorMessage('');
                }}
              />
              <Tab
                label="회원가입"
                active={mode === 'join'}
                onPress={() => {
                  setMode('join');
                  setErrorMessage('');
                }}
              />
            </View>
            {mode === 'join' ? (
              <TextInput
                value={nickname}
                onChangeText={(value) => {
                  setNickname(value);
                  setErrorMessage('');
                }}
                placeholder="닉네임 (예: 갓생러)"
                placeholderTextColor="#71717A"
                style={styles.input}
              />
            ) : null}
            <TextInput
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setErrorMessage('');
              }}
              placeholder="이메일"
              placeholderTextColor="#71717A"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              style={styles.input}
            />
            <TextInput
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setErrorMessage('');
              }}
              placeholder="비밀번호 (6자 이상)"
              placeholderTextColor="#71717A"
              secureTextEntry
              style={styles.input}
            />
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
                void submit();
              }}
              style={styles.primary}>
              <Text style={styles.primaryLabel}>{mode === 'join' ? '회원가입 완료하기' : '로그인'}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.secondary}>
              <Text style={styles.secondaryLabel}>로그인 없이 게스트로 계속하기</Text>
            </Pressable>
          </>
        )}
        {errorMessage !== '' && <Text style={styles.notice}>{errorMessage}</Text>}
      </ScrollView>
    </StudySheet>
  );
}

function Tab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.tab, active && styles.tabOn]}>
      <Text style={[styles.tabLabel, active && styles.tabLabelOn]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 12,
    paddingBottom: 16,
  },
  tabs: {
    flexDirection: 'row',
    gap: 8,
  },
  tab: {
    flex: 1,
    minHeight: 42,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#3F3F46',
    backgroundColor: '#1A1D26',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabOn: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34,197,94,0.16)',
  },
  tabLabel: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 15,
  },
  tabLabelOn: {
    color: '#4ADE80',
  },
  input: {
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
  primary: {
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  primaryLabel: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 18,
    textAlign: 'center',
  },
  secondary: {
    minHeight: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#3F3F46',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  secondaryLabel: {
    fontFamily: FONT,
    color: '#E4E4E7',
    fontSize: 15,
    textAlign: 'center',
  },
  notice: {
    fontFamily: FONT,
    color: '#FDE68A',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    gap: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.4)',
    backgroundColor: '#0B0D11',
    padding: 16,
  },
  name: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 24,
  },
  email: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 14,
  },
  score: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 16,
  },
});
