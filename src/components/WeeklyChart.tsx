import { StyleSheet, Text, View } from "react-native";
import { getLocalDateKey } from "../services/storage";
import { FocusSession } from "../types/focus";

interface WeeklyChartProps {
  sessions: FocusSession[];
}

const DAY_NAMES = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export function WeeklyChart({ sessions }: WeeklyChartProps) {
  const today = new Date();
  const todayKey = getLocalDateKey(today);

  // Agregasi menit fokus per tanggal
  const minutesByDate = new Map<string, number>();
  for (const s of sessions) {
    minutesByDate.set(
      s.dateKey,
      (minutesByDate.get(s.dateKey) ?? 0) + s.durationMinutes,
    );
  }

  // Susun data 7 hari terakhir (H-6 sampai hari ini)
  const days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - idx));
    const dateKey = getLocalDateKey(d);
    const minutes = minutesByDate.get(dateKey) ?? 0;
    return {
      dateKey,
      dayLabel: DAY_NAMES[d.getDay()],
      minutes,
      isToday: dateKey === todayKey,
    };
  });

  const maxMinutes = Math.max(...days.map((d) => d.minutes), 60);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>Aktivitas 7 Hari Terakhir</Text>
        <Text style={styles.subtitle}>Dalam menit</Text>
      </View>

      <View style={styles.chartArea}>
        {days.map((item) => {
          const heightPercent = Math.max(
            6,
            Math.round((item.minutes / maxMinutes) * 100),
          );
          return (
            <View key={item.dateKey} style={styles.barColumn}>
              <Text style={styles.barValue}>
                {item.minutes > 0 ? item.minutes : ""}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      height: `${heightPercent}%`,
                      backgroundColor: item.isToday
                        ? "#6366F1"
                        : item.minutes > 0
                          ? "#4338CA"
                          : "#1E293B",
                    },
                  ]}
                />
              </View>
              <Text
                style={[styles.dayLabel, item.isToday && styles.dayLabelToday]}
              >
                {item.dayLabel}
              </Text>
            </View>
          );
        })}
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
    gap: 14,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "700",
  },
  subtitle: {
    color: "#64748B",
    fontSize: 12,
  },
  chartArea: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 130,
    paddingTop: 16,
  },
  barColumn: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  barValue: {
    color: "#94A3B8",
    fontSize: 10,
    fontWeight: "600",
    height: 14,
  },
  barTrack: {
    width: 22,
    height: 82,
    backgroundColor: "#0B0F19",
    borderRadius: 8,
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  barFill: {
    width: "100%",
    borderRadius: 8,
  },
  dayLabel: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "600",
  },
  dayLabelToday: {
    color: "#818CF8",
    fontWeight: "700",
  },
});
