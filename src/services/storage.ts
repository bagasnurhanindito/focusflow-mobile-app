import * as SQLite from "expo-sqlite";
import { FocusSession, Task } from "../types/focus";

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

async function getNativeDatabase() {
  return await SQLite.openDatabaseAsync("focusflow.db");
}

export const storageService = {
  async init(): Promise<void> {
    const db = await getNativeDatabase();
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY NOT NULL,
        title TEXT NOT NULL,
        category TEXT NOT NULL,
        targetPomodoros INTEGER NOT NULL,
        completedPomodoros INTEGER NOT NULL DEFAULT 0,
        isCompleted INTEGER NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS focus_sessions (
        id TEXT PRIMARY KEY NOT NULL,
        taskId TEXT,
        taskTitle TEXT NOT NULL,
        durationMinutes INTEGER NOT NULL,
        completedAt TEXT NOT NULL,
        dateKey TEXT NOT NULL
      );
    `);
  },

  async getTasks(): Promise<Task[]> {
    const db = await getNativeDatabase();
    const rows = await db.getAllAsync<any>(
      "SELECT * FROM tasks ORDER BY isCompleted ASC, createdAt DESC",
    );
    return rows.map((row) => ({
      ...row,
      isCompleted: Boolean(row.isCompleted),
    }));
  },

  async addTask(task: Task): Promise<void> {
    const db = await getNativeDatabase();
    await db.runAsync(
      `INSERT INTO tasks (id, title, category, targetPomodoros, completedPomodoros, isCompleted, createdAt)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        task.id,
        task.title,
        task.category,
        task.targetPomodoros,
        task.completedPomodoros,
        task.isCompleted ? 1 : 0,
        task.createdAt,
      ],
    );
  },

  async toggleTask(id: string, isCompleted: boolean): Promise<void> {
    const db = await getNativeDatabase();
    await db.runAsync("UPDATE tasks SET isCompleted = ? WHERE id = ?", [
      isCompleted ? 1 : 0,
      id,
    ]);
  },

  async incrementTaskPomodoro(id: string): Promise<void> {
    const db = await getNativeDatabase();
    await db.runAsync(
      "UPDATE tasks SET completedPomodoros = completedPomodoros + 1 WHERE id = ?",
      [id],
    );
  },

  async deleteTask(id: string): Promise<void> {
    const db = await getNativeDatabase();
    await db.runAsync("DELETE FROM tasks WHERE id = ?", [id]);
  },

  async getSessions(): Promise<FocusSession[]> {
    const db = await getNativeDatabase();
    return await db.getAllAsync<FocusSession>(
      "SELECT * FROM focus_sessions ORDER BY completedAt DESC",
    );
  },

  async addSession(session: FocusSession): Promise<void> {
    const db = await getNativeDatabase();
    await db.runAsync(
      `INSERT INTO focus_sessions (id, taskId, taskTitle, durationMinutes, completedAt, dateKey)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        session.id,
        session.taskId,
        session.taskTitle,
        session.durationMinutes,
        session.completedAt,
        session.dateKey,
      ],
    );
  },
};
