# EduWarn-AI (Python FastAPI + React.js)

**EduWarn** is an AI-Driven Socio-Academic Early Warning & Personalized Decision Support System designed universally for any school or college, powered by a **Python FastAPI** backend (`google-genai` `gemini-2.5-flash` + deterministic offline rules) and a **React.js** (`jsx`) Vite frontend.

## Team & 3-Module Architecture

| Module | Owner | Python Backend (`backend/app/`) | React.js Frontend (`src/`) |
| :--- | :--- | :--- | :--- |
| **Module A — Core Engine & Data Backbone** | **Shah Ismat Mahmud Tanim** (`Modernwarship6`) | [models.py](backend/app/module_a/models.py), [mock_students.py](backend/app/module_a/mock_students.py), [fallback_engine.py](backend/app/module_a/fallback_engine.py), [gemini_service.py](backend/app/module_a/gemini_service.py) | [mockStudents.js](src/data/mockStudents.js), [fallbackEngine.js](src/services/fallbackEngine.js), [apiClient.js](src/services/apiClient.js), [moduleA.js](src/modules/moduleA.js) |
| **Module B — Intelligence & Analytics Core** | **Tanvir Hasan Siam** (`Siam553`) | [forecasting_engine.py](backend/app/module_b/forecasting_engine.py), [priority_engine.py](backend/app/module_b/priority_engine.py) | [forecastingEngine.js](src/services/forecastingEngine.js), [priorityEngine.js](src/services/priorityEngine.js), [HistoricalForecastDrawer.jsx](src/components/HistoricalForecastDrawer.jsx), [moduleB.js](src/modules/moduleB.js) |
| **Module C — Advisor & Teacher Dashboard UI** | **Shimul** (`shemul175`) | [main.py](backend/app/main.py) (FastAPI REST bridge) | [PriorityQueue.jsx](src/components/PriorityQueue.jsx), [SmartIngestion.jsx](src/components/SmartIngestion.jsx), [SupportPlanPanel.jsx](src/components/SupportPlanPanel.jsx), [StudentPortal.jsx](src/components/StudentPortal.jsx), [App.jsx](src/App.jsx), [moduleC.js](src/modules/moduleC.js) |

## Running Locally

### 1. Start the Python FastAPI Backend (`http://127.0.0.1:8000`)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

### 2. Start the React.js Frontend (`http://localhost:5173`)

```powershell
npm install
npm run dev
```

Vite proxies `/api/*` directly to the Python FastAPI backend. If the Python server is offline, the React.js client seamlessly falls back to its local deterministic engines and `localStorage`.
