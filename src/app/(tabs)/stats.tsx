import { CheckCircle2, Clock, Flame, Zap } from "lucide-react-native";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { ActivityHeatmap } from "../../components/ActivityHeatmap";
import { WeeklyChart } from "../../components/WeeklyChart";
import { getLocalDateKey } from "../../services/storage";
import { useFocusStore } from "../../store/useFocusStore";
import { FocusSession } from "../../types/focus";

function calculateCurrentStreak(sessions: FocusSession[]): number {
  const activeDates = new Set(
    sessions.filter((s) => s.durationMinutes > 0).map((s) => s.dateKey),
  );
  if (activeDates.size === 0) return 0;

  const cursor = new Date();
  const todayKey = getLocalDateKey(cursor);

  // Jika hari ini belum ada sesi, cek mulai dari kemarin agar streak tidak langsung putus
  if (!activeDates.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!activeDates.has(getLocalDateKey(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (activeDates.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export default function StatsScreen() {
  const { sessions, tasks } = useFocusStore();
  const todayKey = getLocalDateKey(new Date());

  const todayMinutes = sessions
    .filter((s) => s.dateKey === todayKey)
    .reduce((sum, item) => sum + item.durationMinutes, 0);

  const totalMinutes = sessions.reduce(
    (sum, item) => sum + item.durationMinutes,
    0,
  );
  const completedTasksCount = tasks.filter((t) => t.isCompleted).length;
  const currentStreak = calculateCurrentStreak(sessions);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Grid 2x2 Metrik Utama */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Clock color="#818CF8" size={20} />
            <Text style={styles.metricValue}>{todayMinutes} mnt</Text>
            <Text style={styles.metricLabel}>Fokus Hari Ini</Text>
          </View>

          <View style={styles.metricCard}>
            <Zap color="#F59E0B" size={20} />
            <Text style={styles.metricValue}>{currentStreak} Hari</Text>
            <Text style={styles.metricLabel}>Current Streak</Text>
          </View>

          <View style={styles.metricCard}>
            <Flame color="#EC4899" size={20} />
            <Text style={styles.metricValue}>{totalMinutes} mnt</Text>
            <Text style={styles.metricLabel}>Total Akumulasi</Text>
          </View>

          <View style={styles.metricCard}>
            <CheckCircle2 color="#10B981" size={20} />
            <Text style={styles.metricValue}>{completedTasksCount}</Text>
            <Text style={styles.metricLabel}>Tugas Selesai</Text>
          </View>
        </View>

        {/* Grafik Batang 7 Hari Terakhir */}
        <WeeklyChart sessions={sessions} />

        {/* Matriks Activity Heatmap */}
        <ActivityHeatmap sessions={sessions} />

        {/* Riwayat Sesi Terbaru */}
        <Text style={styles.sectionTitle}>
          Riwayat Sesi Terbaru ({sessions.length})
        </Text>
        {sessions.slice(0, 10).map((session) => (
          <View key={session.id} style={styles.sessionCard}>
            <View style={styles.sessionInfo}>
              <Text style={styles.sessionTitle}>{session.taskTitle}</Text>
              <Text style={styles.sessionDate}>{session.dateKey}</Text>
            </View>
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>
                +{session.durationMinutes} mnt
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0F19" },
  scrollContent: { padding: 20, gap: 14 },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metricCard: {
    width: "48.3%",
    backgroundColor: "#151C2C",
    borderWidth: 1,
    borderColor: "#232D42",
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  metricValue: {
    color: "#F8FAFC",
    fontSize: 20,
    fontWeight: "700",
    marginTop: 4,
  },
  metricLabel: { color: "#94A3B8", fontSize: 12 },
  sectionTitle: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 6,
  },
  sessionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#151C2C",
    borderWidth: 1,
    borderColor: "#232D42",
    borderRadius: 14,
    padding: 14,
  },
  sessionInfo: { flex: 1 },
  sessionTitle: { color: "#F8FAFC", fontSize: 14, fontWeight: "600" },
  sessionDate: { color: "#64748B", fontSize: 12, marginTop: 2 },
  durationBadge: {
    backgroundColor: "#1E1B4B",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  durationText: { color: "#A5B4FC", fontSize: 12, fontWeight: "700" },
});
