# PYQ Analyser

A modern, interactive **Previous Year Question (PYQ) Paper Analyser** built with **React 18, TypeScript, Vite, Tailwind CSS, and Recharts**. It implements all 9 core pillars of exam paper analysis out of the box with two rich multi-year datasets (**JEE Main 2019–2026** and **GATE CS 2019–2026**), full client-side persistence (`localStorage`), bulk JSON import/export, CSV export, and self-test answer key verification.

---

## Core Features (All 9 Requirements)

1. **Previous 5–10 Years' Question Papers Archive** — Browse papers across years, filter by difficulty, inspect mapped questions per paper, and add/remove papers with validation.
2. **Official Syllabus Mapper** — Hierarchical **Subject → Chapter → Topic** tree showing mapped question counts, coverage percentage, unmapped-question detection, and custom topic creation.
3. **Exam Pattern Blueprint** — Year-by-year total questions, attemptable questions, marks, duration, exam mode, and section-wise marking schemes (including negative marking changes).
4. **Topic-Wise Classification** — Searchable, filterable question bank organized by subject, chapter, topic, difficulty, format (MCQ/MSQ/Numerical), and year — with Add/Edit/Delete support.
5. **Frequency Analysis** — Identifies repeatedly tested topics with **Hot / Frequent / Moderate / Rare** badges, Top-10 bar chart, and an interactive **Topic × Year Appearance Heatmap**.
6. **Difficulty Analysis** — Classifies questions as Easy, Medium, or Hard with overall donut breakdown, stacked yearly bar chart, subject-wise comparison, and average solve-time benchmarks.
7. **Weightage & ROI Analysis** — Marks share by chapter, horizontal weightage chart, **ROI Quadrant Scatter Plot** (Difficulty vs. Marks Share highlighting *Score Boosters*), and sortable summary table.
8. **Answer & Solution Keys** — Verified answer keys with step-by-step worked solutions, verification toggles, and an interactive **Self-Test Mode** that scores MCQ, MSQ, and Numerical attempts with negative marking.
9. **Trend Analysis** — Multi-year difficulty index trajectory, numerical-format share shift, subject marks trends, **Chapter Momentum** (Rising / Stable / Declining with sparklines), and pattern evolution timeline.

---

## Tech Stack

- **Frontend:** React 18, TypeScript (strict mode), Vite 5
- **Styling:** Tailwind CSS 3 (`Inter`, `Plus Jakarta Sans`, `JetBrains Mono`)
- **Charts:** Recharts 2
- **Icons:** Lucide React
- **Persistence:** Browser `localStorage` with JSON/CSV export and validated JSON bulk import

---

## Project Structure

```text
pyq-analyser/
├── .env.example              # Environment variable placeholders
├── .gitignore
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── config/env.ts         # Centralized typed env config
    ├── data/
    │   ├── jeeMainSeed.ts    # JEE Main (PCM) 2019–2026 dataset
    │   ├── gateCsSeed.ts     # GATE CS 2019–2026 dataset
    │   └── seedExams.ts
    ├── types/pyq.ts          # Domain models & analytics types
    ├── utils/
    │   ├── analytics.ts      # Frequency, weightage, difficulty, trend engine
    │   ├── storage.ts        # localStorage, CSV/JSON export & import parser
    │   └── validation.ts     # Form input validation helpers
    ├── components/
    │   ├── ErrorBoundary.tsx
    │   ├── ui/               # Badges, Modal, StatCard, EmptyState
    │   ├── modals/           # QuestionFormModal, ImportExportModal
    │   ├── OverviewView.tsx
    │   ├── PapersView.tsx
    │   ├── SyllabusView.tsx
    │   ├── PatternView.tsx
    │   ├── QuestionsView.tsx
    │   ├── FrequencyView.tsx
    │   ├── DifficultyView.tsx
    │   ├── WeightageView.tsx
    │   ├── SolutionsView.tsx
    │   └── TrendsView.tsx
    ├── App.tsx
    └── main.tsx
```

---

## Getting Started

### Prerequisites
- Node.js **18+**
- npm **8+**

### Installation

```bash
git clone <YOUR_GITHUB_REPO_URL>
cd pyq-analyser
npm install
```

### Environment Variables

Copy `.env.example` to `.env.local` and adjust if needed (all variables are optional and have safe defaults):

```bash
cp .env.example .env.local
```

| Variable | Description | Default |
|---|---|---|
| `VITE_APP_NAME` | Branding title shown in the sidebar | `PYQ Analyser` |
| `VITE_APP_TAGLINE` | Subtitle metadata | `Previous Year Question Intelligence` |
| `VITE_DEFAULT_EXAM_ID` | Dataset opened on first visit (`jee-main` or `gate-cs`) | `jee-main` |
| `VITE_STORAGE_KEY` | `localStorage` namespace key | `pyq_analyser_workspace_v1` |
| `VITE_API_BASE_URL` | Optional future backend API base URL | *(empty)* |

> Never commit `.env` or `.env.local` files containing secrets.

### Development Server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Typecheck & Production Build

```bash
npm run typecheck
npm run build
npm run preview
```

---

## Importing Your Own Questions

Open **Import / Export Data** from the sidebar footer, click **Load sample JSON** to inspect the schema, and paste or upload a `.json` file containing an array of question objects. All records are validated before being added to your local workspace.

---

## License

MIT
