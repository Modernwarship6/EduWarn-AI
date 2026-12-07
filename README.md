# EduWarn-AI

**EduWarn** is an AI-Driven Socio-Academic Early Warning & Personalized Decision Support System designed universally for any school or college.

## Team & 3-Module Architecture

The codebase is cleanly partitioned into three layered functional modules (`Module A` -> `Module B` -> `Module C`):

| Module | Owner | Scope & Files |
| :--- | :--- | :--- |
| **Module A — Core Engine & Data Backbone** | **Shah Ismat Mahmud Tanim** (`Modernwarship6`) | [src/types.ts](src/types.ts), [src/data/mockStudents.ts](src/data/mockStudents.ts), [src/services/fallbackEngine.ts](src/services/fallbackEngine.ts), [src/services/geminiService.ts](src/services/geminiService.ts), [src/modules/moduleA.ts](src/modules/moduleA.ts) |
| **Module B — Intelligence & Analytics Core** | **Tanvir Hasan Siam** (`Siam553`) | [src/services/forecastingEngine.ts](src/services/forecastingEngine.ts), [src/services/priorityEngine.ts](src/services/priorityEngine.ts), [src/components/HistoricalForecastDrawer.tsx](src/components/HistoricalForecastDrawer.tsx), [src/modules/moduleB.ts](src/modules/moduleB.ts) |
| **Module C — Advisor & Teacher Dashboard UI** | **Shimul** (`shemul175`) | [src/components/PriorityQueue.tsx](src/components/PriorityQueue.tsx), [src/components/SmartIngestion.tsx](src/components/SmartIngestion.tsx), [src/components/SupportPlanPanel.tsx](src/components/SupportPlanPanel.tsx), [src/components/StudentPortal.tsx](src/components/StudentPortal.tsx), [src/App.tsx](src/App.tsx), [src/modules/moduleC.ts](src/modules/moduleC.ts) |

## Features

- **Universal Institution Header**: Inline-editable institution name persisted in `localStorage`.
- **Advisor Priority Queue (`P0`–`P3`)**: Automated triage across 40 student profiles (Grades 6–12 & College Years 1–2) with pinned `P0` bilingual crisis alerts, KPI cards, filters, and Add Student modal.
- **3-Term Historical Forecast & What-If Simulator**: Interactive Recharts 3-term trajectory chart, top 3 explainable risk drivers, and real-time What-If sliders (Attendance, Exam Score, Homework).
- **Bilingual Crisis NLP (English & বাংলা)**: Detects medical, financial, mental-health, and family distress signals using `gemini-2.5-flash` with deterministic offline rule fallback.
- **Human-in-the-Loop (HITL) Support Plans**: Generate, inline-edit, approve, or dismiss (with mandatory audit reason) 2-week non-punitive action plans.
- **Teacher Smart Ingestion Hub**: Handwritten marksheet Vision OCR upload + preview, drag-and-drop CSV validator, JSON preview, demo batch loader, and one-click roster commit.
- **Student Portal**: Non-punitive learning momentum view, active 2-week checklist, and confidential bilingual check-in.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Lucide Icons (`lucide-react`)
- Recharts (`recharts`)
- Google GenAI SDK (`@google/genai` with `gemini-2.5-flash`)

## Getting Started

```bash
npm install
npm run build
npm run dev
```

Copy `.env.example` to `.env` and set `VITE_GEMINI_API_KEY` optionally to enable live Gemini 2.5 Flash mode (works completely offline without a key via the built-in deterministic fallback engine).
