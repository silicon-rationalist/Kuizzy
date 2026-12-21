// ============================================================
// KANNADA MCQ QUESTION BANKS & EXAM REGISTRY
// Supports 1st Internals (79 Qs) and 2nd Internals (63 Qs).
// ============================================================

import type { ExamId } from '../types';
import { INTERNALS_1_QUESTIONS } from './internals1';
import { INTERNALS_2_QUESTIONS } from './internals2';
import type { Category, CategoryMeta, ExamMeta, Option, Question, VerificationStatus } from './types';

export type { Category, CategoryMeta, ExamMeta, Option, Question, VerificationStatus };

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'vocabulary',
    label: 'Vocabulary & Definitions',
    labelKn: 'ಶಬ್ದಕೋಶ',
    description: 'Word meanings, idioms, and Kannada definitions',
    color: '#E6FF3F',
  },
  {
    id: 'vachanakaras',
    label: 'Vachanakaras & Pen-Names',
    labelKn: 'ವಚನಕಾರರು & ಅಂಕಿತ ನಾಮ',
    description: 'Vachana literature, authors, and ankita names',
    color: '#00D9FF',
  },
  {
    id: 'authors',
    label: 'Authors & Works',
    labelKn: 'ಲೇಖಕರು & ಕೃತಿಗಳು',
    description: 'Kannada authors, literary works, and compositions',
    color: '#FF9D2E',
  },
  {
    id: 'history',
    label: 'History & Heritage',
    labelKn: 'ಇತಿಹಾಸ & ಪರಂಪರೆ',
    description: 'Karnataka history, crafts, personalities, and organizations',
    color: '#39FF14',
  },
  {
    id: 'quick-facts',
    label: 'Poems, Stories & Concepts',
    labelKn: 'ಪದ್ಯ, ಕತೆ & ಪರಿಕಲ್ಪನೆಗಳು',
    description: 'Poetic lines, story details, metaphors, and cultural concepts',
    color: '#00D9FF',
  },
  {
    id: 'language',
    label: 'Language & Grammar',
    labelKn: 'ಭಾಷೆ & ವ್ಯಾಕರಣ',
    description: 'Kannada language, grammar, letter writing, and usage',
    color: '#FF9D2E',
  },
];

export const EXAMS: ExamMeta[] = [
  {
    id: 'internals-1',
    shortLabel: 'IA 1',
    label: '1st Internals',
    titleKn: '೧ನೇ ಆಂತರಿಕ ಪರೀಕ್ಷೆ',
    subtitle: '1st Internal Exam Preparation',
    description: '79 deduplicated MCQs covering Vachanas, History, Authors & Vocabulary.',
    sourceLabel: '1st Internal Test Question Bank',
    questions: INTERNALS_1_QUESTIONS,
  },
  {
    id: 'internals-2',
    shortLabel: 'IA 2',
    label: '2nd Internals',
    titleKn: '೨ನೇ ಆಂತರಿಕ ಪರೀಕ್ಷೆ',
    subtitle: '2nd Internal Exam Preparation',
    description: '63 verified MCQs covering Kuvempu, Bendre, DVG, Ugadi, Visvesvaraya & Grammar.',
    sourceLabel: '2nd Internal Test Question Bank',
    questions: INTERNALS_2_QUESTIONS,
  },
];

export const DEFAULT_EXAM_ID: ExamId = 'internals-2';

export function getExamMeta(examId: ExamId): ExamMeta {
  return EXAMS.find(e => e.id === examId) ?? EXAMS[1];
}

export function getQuestionsForExam(examId: ExamId): Question[] {
  return getExamMeta(examId).questions;
}

export function getQuestionById(id: string, examId?: ExamId): Question | undefined {
  if (examId) {
    return getQuestionsForExam(examId).find(q => q.id === id);
  }
  for (const exam of EXAMS) {
    const found = exam.questions.find(q => q.id === id);
    if (found) return found;
  }
  return undefined;
}

export function getQuestionsByCategory(category: Category, examId: ExamId = DEFAULT_EXAM_ID): Question[] {
  return getQuestionsForExam(examId).filter(q => q.category === category);
}

export function getActiveCategories(examId: ExamId): CategoryMeta[] {
  const qs = getQuestionsForExam(examId);
  return CATEGORIES.filter(cat => qs.some(q => q.category === cat.id));
}

export function getCategoryMeta(id: Category): CategoryMeta {
  return CATEGORIES.find(c => c.id === id)!;
}

export function groupQuestionsIntoChunks(questions: Question[], chunkSize = 10): Question[][] {
  const chunks: Question[][] = [];
  for (let i = 0; i < questions.length; i += chunkSize) {
    chunks.push(questions.slice(i, i + chunkSize));
  }
  return chunks;
}

export function getCategorySummary(examId: ExamId = DEFAULT_EXAM_ID) {
  const qs = getQuestionsForExam(examId);
  return getActiveCategories(examId).map(cat => ({
    ...cat,
    count: qs.filter(q => q.category === cat.id).length,
  }));
}

export const ALL_QUESTIONS: Question[] = EXAMS.flatMap(e => e.questions);
export const QUESTIONS = INTERNALS_1_QUESTIONS;
export const TOTAL_QUESTIONS = INTERNALS_1_QUESTIONS.length;
