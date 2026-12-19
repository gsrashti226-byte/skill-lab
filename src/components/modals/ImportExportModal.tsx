import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  RotateCcw,
  Upload,
} from 'lucide-react';
import type { ExamDataset, Question } from '../../types/pyq';
import {
  exportExamToJson,
  exportQuestionsToCsv,
  parseImportedQuestionsJson,
} from '../../utils/storage';
import { Modal } from '../ui/Modal';

interface ImportExportModalProps {
  open: boolean;
  onClose: () => void;
  exam: ExamDataset;
  onImportQuestions: (questions: Question[]) => void;
  onResetDemo: () => void;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  open,
  onClose,
  exam,
  onImportQuestions,
  onResetDemo,
}) => {
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const sampleSnippet = JSON.stringify(
    [
      {
        year: exam.papers[exam.papers.length - 1]?.year ?? 2026,
        questionNumber: 'IMP-01',
        subjectId: exam.subjects[0]?.id ?? 'phy',
        chapterId: exam.subjects[0]?.chapters[0]?.id ?? 'phy-mech',
        topicId: exam.subjects[0]?.chapters[0]?.topics[0]?.id ?? 'phy-kinematics',
        type: 'MCQ',
        difficulty: 'Medium',
        marks: 4,
        negativeMarks: 1,
        prompt: 'Sample question statement imported from JSON payload.',
        options: [
          { label: 'A', text: 'First choice' },
          { label: 'B', text: 'Second choice' },
          { label: 'C', text: 'Third choice' },
          { label: 'D', text: 'Fourth choice' },
        ],
        correctAnswer: 'B',
        solution: 'Explain why option B is correct.',
        keyConcept: 'Imported concept',
      },
    ],
    null,
    2
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setJsonText(String(reader.result ?? ''));
      setError(null);
      setSuccessMsg(null);
    };
    reader.onerror = () => setError('Failed to read selected file.');
    reader.readAsText(file);
  };

  const handleImport = () => {
    setError(null);
    setSuccessMsg(null);
    if (!jsonText.trim()) {
      setError('Paste a JSON array or upload a .json file first.');
      return;
    }
    const res = parseImportedQuestionsJson(jsonText, exam);
    if (res.error || !res.questions) {
      setError(res.error || 'Invalid JSON structure.');
      return;
    }
    onImportQuestions(res.questions);
    setSuccessMsg(`Imported ${res.questions.length} question(s) successfully.`);
    setJsonText('');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import, Export & Data Management"
      subtitle={`Active dataset: ${exam.name} (${exam.questions.length} questions)`}
    >
      <div className="space-y-6">
        {/* Export */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            Export Current Dataset
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => exportExamToJson(exam)}
              className="btn-secondary justify-start py-3"
            >
              <FileJson className="h-4 w-4 text-brand-600" />
              <div className="text-left">
                <p className="text-sm font-semibold text-slate-800">Full JSON Backup</p>
                <p className="text-[11px] text-slate-500">Syllabus, patterns, papers & keys</p>
              </div>
              <Download className="h-4 w-4 ml-auto text-slate-400" />
            </button>
            <button
              onClick={() => exportQuestionsToCsv(exam, exam.questions)}
              className="btn-secondary justify-start py-3"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
              <div className="text-left">
                <p className="text-sm font-semibold text-slate-800">Questions CSV</p>
                <p className="text-[11px] text-slate-500">Open in Excel / Google Sheets</p>
              </div>
              <Download className="h-4 w-4 ml-auto text-slate-400" />
            </button>
          </div>
        </div>

        {/* Bulk Import */}
        <div className="border-t border-slate-100 pt-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Bulk Import Questions (JSON)
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setJsonText(sampleSnippet);
                  setError(null);
                }}
                className="text-xs font-medium text-brand-600 hover:underline"
              >
                Load sample JSON
              </button>
              <label className="btn-secondary py-1 px-2.5 text-xs cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                Choose .json file
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          </div>

          <textarea
            className="input-field font-mono text-xs min-h-[150px]"
            placeholder='Paste JSON array of questions: [{"year": 2026, "prompt": "...", "correctAnswer": "A", ...}]'
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
          />

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {successMsg && (
            <div className="flex items-start gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button onClick={handleImport} className="btn-primary">
              <Upload className="h-4 w-4" />
              Validate & Import Questions
            </button>
          </div>
        </div>

        {/* Reset */}
        <div className="border-t border-slate-100 pt-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-800">Reset Demo Workspace</p>
            <p className="text-xs text-slate-500">
              Restores default JEE Main (2019–2026) and GATE CS seed datasets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onResetDemo();
              onClose();
            }}
            className="btn-secondary text-rose-600 border-rose-200 hover:bg-rose-50"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Data
          </button>
        </div>
      </div>
    </Modal>
  );
};
