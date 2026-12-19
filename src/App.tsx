import { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Database,
  FileText,
  Flame,
  Gauge,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LayoutList,
  Menu,
  Printer,
  Scale,
  TrendingUp,
  X,
} from 'lucide-react';
import { APP_CONFIG } from './config/env';
import type {
  ExamDataset,
  ExamPatternYear,
  NavigationTab,
  Question,
  QuestionPaper,
  SyllabusTopic,
  WorkspaceState,
} from './types/pyq';
import {
  filterQuestionsByRange,
  getAvailableYears,
} from './utils/analytics';
import {
  createInitialWorkspace,
  loadWorkspace,
  saveWorkspace,
} from './utils/storage';
import { DifficultyView } from './components/DifficultyView';
import { FrequencyView } from './components/FrequencyView';
import { ImportExportModal } from './components/modals/ImportExportModal';
import { QuestionFormModal } from './components/modals/QuestionFormModal';
import { OverviewView } from './components/OverviewView';
import { PapersView } from './components/PapersView';
import { PatternView } from './components/PatternView';
import { QuestionsView } from './components/QuestionsView';
import { SolutionsView } from './components/SolutionsView';
import { SyllabusView } from './components/SyllabusView';
import { TrendsView } from './components/TrendsView';
import { WeightageView } from './components/WeightageView';

const NAV_ITEMS: Array<{
  id: NavigationTab;
  label: string;
  badge?: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'papers', label: 'Question Papers', badge: '01', icon: FileText },
  { id: 'syllabus', label: 'Official Syllabus', badge: '02', icon: BookOpen },
  { id: 'pattern', label: 'Exam Pattern', badge: '03', icon: LayoutList },
  { id: 'questions', label: 'Classification', badge: '04', icon: BarChart3 },
  { id: 'frequency', label: 'Frequency', badge: '05', icon: Flame },
  { id: 'difficulty', label: 'Difficulty', badge: '06', icon: Gauge },
  { id: 'weightage', label: 'Weightage', badge: '07', icon: Scale },
  { id: 'solutions', label: 'Answer Keys', badge: '08', icon: KeyRound },
  { id: 'trends', label: 'Trends', badge: '09', icon: TrendingUp },
];

