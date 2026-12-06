import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

function projectUrl(value: string | undefined) {
  return (value ?? '').trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/$/, '');
}

const url = projectUrl(process.env.EXPO_PUBLIC_SUPABASE_URL);
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

const serverStorage = {
  getItem: async () => null,
  setItem: async () => {},
  removeItem: async () => {},
};

function canUseAsyncStorage() {
  if (typeof window !== 'undefined') return true;
  const os = process.env.EXPO_OS;
  return os === 'ios' || os === 'android';
}

const authStorage = {
  getItem: (key: string) => {
    if (!canUseAsyncStorage()) return serverStorage.getItem();
    return AsyncStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    if (!canUseAsyncStorage()) return serverStorage.setItem();
    return AsyncStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    if (!canUseAsyncStorage()) return serverStorage.removeItem();
    return AsyncStorage.removeItem(key);
  },
};

export const supabase = url && anonKey
  ? createClient(url, anonKey, {
      auth: {
        storage: authStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;
