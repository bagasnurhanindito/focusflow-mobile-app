import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import {
    CheckCircle,
    CloudRain,
    Pause,
    Play,
    RotateCcw,
    Target,
    VolumeX,
    Wind,
} from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
    AppState,
    AppStateStatus,
    Platform,
    Pressable,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { CircularTimer } from "../../components/CircularTimer";
import { AmbientType, soundService } from "../../services/soundService";
import { useFocusStore } from "../../store/useFocusStore";
import { TimerMode } from "../../types/focus";

export default function TimerScreen() {
  const { tasks, activeTaskId, selectedPreset, recordCompletedSession } =
    useFocusStore();
  const activeTask = tasks.find((t) => t.id === activeTaskId);

  const [mode, setMode] = useState<TimerMode>("focus");
  const [isRunning, setIsRunning] = useState(false);
  const [ambient, setAmbient] = useState<AmbientType>("none");

  const getDurationMinutes = useCallback(
    (targetMode: TimerMode) => {
      if (targetMode === "focus") return selectedPreset.focusMinutes;
      if (targetMode === "shortBreak") return selectedPreset.shortBreakMinutes;
      return selectedPreset.longBreakMinutes;
    },
    [selectedPreset],
  );

  const totalSeconds = getDurationMinutes(mode) * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);

  const endTimeRef = useRef<number | null>(null);

  useEffect(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsLeft(getDurationMinutes(mode) * 60);
  }, [mode, getDurationMinutes]);

  // Jaga layar tetap menyala khusus perangkat mobile (Android/iOS)
  useEffect(() => {
    if (Platform.OS === "web") return;

    const manageKeepAwake = async () => {
      try {
        if (isRunning) {
          await activateKeepAwakeAsync("focus-timer");
        } else {
          await deactivateKeepAwake("focus-timer");
        }
      } catch {
        // Abaikan jika perangkat tidak mendukung wake lock
      }
    };

    manageKeepAwake();

    return () => {
      try {
        deactivateKeepAwake("focus-timer");
      } catch {
        // Abaikan saat komponen ditutup
      }
    };
  }, [isRunning]);

  // Kontrol suara latar saat pilihan audio atau status timer berubah
  useEffect(() => {
    if (isRunning && ambient !== "none") {
      soundService.playAmbient(ambient);
    } else {
      soundService.stopAmbient();
    }
    return () => {
      soundService.stopAmbient();
    };
  }, [isRunning, ambient]);

  const handleSessionFinished = useCallback(async () => {
    setIsRunning(false);
    endTimeRef.current = null;
    soundService.stopAmbient();
    soundService.playCompletionChime();
    await soundService.triggerSuccessHaptic();

    if (mode === "focus") {
      await recordCompletedSession(selectedPreset.focusMinutes);
    }
    setSecondsLeft(getDurationMinutes(mode) * 60);
  }, [
    mode,
    selectedPreset.focusMinutes,
    recordCompletedSession,
    getDurationMinutes,
  ]);

  const syncRemainingTime = useCallback(() => {
    if (!endTimeRef.current) return;
    const diffMs = endTimeRef.current - Date.now();
    const remaining = Math.max(0, Math.ceil(diffMs / 1000));
    setSecondsLeft(remaining);

    if (remaining <= 0) {
      handleSessionFinished();
    }
  }, [handleSessionFinished]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(syncRemainingTime, 250);
    return () => clearInterval(interval);
  }, [isRunning, syncRemainingTime]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      (nextState: AppStateStatus) => {
        if (nextState === "active" && isRunning) {
          syncRemainingTime();
        }
      },
    );
    return () => subscription.remove();
  }, [isRunning, syncRemainingTime]);

  const handleToggleStart = async () => {
    await soundService.triggerTapHaptic();
    if (!isRunning) {
      endTimeRef.current = Date.now() + secondsLeft * 1000;
      setIsRunning(true);
    } else {
      syncRemainingTime();
      endTimeRef.current = null;
      setIsRunning(false);
    }
  };

  const handleReset = async () => {
    await soundService.triggerTapHaptic();
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsLeft(totalSeconds);
  };

  const handleQuickComplete = async () => {
    if (mode !== "focus") return;
    await handleSessionFinished();
  };

  const handleSelectMode = async (newMode: TimerMode) => {
    await soundService.triggerTapHaptic();
    setMode(newMode);
  };

  const handleSelectAmbient = async (type: AmbientType) => {
    await soundService.triggerTapHaptic();
    setAmbient(type);
  };

  const accentColor = mode === "focus" ? "#6366F1" : "#10B981";
  const modeLabel =
    mode === "focus"
      ? "Sesi Fokus"
      : mode === "shortBreak"
        ? "Istirahat Pendek"
        : "Istirahat Panjang";

  return (
    <SafeAreaView style={styles.container}>
      {/* Pilihan Mode */}
      <View style={styles.modeSelector}>
        {(
          [
            { key: "focus", label: "Fokus" },
            { key: "shortBreak", label: "Istirahat" },
            { key: "longBreak", label: "Panjang" },
          ] as { key: TimerMode; label: string }[]
        ).map((item) => {
          const active = mode === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => handleSelectMode(item.key)}
              style={[
                styles.modePill,
                active && { backgroundColor: accentColor },
              ]}
            >
              <Text
                style={[
                  styles.modePillText,
                  active && styles.modePillTextActive,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Kartu Tugas Aktif */}
      <View style={styles.taskCard}>
        <Target color="#818CF8" size={20} />
        <View style={styles.taskInfo}>
          <Text style={styles.taskCaption}>
            TARGET SAAT INI ({selectedPreset.label})
          </Text>
          <Text style={styles.taskTitle} numberOfLines={1}>
            {activeTask ? activeTask.title : "Sesi Fokus Bebas"}
          </Text>
        </View>
        {activeTask && (
          <Text style={styles.pomodoroBadge}>
            {activeTask.completedPomodoros}/{activeTask.targetPomodoros}
          </Text>
        )}
      </View>

      {/* Komponen Timer Melingkar */}
      <CircularTimer
        secondsLeft={secondsLeft}
        totalSeconds={totalSeconds}
        accentColor={accentColor}
        modeLabel={modeLabel}
      />

      {/* Pemilih Suara Latar (Ambient Sound) */}
      <View style={styles.ambientContainer}>
        <Text style={styles.ambientLabel}>Suara Latar Fokus</Text>
        <View style={styles.ambientRow}>
          <Pressable
            onPress={() => handleSelectAmbient("none")}
            style={[
              styles.ambientChip,
              ambient === "none" && styles.ambientChipActive,
            ]}
          >
            <VolumeX
              color={ambient === "none" ? "#FFFFFF" : "#94A3B8"}
              size={15}
            />
            <Text
              style={[
                styles.ambientChipText,
                ambient === "none" && styles.ambientChipTextActive,
              ]}
            >
              Senyap
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handleSelectAmbient("rain")}
            style={[
              styles.ambientChip,
              ambient === "rain" && styles.ambientChipActive,
            ]}
          >
            <CloudRain
              color={ambient === "rain" ? "#FFFFFF" : "#94A3B8"}
              size={15}
            />
            <Text
              style={[
                styles.ambientChipText,
                ambient === "rain" && styles.ambientChipTextActive,
              ]}
            >
              Hujan
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handleSelectAmbient("whitenoise")}
            style={[
              styles.ambientChip,
              ambient === "whitenoise" && styles.ambientChipActive,
            ]}
          >
            <Wind
              color={ambient === "whitenoise" ? "#FFFFFF" : "#94A3B8"}
              size={15}
            />
            <Text
              style={[
                styles.ambientChipText,
                ambient === "whitenoise" && styles.ambientChipTextActive,
              ]}
            >
              White Noise
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Tombol Kontrol Utama */}
      <View style={styles.controlsRow}>
        <Pressable style={styles.secondaryButton} onPress={handleReset}>
          <RotateCcw color="#94A3B8" size={22} />
        </Pressable>

        <Pressable
          style={[styles.primaryButton, { backgroundColor: accentColor }]}
          onPress={handleToggleStart}
        >
          {isRunning ? (
            <Pause color="#FFFFFF" size={28} />
          ) : (
            <Play color="#FFFFFF" size={28} />
          )}
          <Text style={styles.primaryButtonText}>
            {isRunning ? "Jeda" : "Mulai"}
          </Text>
        </Pressable>

        {mode === "focus" && (
          <Pressable
            style={styles.secondaryButton}
            onPress={handleQuickComplete}
            accessibilityLabel="Selesaikan sesi sekarang"
          >
            <CheckCircle color="#10B981" size={22} />
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0F19",
    paddingHorizontal: 20,
    justifyContent: "space-between",
    paddingVertical: 14,
  },
  modeSelector: {
    flexDirection: "row",
    backgroundColor: "#151C2C",
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: "#232D42",
  },
  modePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },
  modePillText: {
    color: "#94A3B8",
    fontWeight: "600",
    fontSize: 13,
  },
  modePillTextActive: {
    color: "#FFFFFF",
  },
  taskCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#151C2C",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#232D42",
    gap: 12,
  },
  taskInfo: {
    flex: 1,
  },
  taskCaption: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  taskTitle: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 2,
  },
  pomodoroBadge: {
    backgroundColor: "#1E293B",
    color: "#818CF8",
    fontWeight: "700",
    fontSize: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ambientContainer: {
    alignItems: "center",
    gap: 8,
  },
  ambientLabel: {
    color: "#64748B",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  ambientRow: {
    flexDirection: "row",
    gap: 8,
  },
  ambientChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#151C2C",
    borderWidth: 1,
    borderColor: "#232D42",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  ambientChipActive: {
    backgroundColor: "#312E81",
    borderColor: "#6366F1",
  },
  ambientChipText: {
    color: "#94A3B8",
    fontSize: 12,
    fontWeight: "600",
  },
  ambientChipTextActive: {
    color: "#FFFFFF",
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 18,
    marginBottom: 8,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 34,
    paddingVertical: 15,
    borderRadius: 999,
    gap: 10,
  },
  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  secondaryButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#151C2C",
    borderWidth: 1,
    borderColor: "#232D42",
    alignItems: "center",
    justifyContent: "center",
  },
});
