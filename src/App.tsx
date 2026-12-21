import React from 'react';
import './index.css';
import { StudyPage } from './pages/StudyPage';
import { TestPage } from './pages/TestPage';
import { RevisePage } from './pages/RevisePage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { EXAMS, getExamMeta } from './data/questions';
import { getActiveExamId, setActiveExamId, getReviseQueue } from './lib/storage';
import type { ExamId } from './types';
import { CreatorModal, GitHubIcon, LinkedInIcon, InstagramIcon, MailIcon } from './components/CreatorModal';

type Tab = 'home' | 'study' | 'test' | 'revise' | 'analytics';

const NAV_ITEMS: { id: Tab; label: string }[] = [
  { id: 'study',     label: 'QnA'        },
  { id: 'test',      label: 'Smart Play' },
  { id: 'revise',    label: 'Revise'     },
  { id: 'analytics', label: 'Progress'   },
];

// ── Landing page ────────────────────────────────────────────────────────────
function LandingPage({
  examId,
  onSelectExam,
  onNav,
}: {
  examId: ExamId;
  onSelectExam: (id: ExamId) => void;
  onNav: (tab: Tab) => void;
}) {
  const examMeta = getExamMeta(examId);
  const reviseQueue = getReviseQueue(examId);
  const reviseCount = Object.values(reviseQueue).filter(i => !i.mastered).length;
  const [isCreatorOpen, setIsCreatorOpen] = React.useState(false);

  return (
    <div className="landing animate-fade">
      <div className="landing-hero">
        <h1 className="landing-title">
          <span className="accent">KANNADA</span> QUEST
        </h1>
        <div className="landing-subtitle">{examMeta.subtitle}</div>
        <p className="landing-desc">
          Interactive MCQ preparation with instant feedback, optional timers, and targeted mistake revision.
        </p>

        {/* 2-Option Internals Selector */}
        <div className="exam-selector-wrap">
          <div className="exam-selector-label">Select Question Bank</div>
          <div className="exam-selector-grid" role="radiogroup" aria-label="Internal Exam Selection">
            {EXAMS.map(exam => {
              const isSelected = exam.id === examId;
              return (
                <button
                  key={exam.id}
                  id={`select-exam-${exam.id}`}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`exam-option-card${isSelected ? ' active' : ''}`}
                  onClick={() => onSelectExam(exam.id)}
                >
                  <div className="exam-option-top">
                    <span className="exam-option-badge">
                      {isSelected ? `● ${exam.shortLabel} ACTIVE` : exam.shortLabel}
                    </span>
                    <span className="exam-option-count">{exam.questions.length} Qs</span>
                  </div>
                  <div className="exam-option-title">{exam.label}</div>
                  <div className="exam-option-kn">{exam.titleKn}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex gap-3 flex-wrap items-center">
          <button
            id="hero-start-smart-play"
            className="btn btn-primary btn-lg"
            onClick={() => onNav('test')}
          >
            START SMART PLAY →
          </button>
          <button
            id="hero-browse-qna"
            className="btn btn-secondary btn-lg"
            onClick={() => onNav('study')}
          >
            BROWSE QNA
          </button>
        </div>

        <div className="landing-status">
          <div className="landing-status-item">
            <span>{examMeta.questions.length}</span>UNIQUE QUESTIONS ({examMeta.shortLabel})
          </div>
          {reviseCount > 0 && (
            <div className="landing-status-item">
              <span>{reviseCount}</span>IN REVISION QUEUE
            </div>
          )}
        </div>
      </div>

      <div className="landing-actions">
        <button
          id="landing-study"
          className="landing-action-card"
          onClick={() => onNav('study')}
        >
          <div className="lac-label">01 — Reference</div>
          <div className="lac-title">QnA</div>
          <div className="lac-desc">Browse the full {examMeta.label} question bank with verified answers highlighted.</div>
        </button>
        <button
          id="landing-test"
          className="landing-action-card highlighted"
          onClick={() => onNav('test')}
        >
          <div className="lac-label">02 — Recommended</div>
          <div className="lac-title" style={{ color: 'var(--accent)' }}>Smart Play</div>
          <div className="lac-desc">Primary practice mode: instant answers, optional timer, and automatic mistake retry.</div>
        </button>
        <button
          id="landing-revise"
          className="landing-action-card"
          onClick={() => onNav('revise')}
        >
          <div className="lac-label">03 — Retention</div>
          <div className="lac-title">Revise</div>
          <div className="lac-desc">Questions you have missed — practice until fully mastered.</div>
        </button>
      </div>

      {/* Creator Attribution Section below Study, Test, Revise */}
      <div className="landing-creator-section">
        <div className="landing-creator-card">
          <div className="creator-attribution">
            <span className="creator-attribution-text">
              Made with <span className="creator-heart" aria-label="love">❤️</span>
            </span>
            <button
              id="btn-creator-rakshan"
              className="creator-name-btn"
              onClick={() => setIsCreatorOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={isCreatorOpen}
              title="Click to view Rakshan's profiles & contact info"
            >
              <span className="creator-btn-glow" aria-hidden="true"></span>
              <span className="creator-btn-name">Rakshan</span>
              <span className="creator-btn-arrow">↗</span>
            </button>
          </div>

          <div className="landing-social-row" aria-label="Creator links">
            <a
              href="https://github.com/silicon-rationalist"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill-link"
              title="GitHub: silicon-rationalist"
              aria-label="GitHub silicon-rationalist"
            >
              <GitHubIcon className="social-pill-icon" />
              <span>GitHub</span>
            </a>
            <a
              href="https://linkedin.com/in/rakshan-s"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill-link"
              title="LinkedIn: rakshan-s"
              aria-label="LinkedIn rakshan-s"
            >
              <LinkedInIcon className="social-pill-icon" />
              <span>LinkedIn</span>
            </a>
            <a
              href="https://instagram.com/sweet_poison.exe"
              target="_blank"
              rel="noopener noreferrer"
              className="social-pill-link"
              title="Instagram: sweet_poison.exe"
              aria-label="Instagram sweet_poison.exe"
            >
              <InstagramIcon className="social-pill-icon" />
              <span>Instagram</span>
            </a>
            <a
              href="mailto:rakshan.exe@gmail.com"
              className="social-pill-link"
              title="Email: rakshan.exe@gmail.com"
              aria-label="Email rakshan.exe@gmail.com"
            >
              <MailIcon className="social-pill-icon" />
              <span>Gmail</span>
            </a>
          </div>
        </div>
      </div>

      {/* Modal popup triggered by clicking Rakshan */}
      <CreatorModal isOpen={isCreatorOpen} onClose={() => setIsCreatorOpen(false)} />
    </div>
  );
}

// ── Main App ────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = React.useState<Tab>('home');
  const [examId, setExamId] = React.useState<ExamId>(() => getActiveExamId());

  function handleSelectExam(nextId: ExamId) {
    setActiveExamId(nextId);
    setExamId(nextId);
  }

  function renderPage() {
    switch (tab) {
      case 'home':      return <LandingPage examId={examId} onSelectExam={handleSelectExam} onNav={setTab} />;
      case 'study':     return <StudyPage key={`study-${examId}`} examId={examId} />;
      case 'test':      return <TestPage key={`test-${examId}`} examId={examId} />;
      case 'revise':    return <RevisePage key={`revise-${examId}`} examId={examId} onNav={setTab} />;
      case 'analytics': return <AnalyticsPage key={`analytics-${examId}`} examId={examId} />;
    }
  }

  return (
    <div className="app-layout">
      {/* Top navigation bar */}
      <nav className="top-nav" aria-label="Main navigation">
        <button
          className="top-nav-wordmark"
          id="nav-home"
          onClick={() => setTab('home')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', font: 'inherit' }}
        >
          <span className="wm-k">KANNADA</span>
          <span className="wm-sep">/</span>
          QUEST
        </button>

        {/* Global 2-Option Internals Toggle */}
        <div className="exam-switcher-pill" role="group" aria-label="Switch Internal Exam">
          {EXAMS.map(exam => (
            <button
              key={exam.id}
              id={`nav-exam-${exam.id}`}
              type="button"
              className={`exam-pill-btn${examId === exam.id ? ' active' : ''}`}
              onClick={() => handleSelectExam(exam.id)}
              aria-pressed={examId === exam.id}
              title={`Switch to ${exam.label} (${exam.questions.length} questions)`}
            >
              {exam.shortLabel}
            </button>
          ))}
        </div>

        <div className="top-nav-links" role="list">
          {NAV_ITEMS.map(item => (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              role="listitem"
              className={`top-nav-link${tab === item.id ? ' active' : ''}`}
              onClick={() => setTab(item.id)}
              aria-current={tab === item.id ? 'page' : undefined}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main content */}
      <main className="main-content" id="main-content">
        {renderPage()}
      </main>

      {/* Mobile bottom nav */}
      <nav className="bottom-nav" aria-label="Main navigation">
        {NAV_ITEMS.map(item => (
          <button
            key={item.id}
            id={`bottom-nav-${item.id}`}
            className={`bottom-nav-item${tab === item.id ? ' active' : ''}`}
            onClick={() => setTab(item.id)}
            aria-current={tab === item.id ? 'page' : undefined}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
