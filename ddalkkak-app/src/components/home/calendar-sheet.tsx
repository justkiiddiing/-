import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { StudySheet } from '@/components/home/study-sheet';
import { dateKey, useStudyState, type StudyLog } from '@/lib/study-store';

const FONT = 'Jua_400Regular';
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

function monthLabel(cursor: Date) {
  return `${cursor.getFullYear()}년 ${cursor.getMonth() + 1}월`;
}

function clock(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function glow(count: number) {
  if (count <= 0) return null;
  const level = Math.min(count, 4);
  return {
    backgroundColor: `rgba(34,197,94,${0.08 + level * 0.08})`,
    borderColor: `rgba(74,222,128,${0.35 + level * 0.16})`,
  };
}

export function CalendarSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { studyLogs } = useStudyState();
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(dateKey());
  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of studyLogs) {
      const [logYear, logMonth] = log.date.split('-').map(Number);
      if (logYear === year && logMonth === month + 1) map.set(log.date, (map.get(log.date) ?? 0) + 1);
    }
    return map;
  }, [studyLogs, year, month]);

  const now = new Date();
  const monthTotal = studyLogs.filter((log) => {
    const [logYear, logMonth] = log.date.split('-').map(Number);
    return logYear === now.getFullYear() && logMonth === now.getMonth() + 1;
  }).length;
  const firstWeekday = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = [...Array(firstWeekday).fill(null), ...Array.from({ length: lastDate }, (_, index) => index + 1)];
  while (cells.length % 7 !== 0) cells.push(null);

  const selectedLogs = studyLogs
    .filter((log) => log.date === selected)
    .sort((a, b) => b.studiedAt.localeCompare(a.studiedAt));
  const selectedCount = selectedLogs.length;

  return (
    <StudySheet visible={visible} title="캘린더" onClose={onClose}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.summary}>
          이번 달 쇼츠 {monthTotal}개 · +{monthTotal} 갓생
        </Text>
        <View style={styles.nav}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="이전 달"
            onPress={() => setCursor(new Date(year, month - 1, 1))}
            style={styles.navButton}>
            <Text style={styles.navLabel}>이전</Text>
          </Pressable>
          <Text style={styles.month}>{monthLabel(cursor)}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="다음 달"
            onPress={() => setCursor(new Date(year, month + 1, 1))}
            style={styles.navButton}>
            <Text style={styles.navLabel}>다음</Text>
          </Pressable>
        </View>
        <View style={styles.weekRow}>
          {WEEKDAYS.map((day) => (
            <Text key={day} style={styles.weekday}>
              {day}
            </Text>
          ))}
        </View>
        <View style={styles.grid}>
          {cells.map((day, index) => {
            if (!day) return <View key={`blank-${index}`} style={styles.cell} />;
            const key = dateKey(new Date(year, month, day));
            const count = counts.get(key) ?? 0;
            const active = key === selected;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                onPress={() => setSelected(key)}
                style={[styles.cell, glow(count), active && styles.cellSelected]}>
                <Text style={styles.day}>{day}</Text>
                {count > 0 ? (
                  <>
                    <Text style={styles.badge}>쇼츠 {count}개</Text>
                    <Text style={styles.badge}>+{count} 갓생</Text>
                  </>
                ) : null}
              </Pressable>
            );
          })}
        </View>
        <View style={styles.detail}>
          <Text style={styles.detailTitle}>{selected}</Text>
          {selectedCount > 0 ? (
            <>
              {selectedLogs.map((log) => (
                <LogLine key={log.id} log={log} />
              ))}
              <Text style={styles.detailScore}>
                총 {selectedCount}개 쇼츠 완료 · +{selectedCount} 갓생 달성!
              </Text>
            </>
          ) : (
            <Text style={styles.empty}>이 날은 아직 쇼츠 학습이 없어요.</Text>
          )}
        </View>
      </ScrollView>
    </StudySheet>
  );
}

function LogLine({ log }: { log: StudyLog }) {
  return (
    <View style={styles.log}>
      <Text style={styles.logTitle}>{log.title}</Text>
      <Text style={styles.logTime}>{clock(log.studiedAt)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    gap: 12,
    paddingBottom: 12,
  },
  summary: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 16,
    textAlign: 'center',
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    minWidth: 64,
    minHeight: 36,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#3F3F46',
    backgroundColor: '#1A1D26',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontFamily: FONT,
    color: '#E4E4E7',
    fontSize: 14,
  },
  month: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 20,
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: `${100 / 7}%`,
    minHeight: 78,
    borderWidth: 1,
    borderColor: '#27272A',
    borderRadius: 8,
    paddingHorizontal: 2,
    paddingVertical: 4,
    alignItems: 'center',
    gap: 2,
  },
  cellSelected: {
    borderColor: '#ECFDF5',
  },
  day: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 14,
  },
  badge: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 9,
    textAlign: 'center',
  },
  detail: {
    gap: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.35)',
    backgroundColor: '#0B0D11',
    padding: 14,
  },
  detailTitle: {
    fontFamily: FONT,
    color: '#E4E4E7',
    fontSize: 14,
  },
  log: {
    gap: 2,
  },
  logTitle: {
    fontFamily: FONT,
    color: '#ECFDF5',
    fontSize: 16,
  },
  logTime: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 13,
  },
  detailScore: {
    fontFamily: FONT,
    color: '#4ADE80',
    fontSize: 16,
  },
  empty: {
    fontFamily: FONT,
    color: '#A1A1AA',
    fontSize: 15,
  },
});
