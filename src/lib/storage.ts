// ============================================================
// LOCAL STORAGE PERSISTENCE LAYER
// Version-aware, per-exam isolated, with seamless v1 migration.
// ============================================================

import type {
  AppState,
  MultiExamAppState,
  ExamId,
  GuessSession,
  ActualTestSession,
  ReviseItem,
  TestResult,
  AppPreferences,
} from '../types';
import { DEFAULT_EXAM_ID } from '../data/questions';

const LEGACY_STORAGE_KEY = 'kuizzy_v1';
const STORAGE_KEY = 'kuizzy_v2';
const LEGACY_VERSION = 1;
const CURRENT_VERSION = 2;

function defaultExamState(): AppState {
  return {
    version: CURRENT_VERSION,
    preferences: {
      defaultSessionSize: 20,
      shuffleQuestions: true,
      shuffleOptions: false,
      lastCategoryFilter: null,
    },
    reviseQueue: {},
    testResults: [],
    activeGuessSession: null,
    activeTestSession: null,
    studyProgress: { viewedQuestionIds: [] },
  };
}

function defaultMultiState(): MultiExamAppState {
  return {
    version: CURRENT_VERSION,
    activeExamId: DEFAULT_EXAM_ID,
    exams: {
      'internals-1': defaultExamState(),
      'internals-2': defaultExamState(),
    },
  };
}

function normalizeExamState(raw?: Partial<AppState> | null): AppState {
  const base = defaultExamState();
  if (!raw) return base;
  return {
    version: CURRENT_VERSION,
    preferences: { ...base.preferences, ...(raw.preferences || {}) },
    reviseQueue: raw.reviseQueue || {},
    testResults: Array.isArray(raw.testResults) ? raw.testResults : [],
    activeGuessSession: raw.activeGuessSession || null,
    activeTestSession: raw.activeTestSession || null,
    studyProgress: {
      viewedQuestionIds: Array.isArray(raw.studyProgress?.viewedQuestionIds)
        ? raw.studyProgress.viewedQuestionIds
        : [],
    },
  };
}

function loadRawMulti(): MultiExamAppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MultiExamAppState;
      if (parsed && parsed.version === CURRENT_VERSION && parsed.exams) {
        return {
          version: CURRENT_VERSION,
          activeExamId:
            parsed.activeExamId === 'internals-1' || parsed.activeExamId === 'internals-2'
              ? parsed.activeExamId
              : DEFAULT_EXAM_ID,
          exams: {
            'internals-1': normalizeExamState(parsed.exams['internals-1']),
            'internals-2': normalizeExamState(parsed.exams['internals-2']),
          },
        };
      }
    }

    // Migrate legacy v1 data into internals-1 if present
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      try {
        const legacyParsed = JSON.parse(legacyRaw) as AppState;
        if (legacyParsed && legacyParsed.version === LEGACY_VERSION) {
          const migrated = defaultMultiState();
          migrated.exams['internals-1'] = normalizeExamState(legacyParsed);
          saveRawMulti(migrated);
          return migrated;
        }
      } catch {
        // ignore corrupt legacy storage
      }
    }

    return defaultMultiState();
  } catch (e) {
    console.error('[Kuizzy] Failed to parse stored data, resetting.', e);
    return defaultMultiState();
  }
}

function saveRawMulti(state: MultiExamAppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('[Kuizzy] Failed to save state.', e);
  }
}

function resolveExamId(examId?: ExamId, multi?: MultiExamAppState): ExamId {
  if (examId === 'internals-1' || examId === 'internals-2') return examId;
  return (multi ?? loadRawMulti()).activeExamId;
}

// ── Active Exam Selection ──────────────────────────────────────────────────

export function getActiveExamId(): ExamId {
  return loadRawMulti().activeExamId;
}

export function setActiveExamId(examId: ExamId): void {
  const multi = loadRawMulti();
  multi.activeExamId = examId;
  saveRawMulti(multi);
}

// ── Public Per-Exam API ────────────────────────────────────────────────────

export function loadState(examId?: ExamId): AppState {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  return multi.exams[id];
}

export function saveState(state: AppState, examId?: ExamId): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  multi.exams[id] = normalizeExamState(state);
  saveRawMulti(multi);
}

export function getPreferences(examId?: ExamId): AppPreferences {
  return loadState(examId).preferences;
}

export function savePreferences(prefs: Partial<AppPreferences>, examId?: ExamId): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  multi.exams[id].preferences = { ...multi.exams[id].preferences, ...prefs };
  saveRawMulti(multi);
}

export function getReviseQueue(examId?: ExamId): Record<string, ReviseItem> {
  return loadState(examId).reviseQueue;
}

