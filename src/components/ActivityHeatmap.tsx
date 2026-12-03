import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { getLocalDateKey } from "../services/storage";
import { FocusSession } from "../types/focus";

interface ActivityHeatmapProps {
  sessions: FocusSession[];
}

const WEEKS_COUNT = 14;

function getHeatColor(minutes: number): string {
  if (minutes <= 0) return "#1E293B";
  if (minutes <= 25) return "#312E81";
  if (minutes <= 50) return "#4338CA";
  if (minutes <= 99) return "#6366F1";
  return "#A5B4FC";
}

export function ActivityHeatmap({ sessions }: ActivityHeatmapProps) {
  const today = new Date();
  const todayKey = getLocalDateKey(today);

  const minutesByDate = new Map<string, number>();
  for (const s of sessions) {
    minutesByDate.set(
      s.dateKey,
      (minutesByDate.get(s.dateKey) ?? 0) + s.durationMinutes,
    );
  }

  const [selectedInfo, setSelectedInfo] = useState<string>(
    `Hari ini (${todayKey}): ${minutesByDate.get(todayKey) ?? 0} menit`,
  );

  // Sejajarkan kolom terakhir dengan hari Sabtu minggu ini
  const endOfWeek = new Date(today);
  endOfWeek.setDate(today.getDate() + (6 - today.getDay()));

  const startDate = new Date(endOfWeek);
  startDate.setDate(endOfWeek.getDate() - (WEEKS_COUNT * 7 - 1));

  const weeks = Array.from({ length: WEEKS_COUNT }, (_, weekIdx) =>
    Array.from({ length: 7 }, (_, dayIdx) => {
      const cellDate = new Date(startDate);
      cellDate.setDate(startDate.getDate() + weekIdx * 7 + dayIdx);
      const dateKey = getLocalDateKey(cellDate);
      const minutes = minutesByDate.get(dateKey) ?? 0;
      const isFuture = dateKey > todayKey;

      return { dateKey, minutes, isFuture };
    }),
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Heatmap Konsistensi (14 Minggu)</Text>
        <Text style={styles.selectedText}>{selectedInfo}</Text>
      </View>

      <View style={styles.gridRow}>
        {weeks.map((week, wIdx) => (
          <View key={wIdx} style={styles.weekColumn}>
            {week.map((day) => {
              if (day.isFuture) {
                return (
                  <View
                    key={day.dateKey}
                    style={[styles.cell, styles.futureCell]}
                  />
                );
              }
              return (
                <Pressable
                  key={day.dateKey}
                  onPress={() =>
                    setSelectedInfo(
                      `${day.dateKey}: ${day.minutes} menit fokus`,
                    )
                  }
                  style={[
                    styles.cell,
                    { backgroundColor: getHeatColor(day.minutes) },
                    day.dateKey === todayKey && styles.todayCell,
                  ]}
                />
              );
            })}
          </View>
        ))}
      </View>

      {/* Legenda Intensitas */}
      <View style={styles.legendRow}>
        <Text style={styles.legendText}>Sedikit</Text>
        {["#1E293B", "#312E81", "#4338CA", "#6366F1", "#A5B4FC"].map(
          (color) => (
            <View
              key={color}
              style={[styles.legendBox, { backgroundColor: color }]}
            />
          ),
        )}
        <Text style={styles.legendText}>Intensif</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#151C2C",
    borderWidth: 1,
    borderColor: "#232D42",
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  header: {
    gap: 4,
  },
  title: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "700",
  },
  selectedText: {
    color: "#818CF8",
    fontSize: 12,
    fontWeight: "600",
  },
  gridRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  weekColumn: {
    gap: 4,
  },
  cell: {
    width: 15,
    height: 15,
    borderRadius: 4,
  },
  futureCell: {
    opacity: 0,
  },
  todayCell: {
    borderWidth: 1.5,
    borderColor: "#F8FAFC",
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 5,
  },
  legendText: {
    color: "#64748B",
    fontSize: 11,
  },
  legendBox: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
});
