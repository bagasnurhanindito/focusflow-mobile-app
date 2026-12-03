import { FocusSession, Task } from "../types/focus";

const WEB_TASKS_KEY = "focusflow_tasks_v1";
const WEB_SESSIONS_KEY = "focusflow_sessions_v1";

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const storageService = {
  async init(): Promise<void> {
    // Mode Web menggunakan localStorage, tidak perlu inisialisasi tabel SQLite
  },

  async getTasks(): Promise<Task[]> {
    const raw = localStorage.getItem(WEB_TASKS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  async addTask(task: Task): Promise<void> {
    const current = await this.getTasks();
    localStorage.setItem(WEB_TASKS_KEY, JSON.stringify([task, ...current]));
  },

  async toggleTask(id: string, isCompleted: boolean): Promise<void> {
    const current = await this.getTasks();
    const updated = current.map((t) =>
      t.id === id ? { ...t, isCompleted } : t,
    );
    localStorage.setItem(WEB_TASKS_KEY, JSON.stringify(updated));
  },

  async incrementTaskPomodoro(id: string): Promise<void> {
    const current = await this.getTasks();
    const updated = current.map((t) =>
      t.id === id ? { ...t, completedPomodoros: t.completedPomodoros + 1 } : t,
    );
    localStorage.setItem(WEB_TASKS_KEY, JSON.stringify(updated));
  },

  async deleteTask(id: string): Promise<void> {
    const current = await this.getTasks();
    localStorage.setItem(
      WEB_TASKS_KEY,
      JSON.stringify(current.filter((t) => t.id !== id)),
    );
  },

  async getSessions(): Promise<FocusSession[]> {
    const raw = localStorage.getItem(WEB_SESSIONS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  async addSession(session: FocusSession): Promise<void> {
    const current = await this.getSessions();
    localStorage.setItem(
      WEB_SESSIONS_KEY,
      JSON.stringify([session, ...current]),
    );
  },
};
