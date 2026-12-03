import { create } from "zustand";
import { getLocalDateKey, storageService } from "../services/storage";
import { FocusSession, Task, TaskCategory, TimerPreset } from "../types/focus";

export const DEFAULT_PRESETS: TimerPreset[] = [
  {
    id: "classic",
    label: "Klasik (25/5)",
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
  },
  {
    id: "deep",
    label: "Deep Work (50/10)",
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
  },
  {
    id: "quick",
    label: "Sesi Singkat (15/3)",
    focusMinutes: 15,
    shortBreakMinutes: 3,
    longBreakMinutes: 10,
  },
];

interface FocusState {
  tasks: Task[];
  sessions: FocusSession[];
  activeTaskId: string | null;
  presets: TimerPreset[];
  selectedPreset: TimerPreset;
  isInitialized: boolean;

  initializeData: () => Promise<void>;
  setActiveTask: (taskId: string | null) => void;
  setSelectedPreset: (preset: TimerPreset) => void;
  createTask: (
    title: string,
    category: TaskCategory,
    targetPomodoros: number,
  ) => Promise<void>;
  toggleTaskStatus: (taskId: string) => Promise<void>;
  removeTask: (taskId: string) => Promise<void>;
  recordCompletedSession: (durationMinutes: number) => Promise<void>;
}

export const useFocusStore = create<FocusState>((set, get) => ({
  tasks: [],
  sessions: [],
  activeTaskId: null,
  presets: DEFAULT_PRESETS,
  selectedPreset: DEFAULT_PRESETS[0],
  isInitialized: false,

  initializeData: async () => {
    if (get().isInitialized) return;

    await storageService.init();
    let tasks = await storageService.getTasks();
    let sessions = await storageService.getSessions();

    // Isi data contoh awal jika aplikasi baru pertama kali dijalankan
    if (tasks.length === 0 && sessions.length === 0) {
      const sampleTasks: Task[] = [
        {
          id: "task-1",
          title: "Membangun UI Aplikasi FocusFlow",
          category: "Koding",
          targetPomodoros: 4,
          completedPomodoros: 2,
          isCompleted: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: "task-2",
          title: "Latihan Kueri SQL & Agregasi Data",
          category: "Belajar",
          targetPomodoros: 2,
          completedPomodoros: 1,
          isCompleted: false,
          createdAt: new Date().toISOString(),
        },
      ];

      for (const item of sampleTasks) {
        await storageService.addTask(item);
      }

      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);

      const sampleSessions: FocusSession[] = [
        {
          id: "sess-1",
          taskId: "task-1",
          taskTitle: "Membangun UI Aplikasi FocusFlow",
          durationMinutes: 50,
          completedAt: today.toISOString(),
          dateKey: getLocalDateKey(today),
        },
        {
          id: "sess-2",
          taskId: "task-2",
          taskTitle: "Latihan Kueri SQL & Agregasi Data",
          durationMinutes: 25,
          completedAt: yesterday.toISOString(),
          dateKey: getLocalDateKey(yesterday),
        },
      ];

      for (const sess of sampleSessions) {
        await storageService.addSession(sess);
      }

      tasks = await storageService.getTasks();
      sessions = await storageService.getSessions();
    }

    const firstUnfinished = tasks.find((t) => !t.isCompleted);
    set({
      tasks,
      sessions,
      activeTaskId: firstUnfinished ? firstUnfinished.id : null,
      isInitialized: true,
    });
  },

  setActiveTask: (taskId) => set({ activeTaskId: taskId }),

  setSelectedPreset: (preset) => set({ selectedPreset: preset }),

  createTask: async (title, category, targetPomodoros) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: title.trim(),
      category,
      targetPomodoros,
      completedPomodoros: 0,
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };

    await storageService.addTask(newTask);
    const updatedTasks = await storageService.getTasks();
    set((state) => ({
      tasks: updatedTasks,
      activeTaskId: state.activeTaskId ?? newTask.id,
    }));
  },

  toggleTaskStatus: async (taskId) => {
    const target = get().tasks.find((t) => t.id === taskId);
    if (!target) return;

    await storageService.toggleTask(taskId, !target.isCompleted);
    const updatedTasks = await storageService.getTasks();
    set({ tasks: updatedTasks });
  },

  removeTask: async (taskId) => {
    await storageService.deleteTask(taskId);
    const updatedTasks = await storageService.getTasks();
    set((state) => ({
      tasks: updatedTasks,
      activeTaskId: state.activeTaskId === taskId ? null : state.activeTaskId,
    }));
  },

  recordCompletedSession: async (durationMinutes) => {
    const { activeTaskId, tasks } = get();
    const activeTask = tasks.find((t) => t.id === activeTaskId);

    const newSession: FocusSession = {
      id: `sess-${Date.now()}`,
      taskId: activeTask ? activeTask.id : null,
      taskTitle: activeTask ? activeTask.title : "Sesi Fokus Bebas",
      durationMinutes,
      completedAt: new Date().toISOString(),
      dateKey: getLocalDateKey(new Date()),
    };

    await storageService.addSession(newSession);

    if (activeTask) {
      await storageService.incrementTaskPomodoro(activeTask.id);
    }

    const [updatedTasks, updatedSessions] = await Promise.all([
      storageService.getTasks(),
      storageService.getSessions(),
    ]);

    set({
      tasks: updatedTasks,
      sessions: updatedSessions,
    });
  },
}));
