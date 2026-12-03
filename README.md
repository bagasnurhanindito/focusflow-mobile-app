# FocusFlow

A cross-platform productivity and Pomodoro timer mobile application built with React Native (Expo) and TypeScript. Designed to track daily deep work sessions, manage task targets, and visualize long-term focus consistency.

## Key Features

- **Timestamp-Accurate Pomodoro Timer:** Uses real-time system timestamps (`Date.now()`) and `AppState` listeners to maintain accurate countdowns even when the application runs in the background.
- **Built-in Ambient Soundscapes:** Generates real-time brown noise (rain), white noise, and completion chimes via Web Audio API without relying on external audio files.
- **Task & Preset Management:** Supports customizable session presets (Classic 25/5, Deep Work 50/10, Quick 15/3) and links completed Pomodoro cycles directly to active tasks.
- **Productivity Analytics & Heatmap:** Displays daily focus accumulation, current active streaks, a 7-day bar chart, and a 14-week GitHub-style activity heatmap.
- **Hybrid Persistence Layer:** Abstracts data operations using `expo-sqlite` for native mobile devices and `localStorage` for web environments.

## Tech Stack

- **Framework:** React Native, Expo SDK 58, Expo Router
- **Language:** TypeScript
- **State Management:** Zustand
- **Database & Storage:** Expo SQLite (`expo-sqlite`), Web Storage API
- **UI & Graphics:** React Native SVG, Lucide React Native

## Screenshots

|               Focus Timer                |              Task & Presets              |           Statistics & Heatmap           |
| :--------------------------------------: | :--------------------------------------: | :--------------------------------------: |
| ![Timer Screen](./screenshots/timer.png) | ![Tasks Screen](./screenshots/tasks.png) | ![Stats Screen](./screenshots/stats.png) |

## Local Development

1. Clone the repository:
   ```bash
   git clone [https://github.com/bagasnurhanindito/focusflow-mobile-app.git](https://github.com/bagasnurhanindito/focusflow-mobile-app.git)
   cd focusflow-mobile-app
   ```
