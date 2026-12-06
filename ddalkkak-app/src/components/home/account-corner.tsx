import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AccountSheet } from '@/components/home/account-sheet';
import { MetalGear } from '@/components/home/metal-gear';
import { useAccount } from '@/lib/account';

const FONT = 'Jua_400Regular';

export function AccountCorner() {
  const insets = useSafeAreaInsets();
  const account = useAccount();
  const [open, setOpen] = useState(false);
  const loggedIn = Boolean(account.userId);

  return (
    <>
      <View style={[styles.row, { top: insets.top + 10 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={loggedIn ? `${account.nickname}님 계정` : '로그인 또는 가입'}
          onPress={() => setOpen(true)}
          style={[styles.badge, loggedIn && styles.badgeOn]}>
          <Text style={[styles.badgeLabel, loggedIn && styles.badgeLabelOn]} numberOfLines={1}>
            {loggedIn ? `[⚡ ${account.nickname}님]` : '[로그인 / 가입]'}
          </Text>
        </Pressable>
        <MetalGear onPress={() => setOpen(true)} />
      </View>
      <AccountSheet visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    right: 16,
    zIndex: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    maxWidth: 168,
    minHeight: 32,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#3F3F46',
    backgroundColor: '#1A1D26',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  badgeOn: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34,197,94,0.14)',
    shadowColor: '#22C55E',
    shadowOpacity: 0.45,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
  },
  badgeLabel: {
    fontFamily: FONT,
    color: '#E4E4E7',
    fontSize: 13,
  },
  badgeLabelOn: {
    color: '#4ADE80',
  },
});
