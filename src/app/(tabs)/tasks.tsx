import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import {
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { useFocusStore } from "../../store/useFocusStore";
import { TaskCategory } from "../../types/focus";

const CATEGORIES: TaskCategory[] = ["Koding", "Belajar", "Kerja", "Lainnya"];

export default function TasksScreen() {
  const {
    tasks,
    activeTaskId,
    presets,
    selectedPreset,
    setActiveTask,
    setSelectedPreset,
    createTask,
    toggleTaskStatus,
    removeTask,
  } = useFocusStore();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TaskCategory>("Koding");
  const [targetPomodoros, setTargetPomodoros] = useState(2);

  const handleAddTask = async () => {
    if (!title.trim()) return;
    await createTask(title, category, targetPomodoros);
    setTitle("");
    setTargetPomodoros(2);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Bagian Preset Timer */}
        <Text style={styles.sectionTitle}>Preset Durasi Timer</Text>
        <View style={styles.presetRow}>
          {presets.map((preset) => {
            const active = selectedPreset.id === preset.id;
            return (
              <Pressable
                key={preset.id}
                onPress={() => setSelectedPreset(preset)}
                style={[styles.presetCard, active && styles.presetCardActive]}
              >
                <Text
                  style={[
                    styles.presetLabel,
                    active && styles.presetLabelActive,
                  ]}
                >
                  {preset.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Form Tambah Tugas Baru */}
        <Text style={styles.sectionTitle}>Tambah Target Tugas</Text>
        <View style={styles.formCard}>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Selesaikan API Backend..."
            placeholderTextColor="#64748B"
            value={title}
            onChangeText={setTitle}
          />

          <View style={styles.categoryRow}>
            {CATEGORIES.map((cat) => {
              const selected = category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[styles.catChip, selected && styles.catChipActive]}
                >
                  <Text
                    style={[styles.catText, selected && styles.catTextActive]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.formFooter}>
            <View style={styles.stepper}>
              <Text style={styles.stepperLabel}>Target Sesi:</Text>
              {[1, 2, 4, 6].map((num) => (
                <Pressable
                  key={num}
                  onPress={() => setTargetPomodoros(num)}
                  style={[
                    styles.numBtn,
                    targetPomodoros === num && styles.numBtnActive,
                  ]}
                >
                  <Text style={styles.numText}>{num}</Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={styles.addBtn} onPress={handleAddTask}>
              <Plus color="#FFFFFF" size={18} />
              <Text style={styles.addBtnText}>Tambah</Text>
            </Pressable>
          </View>
        </View>

        {/* Daftar Tugas */}
        <Text style={styles.sectionTitle}>
          Daftar Tugas ({tasks.length}) — Ketuk untuk Fokus
        </Text>
        {tasks.map((task) => {
          const isActive = task.id === activeTaskId;
          return (
            <Pressable
              key={task.id}
              onPress={() => setActiveTask(task.id)}
              style={[styles.taskItem, isActive && styles.taskItemActive]}
            >
              <Pressable onPress={() => toggleTaskStatus(task.id)}>
                {task.isCompleted ? (
                  <CheckCircle2 color="#10B981" size={22} />
                ) : (
                  <Circle color="#64748B" size={22} />
                )}
              </Pressable>

              <View style={styles.taskContent}>
                <Text
                  style={[
                    styles.taskTitle,
                    task.isCompleted && styles.taskTitleCompleted,
                  ]}
                >
                  {task.title}
                </Text>
                <Text style={styles.taskMeta}>
                  {task.category} • {task.completedPomodoros}/
                  {task.targetPomodoros} Sesi
                  {isActive ? " • Aktif" : ""}
                </Text>
              </View>

              <Pressable onPress={() => removeTask(task.id)}>
                <Trash2 color="#EF4444" size={18} />
              </Pressable>
            </Pressable>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0B0F19" },
  scrollContent: { padding: 20, gap: 14 },
  sectionTitle: {
    color: "#94A3B8",
    fontSize: 13,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginTop: 6,
  },
  presetRow: { flexDirection: "row", gap: 8 },
  presetCard: {
    flex: 1,
    backgroundColor: "#151C2C",
    borderWidth: 1,
    borderColor: "#232D42",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  presetCardActive: {
    borderColor: "#6366F1",
    backgroundColor: "#1E1B4B",
  },
  presetLabel: { color: "#94A3B8", fontSize: 12, fontWeight: "600" },
  presetLabelActive: { color: "#A5B4FC" },
  formCard: {
    backgroundColor: "#151C2C",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#232D42",
    gap: 12,
  },
  input: {
    backgroundColor: "#0B0F19",
    borderWidth: 1,
    borderColor: "#232D42",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: "#F8FAFC",
    fontSize: 14,
  },
  categoryRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#0B0F19",
    borderWidth: 1,
    borderColor: "#232D42",
  },
  catChipActive: { backgroundColor: "#6366F1", borderColor: "#6366F1" },
  catText: { color: "#94A3B8", fontSize: 12, fontWeight: "600" },
  catTextActive: { color: "#FFFFFF" },
  formFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepper: { flexDirection: "row", alignItems: "center", gap: 6 },
  stepperLabel: { color: "#94A3B8", fontSize: 12 },
  numBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: "#0B0F19",
    alignItems: "center",
    justifyContent: "center",
  },
  numBtnActive: { backgroundColor: "#6366F1" },
  numText: { color: "#F8FAFC", fontSize: 12, fontWeight: "700" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6366F1",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  addBtnText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  taskItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#151C2C",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#232D42",
    gap: 12,
  },
  taskItemActive: { borderColor: "#6366F1", backgroundColor: "#171E36" },
  taskContent: { flex: 1 },
  taskTitle: { color: "#F8FAFC", fontSize: 14, fontWeight: "600" },
  taskTitleCompleted: { textDecorationLine: "line-through", color: "#64748B" },
  taskMeta: { color: "#94A3B8", fontSize: 12, marginTop: 2 },
});
