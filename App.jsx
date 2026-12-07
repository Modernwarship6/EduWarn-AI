/**
 * @module Module C — Advisor & Teacher Dashboard UI (React.js)
 * @owner Shimul (shemul175)
 */

import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Cpu,
  Edit2,
  GraduationCap,
  KeyRound,
  RotateCcw,
  Server,
  Shield,
  Sparkles,
  Upload,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { INITIAL_STUDENTS } from './data/mockStudents';
import { assessStudentRisk, hydrateStudentsAssessments } from './services/forecastingEngine';
import {
  checkBackendHealth,
  commitRowsOnBackend,
  createStudentOnBackend,
  fetchStudentsFromBackend,
  resetDemoOnBackend,
  resolveGeminiApiKey,
  savePlanOnBackend,
  saveWhatIfOnBackend,
} from './services/apiClient';
import { PriorityQueue } from './components/PriorityQueue';
import { HistoricalForecastDrawer } from './components/HistoricalForecastDrawer';
import { SmartIngestion } from './components/SmartIngestion';
import { StudentPortal } from './components/StudentPortal';
import { SupportPlanPanel } from './components/SupportPlanPanel';

const STORAGE_KEYS = {
  STUDENTS: 'eduwarn_students_v1',
  INSTITUTION: 'eduwarn_institution_name_v1',
  API_KEY: 'eduwarn_gemini_api_key_v1',
  LIVE_MODE: 'eduwarn_live_mode_v1',
  ROLE: 'eduwarn_user_role_v1',
};

const DEFAULT_INSTITUTION_NAME = 'Your Institution Name';

function loadInitialStudents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return hydrateStudentsAssessments(parsed);
      }
    }
  } catch {
    // fallback to initial students
  }
  return hydrateStudentsAssessments(INITIAL_STUDENTS);
}