export function saveReviseQueue(queue: Record<string, ReviseItem>, examId?: ExamId): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  multi.exams[id].reviseQueue = queue;
  saveRawMulti(multi);
}

export function addToReviseQueue(
  questionId: string,
  source: 'guess' | 'actual-test',
  sessionId: string,
  examId?: ExamId
): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  const state = multi.exams[id];
  const existing = state.reviseQueue[questionId];
  if (existing && !existing.mastered) {
    state.reviseQueue[questionId] = {
      ...existing,
      mistakeCount: existing.mistakeCount + 1,
      lastAttemptAt: Date.now(),
    };
  } else if (!existing || existing.mastered) {
    state.reviseQueue[questionId] = {
      questionId,
      addedAt: Date.now(),
      source,
      sessionId,
      mistakeCount: 1,
      lastAttemptAt: null,
      lastAttemptCorrect: null,
      mastered: false,
    };
  }
  saveRawMulti(multi);
}

export function markReviseAttempt(
  questionId: string,
  isCorrect: boolean,
  examId?: ExamId
): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  const state = multi.exams[id];
  if (state.reviseQueue[questionId]) {
    state.reviseQueue[questionId] = {
      ...state.reviseQueue[questionId],
      lastAttemptAt: Date.now(),
      lastAttemptCorrect: isCorrect,
      mistakeCount: isCorrect
        ? state.reviseQueue[questionId].mistakeCount
        : state.reviseQueue[questionId].mistakeCount + 1,
    };
    saveRawMulti(multi);
  }
}

export function markReviseMastered(questionId: string, examId?: ExamId): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  const state = multi.exams[id];
  if (state.reviseQueue[questionId]) {
    state.reviseQueue[questionId] = {
      ...state.reviseQueue[questionId],
      mastered: true,
      masteredAt: Date.now(),
    };
    saveRawMulti(multi);
  }
}

export function removeFromReviseQueue(questionId: string, examId?: ExamId): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  delete multi.exams[id].reviseQueue[questionId];
  saveRawMulti(multi);
}

export function getActiveGuessSession(examId?: ExamId): GuessSession | null {
  return loadState(examId).activeGuessSession;
}

export function saveGuessSession(session: GuessSession | null, examId?: ExamId): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  multi.exams[id].activeGuessSession = session;
  saveRawMulti(multi);
}

export function getActiveTestSession(examId?: ExamId): ActualTestSession | null {
  return loadState(examId).activeTestSession;
}

export function saveTestSession(session: ActualTestSession | null, examId?: ExamId): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  multi.exams[id].activeTestSession = session;
  saveRawMulti(multi);
}

export function addTestResult(result: TestResult, examId?: ExamId): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  multi.exams[id].testResults = [result, ...multi.exams[id].testResults].slice(0, 50);
  saveRawMulti(multi);
}

export function getTestResults(examId?: ExamId): TestResult[] {
  return loadState(examId).testResults;
}

export function markStudyViewed(questionId: string, examId?: ExamId): void {
  const multi = loadRawMulti();
  const id = resolveExamId(examId, multi);
  const state = multi.exams[id];
  if (!state.studyProgress.viewedQuestionIds.includes(questionId)) {
    state.studyProgress.viewedQuestionIds.push(questionId);
    saveRawMulti(multi);
  }
}

export function getStudyProgress(examId?: ExamId): { viewedQuestionIds: string[] } {
  return loadState(examId).studyProgress;
}

export function exportData(): string {
  return JSON.stringify(loadRawMulti(), null, 2);
}

export function importData(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr) as Partial<MultiExamAppState & AppState>;
    if (!data.version) throw new Error('Invalid data');

    if (data.version === CURRENT_VERSION && data.exams) {
      const normalized: MultiExamAppState = {
        version: CURRENT_VERSION,
        activeExamId:
          data.activeExamId === 'internals-1' || data.activeExamId === 'internals-2'
            ? data.activeExamId
            : DEFAULT_EXAM_ID,
        exams: {
          'internals-1': normalizeExamState(data.exams['internals-1']),
          'internals-2': normalizeExamState(data.exams['internals-2']),
        },
      };
      saveRawMulti(normalized);
      return true;
    }

    // Legacy v1 import -> place into internals-1
    const multi = loadRawMulti();
    multi.exams['internals-1'] = normalizeExamState(data as AppState);
    saveRawMulti(multi);
    return true;
  } catch {
    return false;
  }
}

export function clearExamData(examId: ExamId): void {
  const multi = loadRawMulti();
  multi.exams[examId] = defaultExamState();
  saveRawMulti(multi);
}

export function clearAllData(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(LEGACY_STORAGE_KEY);
}
