// ============================================================
// QUESTION BANK & EXAM METADATA TYPES
// ============================================================

import type { ExamId } from '../types';

export type VerificationStatus = 'verified' | 'unverified' | 'needs-review';

export interface Option {
  id: string;   // stable across shuffles
  label: string; // "A", "B", "C", "D"
  text: string;  // Kannada text of the option
}

export type Category =
  | 'vocabulary'
  | 'vachanakaras'
  | 'authors'
  | 'history'
  | 'quick-facts'
  | 'language';

export interface Question {
  id: string;                   // stable unique ID
  sourceNums: number[];         // original PDF question numbers
  category: Category;
  question: string;             // Kannada question text
  options: Option[];
  correctOptionId: string;      // stable option ID of the correct answer
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  tags?: string[];
}

export interface CategoryMeta {
  id: Category;
  label: string;
  labelKn: string;
  description: string;
  color: string;
}

export interface ExamMeta {
  id: ExamId;
  shortLabel: string;
  label: string;
  titleKn: string;
  subtitle: string;
  description: string;
  sourceLabel: string;
  questions: Question[];
}

export function opt(qid: string, label: string, text: string): Option {
  return { id: `${qid}_${label.toLowerCase()}`, label, text };
}