export function App() {
  const [students, setStudents] = useState(loadInitialStudents);
  const [backendConnected, setBackendConnected] = useState(false);
  const [institutionName, setInstitutionName] = useState(
    () => localStorage.getItem(STORAGE_KEYS.INSTITUTION) || DEFAULT_INSTITUTION_NAME
  );
  const [isEditingInstitution, setIsEditingInstitution] = useState(false);
  const [institutionDraft, setInstitutionDraft] = useState(institutionName);

  const [role, setRole] = useState(
    () => localStorage.getItem(STORAGE_KEYS.ROLE) || 'advisor'
  );
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem(STORAGE_KEYS.API_KEY) || ''
  );
  const [useLiveGemini, setUseLiveGemini] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LIVE_MODE);
    return saved !== null ? saved === 'true' : true;
  });

  const [showApiModal, setShowApiModal] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(apiKey);
  const [selectedStudentId, setSelectedStudentId] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const healthy = await checkBackendHealth();
      if (!active) return;
      setBackendConnected(healthy);
      if (healthy) {
        try {
          const remoteStudents = await fetchStudentsFromBackend();
          if (active && Array.isArray(remoteStudents) && remoteStudents.length > 0) {
            setStudents(remoteStudents);
          }
        } catch {
          // keep local state
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
    } catch {
      // ignore storage quota errors
    }
  }, [students]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.INSTITUTION, institutionName);
  }, [institutionName]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROLE, role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LIVE_MODE, String(useLiveGemini));
  }, [useLiveGemini]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.API_KEY, apiKey);
  }, [apiKey]);

  const effectiveKey = resolveGeminiApiKey(apiKey);
  const isGeminiReady = useLiveGemini && Boolean(effectiveKey);

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );

  const handleSaveInstitution = () => {
    const trimmed = institutionDraft.trim();
    setInstitutionName(trimmed || DEFAULT_INSTITUTION_NAME);
    setIsEditingInstitution(false);
  };

  const handleResetDemo = async () => {
    setInstitutionName(DEFAULT_INSTITUTION_NAME);
    setInstitutionDraft(DEFAULT_INSTITUTION_NAME);
    setSelectedStudentId(null);
    localStorage.setItem(STORAGE_KEYS.INSTITUTION, DEFAULT_INSTITUTION_NAME);
    try {
      const freshRemote = await resetDemoOnBackend();
      setStudents(freshRemote);
      setBackendConnected(true);
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(freshRemote));
    } catch {
      const fresh = hydrateStudentsAssessments(INITIAL_STUDENTS);
      setStudents(fresh);
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(fresh));
    }
  };

  const handleUpdatePlan = async (studentId, plan) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, supportPlan: plan } : s))
    );
    try {
      await savePlanOnBackend(studentId, plan);
    } catch {
      // local state already updated
    }
  };

  const handleUpdateNoteAndCrisis = (studentId, latestNote, crisisAnalysis) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const updated = { ...s, latestNote };
        return {
          ...updated,
          assessment: assessStudentRisk(updated, crisisAnalysis),
        };
      })
    );
  };

  const handleApplyWhatIfMetrics = async (
    studentId,
    attendancePct,
    avgExamScore,
    homeworkCompletionPct
  ) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== studentId) return s;
        const updatedTerms = [
          s.terms[0],
          s.terms[1],
          {
            ...s.terms[2],
            attendancePct,
            avgExamScore,
            homeworkCompletionPct,
            recordedAt: new Date().toISOString().slice(0, 10),
          },
        ];
        const updated = { ...s, terms: updatedTerms };
        return {
          ...updated,
          assessment: assessStudentRisk(updated, s.assessment?.crisisAnalysis),
        };
      })
    );
    try {
      await saveWhatIfOnBackend(studentId, {
        attendancePct,
        avgExamScore,
        homeworkCompletionPct,
      });
    } catch {
      // local state already updated
    }
  };

  const handleAddStudent = async (newStudentData) => {
    try {
      const created = await createStudentOnBackend(newStudentData);
      setStudents((prev) => [created, ...prev]);
      setBackendConnected(true);
      return;
    } catch {
      const newStudent = { ...newStudentData, id: `stu-${Date.now()}` };
      const hydrated = { ...newStudent, assessment: assessStudentRisk(newStudent) };
      setStudents((prev) => [hydrated, ...prev]);
    }
  };

  const handleCommitIngestedRows = async (rows) => {
    try {
      const res = await commitRowsOnBackend(rows);
      if (Array.isArray(res.students)) {
        setStudents(res.students);
      }
      setBackendConnected(true);
      return { added: res.added, updated: res.updated };
    } catch {
      let added = 0;
      let updated = 0;
      const today = new Date().toISOString().slice(0, 10);

      setStudents((prev) => {
        const next = [...prev];
        for (const row of rows) {
          const existingIdx = next.findIndex(
            (s) => s.studentCode.toLowerCase() === row.studentCode.trim().toLowerCase()
          );
          if (existingIdx >= 0) {
            const existing = next[existingIdx];
            const updatedStu = {
              ...existing,
              latestNote: row.teacherNote || existing.latestNote,
              terms: [
                existing.terms[0],
                existing.terms[1],
                {
                  ...existing.terms[2],
                  attendancePct: row.attendancePct,
                  avgExamScore: row.avgExamScore,
                  homeworkCompletionPct: row.homeworkCompletionPct,
                  recordedAt: today,
                },
              ],
            };
            next[existingIdx] = { ...updatedStu, assessment: assessStudentRisk(updatedStu) };
            updated += 1;
          } else {
            const created = {
              id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              studentCode: row.studentCode.trim(),
              name: row.studentName.trim(),
              gradeLevel: row.gradeLevel.trim(),
              section: 'Section A',
              guardianContact: 'Pending Intake',
              primaryAdvisor: 'Assigned Advisor',
              latestNote: row.teacherNote,
              terms: [
                { term: 'Term 1', attendancePct: Math.min(100, row.attendancePct + 12), avgExamScore: Math.min(100, row.avgExamScore + 10), homeworkCompletionPct: Math.min(100, row.homeworkCompletionPct + 12), recordedAt: '2026-03-15' },
                { term: 'Term 2', attendancePct: Math.min(100, row.attendancePct + 6), avgExamScore: Math.min(100, row.avgExamScore + 5), homeworkCompletionPct: Math.min(100, row.homeworkCompletionPct + 6), recordedAt: '2026-07-20' },
                { term: 'Term 3 (Current)', attendancePct: row.attendancePct, avgExamScore: row.avgExamScore, homeworkCompletionPct: row.homeworkCompletionPct, recordedAt: today },
              ],
            };
            next.unshift({ ...created, assessment: assessStudentRisk(created) });
            added += 1;
          }
        }
        return next;
      });

      return { added, updated };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-extrabold tracking-tight text-slate-900">EduWarn</span>
                <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-700">
                  Python + React.js
                </span>
                <span
                  title={backendConnected ? 'Connected to Python FastAPI Backend' : 'Local JS Engine Mode'}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    backendConnected ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <Server className="h-2.5 w-2.5" />
                  {backendConnected ? 'FastAPI Live' : 'Local Sync'}
                </span>
              </div>

              {isEditingInstitution ? (
                <div className="mt-0.5 flex items-center gap-1">
                  <input
                    type="text"
                    value={institutionDraft}
                    onChange={(e) => setInstitutionDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveInstitution();
                      if (e.key === 'Escape') setIsEditingInstitution(false);
                    }}
                    autoFocus
                    aria-label="Edit institution name"
                    className="rounded border border-indigo-300 bg-white px-2 py-0.5 text-xs font-medium text-slate-800 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleSaveInstitution}
                    aria-label="Save institution name"
                    className="rounded bg-indigo-600 p-1 text-white hover:bg-indigo-700"
                  >
                    <Check className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setInstitutionDraft(institutionName);
                    setIsEditingInstitution(true);
                  }}
                  title="Click to customize institution name"
                  className="group mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-indigo-700"
                >
                  <span>{institutionName}</span>
                  <Edit2 className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                </button>
              )}
            </div>
          </div>

          <nav aria-label="Role switcher" className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-1">
            {[
              { id: 'advisor', label: 'Advisor View', icon: Users },
              { id: 'teacher', label: 'Teacher Smart Ingestion', icon: Upload },
              { id: 'student', label: 'Student Portal', icon: GraduationCap },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = role === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRole(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    active ? 'bg-white text-indigo-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setUseLiveGemini((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                isGeminiReady
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              {isGeminiReady ? (
                <>
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Gemini Live</span>
                </>
              ) : (
                <>
                  {useLiveGemini ? <Cpu className="h-3.5 w-3.5 text-amber-600" /> : <WifiOff className="h-3.5 w-3.5 text-amber-600" />}
                  <span>Offline Fallback</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setApiKeyInput(apiKey);
                setShowApiModal(true);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <KeyRound className="h-3.5 w-3.5 text-slate-500" />
              <span className="hidden md:inline">{effectiveKey ? 'API Key Set' : 'API Key'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              title="Reset roster and demo state"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset Demo</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {role === 'advisor' && (
          <PriorityQueue
            students={students}
            onSelectStudent={(stu) => setSelectedStudentId(stu.id)}
            onAddStudent={handleAddStudent}
          />
        )}

        {role === 'teacher' && (
          <SmartIngestion
            useLiveGemini={useLiveGemini}
            apiKey={apiKey}
            onCommitRows={handleCommitIngestedRows}
            onNavigateToAdvisor={() => setRole('advisor')}
          />
        )}

        {role === 'student' && (
          <StudentPortal
            students={students}
            useLiveGemini={useLiveGemini}
            apiKey={apiKey}
            onUpdatePlan={handleUpdatePlan}
            onSubmitCheckIn={handleUpdateNoteAndCrisis}
          />
        )}
      </main>

      <HistoricalForecastDrawer
        student={selectedStudent}
        useLiveGemini={useLiveGemini}
        apiKey={apiKey}
        onClose={() => setSelectedStudentId(null)}
        onUpdateStudentNoteAndCrisis={handleUpdateNoteAndCrisis}
        onApplyWhatIfMetrics={handleApplyWhatIfMetrics}
        renderSupportPlan={(stu, simulatedAssessment) => (
          <SupportPlanPanel
            student={stu}
            assessment={simulatedAssessment}
            useLiveGemini={useLiveGemini}
            apiKey={apiKey}
            onUpdatePlan={handleUpdatePlan}
          />
        )}
      />

      {showApiModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Configure optional Gemini API key"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-indigo-600" />
                <h2 className="text-sm font-bold text-slate-900">Optional Gemini 2.5 Flash API Key</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowApiModal(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              EduWarn runs completely offline using Python &amp; deterministic rules out of the box. Optionally provide a Google Gemini API key to enable live{' '}
              <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px]">gemini-2.5-flash</code>{' '}
              handwritten OCR, bilingual crisis NLP, and support plan generation via the Python backend.
            </p>

            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700">Runtime API Key</label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setApiKey('');
                  setApiKeyInput('');
                  setShowApiModal(false);
                }}
                className="text-xs font-semibold text-rose-600 hover:underline"
              >
                Clear Key
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowApiModal(false)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setApiKey(apiKeyInput.trim());
                    if (apiKeyInput.trim()) setUseLiveGemini(true);
                    setShowApiModal(false);
                  }}
                  className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Save Key
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
