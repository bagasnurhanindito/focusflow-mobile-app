export type TimerMode = "focus" | "shortBreak" | "longBreak";

export type TaskCategory = "Belajar" | "Koding" | "Kerja" | "Lainnya";

export interface TimerPreset {
  id: string;
  label: string;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
}

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  targetPomodoros: number;
  completedPomodoros: number;
  isCompleted: boolean;
  createdAt: string;
}

export interface FocusSession {
  id: string;
  taskId: string | null;
  taskTitle: string;
  durationMinutes: number;
  completedAt: string; // Format ISO timestamp
  dateKey: string; // Format YYYY-MM-DD (waktu lokal untuk heatmap)
}