export default function App() {
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => loadWorkspace());
  const [activeTab, setActiveTab] = useState<NavigationTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [yearPreset, setYearPreset] = useState<'all' | '5y' | '3y'>('all');
  const [toast, setToast] = useState<string | null>(null);

  // Modals & cross-view state
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [presetTopicId, setPresetTopicId] = useState<string | null>(null);

  const activeExam = useMemo<ExamDataset>(
    () =>
      workspace.exams.find((e) => e.id === workspace.activeExamId) ?? workspace.exams[0],
    [workspace]
  );

  useEffect(() => {
    saveWorkspace(workspace);
  }, [workspace]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2800);
  };

  const allYears = useMemo(() => getAvailableYears(activeExam), [activeExam]);
  const selectedYears = useMemo(() => {
    if (allYears.length === 0) return [];
    const maxYear = allYears[allYears.length - 1];
    if (yearPreset === '3y') return allYears.filter((y) => y >= maxYear - 2);
    if (yearPreset === '5y') return allYears.filter((y) => y >= maxYear - 4);
    return allYears;
  }, [allYears, yearPreset]);

  const filteredQuestions = useMemo(() => {
    if (selectedYears.length === 0) return [];
    return filterQuestionsByRange(activeExam.questions, {
      from: selectedYears[0],
      to: selectedYears[selectedYears.length - 1],
    });
  }, [activeExam.questions, selectedYears]);

  const updateActiveExam = (updater: (exam: ExamDataset) => ExamDataset) => {
    setWorkspace((prev) => ({
      ...prev,
      exams: prev.exams.map((e) => (e.id === activeExam.id ? updater(e) : e)),
    }));
  };

  // CRUD handlers
  const handleAddPaper = (paper: QuestionPaper) => {
    updateActiveExam((e) => ({ ...e, papers: [...e.papers, paper] }));
    showToast(`Added ${paper.year} ${paper.session} paper.`);
  };

  const handleDeletePaper = (paperId: string) => {
    updateActiveExam((e) => ({
      ...e,
      papers: e.papers.filter((p) => p.id !== paperId),
      questions: e.questions.filter((q) => q.paperId !== paperId),
    }));
    showToast('Removed paper and its linked questions.');
  };

  const handleAddTopic = (subjectId: string, chapterId: string, topic: SyllabusTopic) => {
    updateActiveExam((e) => ({
      ...e,
      subjects: e.subjects.map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id !== chapterId ? c : { ...c, topics: [...c.topics, topic] }
              ),
            }
      ),
    }));
    showToast(`Added syllabus topic "${topic.name}".`);
  };

  const handleDeleteTopic = (subjectId: string, chapterId: string, topicId: string) => {
    updateActiveExam((e) => ({
      ...e,
      subjects: e.subjects.map((s) =>
        s.id !== subjectId
          ? s
          : {
              ...s,
              chapters: s.chapters.map((c) =>
                c.id !== chapterId
                  ? c
                  : { ...c, topics: c.topics.filter((t) => t.id !== topicId) }
              ),
            }
      ),
    }));
    showToast('Removed syllabus topic.');
  };

  const handleAddPattern = (pattern: ExamPatternYear) => {
    updateActiveExam((e) => {
      const exists = e.patterns.some((p) => p.year === pattern.year);
      const patterns = exists
        ? e.patterns.map((p) => (p.year === pattern.year ? pattern : p))
        : [...e.patterns, pattern];
      return { ...e, patterns: patterns.sort((a, b) => a.year - b.year) };
    });
    showToast(`Saved ${pattern.year} exam pattern.`);
  };

  const handleSaveQuestion = (q: Question) => {
    updateActiveExam((e) => {
      const exists = e.questions.some((x) => x.id === q.id);
      return {
        ...e,
        questions: exists
          ? e.questions.map((x) => (x.id === q.id ? q : x))
          : [q, ...e.questions],
      };
    });
    showToast(editingQuestion ? 'Question updated.' : 'Question added to bank.');
  };

  const handleDeleteQuestion = (id: string) => {
    updateActiveExam((e) => ({
      ...e,
      questions: e.questions.filter((q) => q.id !== id),
    }));
    showToast('Question deleted.');
  };

  const handleToggleVerified = (questionId: string) => {
    updateActiveExam((e) => ({
      ...e,
      questions: e.questions.map((q) =>
        q.id === questionId ? { ...q, verifiedKey: !q.verifiedKey } : q
      ),
    }));
  };

  const handleImportQuestions = (imported: Question[]) => {
    updateActiveExam((e) => ({ ...e, questions: [...imported, ...e.questions] }));
    showToast(`Imported ${imported.length} question(s).`);
  };

  const handleResetDemo = () => {
    const fresh = createInitialWorkspace();
    setWorkspace(fresh);
    setYearPreset('all');
    setPresetTopicId(null);
    showToast('Demo datasets restored.');
  };

  const handleInspectTopic = (topicId: string) => {
    setPresetTopicId(topicId);
    setActiveTab('questions');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-ink-900 text-slate-300">
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg shadow-brand-600/30">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-extrabold text-white tracking-tight leading-none">
              {APP_CONFIG.appName}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Paper Intelligence</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Exam Switcher */}
      <div className="px-4 py-4 border-b border-slate-800">
        <label className="block text-[10px] font-semibold uppercase tracking-widest text-slate-500 mb-1.5">
          Active Exam
        </label>
        <select
          value={activeExam.id}
          onChange={(e) => {
            setWorkspace((prev) => ({ ...prev, activeExamId: e.target.value }));
            setPresetTopicId(null);
          }}
          className="w-full rounded-lg border border-slate-700 bg-ink-800 px-3 py-2 text-xs font-semibold text-white focus:border-brand-500 focus:outline-none"
        >
          {workspace.exams.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left truncate">{item.label}</span>
              {item.badge && (
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer actions */}
      <div className="border-t border-slate-800 p-4 space-y-2">
        <button
          onClick={() => {
            setImportOpen(true);
            setMobileMenuOpen(false);
          }}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-ink-800 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
        >
          <Database className="h-3.5 w-3.5" />
          Import / Export Data
        </button>
        <p className="text-center text-[10px] text-slate-500">
          Stored locally · Zero keys required
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-slate-900/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-64 max-w-[82vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur sm:px-6 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="text-sm font-bold text-slate-900 truncate">
                {activeExam.fullName}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                Window:{' '}
                <span className="font-mono font-semibold text-slate-700">
                  {selectedYears[0] ?? '—'}–{selectedYears[selectedYears.length - 1] ?? '—'}
                </span>{' '}
                · {filteredQuestions.length} questions in scope
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs font-semibold">
              {(
                [
                  { id: '3y', label: '3Y' },
                  { id: '5y', label: '5Y' },
                  { id: 'all', label: 'All' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => setYearPreset(opt.id)}
                  className={`rounded-md px-2.5 py-1 transition ${
                    yearPreset === opt.id
                      ? 'bg-white text-brand-700 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              onClick={() => window.print()}
              className="btn-secondary hidden sm:inline-flex py-1.5 px-3 text-xs"
              title="Print report"
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewView
              exam={activeExam}
              filteredQuestions={filteredQuestions}
              selectedYears={selectedYears}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'papers' && (
            <PapersView
              exam={activeExam}
              onAddPaper={handleAddPaper}
              onDeletePaper={handleDeletePaper}
            />
          )}
          {activeTab === 'syllabus' && (
            <SyllabusView
              exam={activeExam}
              filteredQuestions={filteredQuestions}
              onAddTopic={handleAddTopic}
              onDeleteTopic={handleDeleteTopic}
            />
          )}
          {activeTab === 'pattern' && (
            <PatternView exam={activeExam} onAddPattern={handleAddPattern} />
          )}
          {activeTab === 'questions' && (
            <QuestionsView
              exam={activeExam}
              filteredQuestions={filteredQuestions}
              onAddQuestion={() => {
                setEditingQuestion(null);
                setQuestionModalOpen(true);
              }}
              onEditQuestion={(q) => {
                setEditingQuestion(q);
                setQuestionModalOpen(true);
              }}
              onDeleteQuestion={handleDeleteQuestion}
              onOpenImport={() => setImportOpen(true)}
              presetTopicId={presetTopicId}
              onClearPresetTopic={() => setPresetTopicId(null)}
            />
          )}
          {activeTab === 'frequency' && (
            <FrequencyView
              exam={activeExam}
              filteredQuestions={filteredQuestions}
              selectedYears={selectedYears}
              onInspectTopic={handleInspectTopic}
            />
          )}
          {activeTab === 'difficulty' && (
            <DifficultyView
              exam={activeExam}
              filteredQuestions={filteredQuestions}
              selectedYears={selectedYears}
            />
          )}
          {activeTab === 'weightage' && (
            <WeightageView
              exam={activeExam}
              filteredQuestions={filteredQuestions}
              selectedYears={selectedYears}
            />
          )}
          {activeTab === 'solutions' && (
            <SolutionsView
              exam={activeExam}
              filteredQuestions={filteredQuestions}
              onToggleVerified={handleToggleVerified}
            />
          )}
          {activeTab === 'trends' && (
            <TrendsView
              exam={activeExam}
              filteredQuestions={filteredQuestions}
              selectedYears={selectedYears}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <QuestionFormModal
        open={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
        exam={activeExam}
        editing={editingQuestion}
        onSave={handleSaveQuestion}
      />
      <ImportExportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        exam={activeExam}
        onImportQuestions={handleImportQuestions}
        onResetDemo={handleResetDemo}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-ink-900 px-4 py-2.5 text-sm font-medium text-white shadow-elevated no-print">
          {toast}
        </div>
      )}
    </div>
  );
}
