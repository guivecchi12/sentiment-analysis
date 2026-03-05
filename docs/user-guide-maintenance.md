# User Guide: Setup and Maintenance

## Sentiment Analysis Dashboard — Maintenance Guide

### Table of Contents
1. [System Requirements](#system-requirements)
2. [Installation](#installation)
3. [Environment Configuration](#environment-configuration)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [Running Tests](#running-tests)
7. [Project Structure](#project-structure)
8. [Troubleshooting](#troubleshooting)

---

### 1. System Requirements

- **Node.js** 18.0 or higher
- **npm** 9.0 or higher
- **Git** for version control
- A free **HuggingFace API token** (required for live sentiment analysis)
- Modern web browser (Chrome, Firefox, Safari, or Edge)

### 2. Installation

1. Clone the repository from GitLab:

```bash
git clone <your-gitlab-repository-url>
cd sentiment-analysis
```

2. Install dependencies:

```bash
npm install
```

This installs all required packages including Next.js, React, SQLite (better-sqlite3), Recharts, and testing libraries.

### 3. Environment Configuration

1. Copy the example environment file:

```bash
cp .env.example .env.local
```

2. Open `.env.local` and add your HuggingFace API token:

```
HUGGINGFACE_API_TOKEN=hf_your_token_here
```

To obtain a token:
- Visit https://huggingface.co/settings/tokens
- Create a free account if needed
- Generate a new access token with "Read" permissions

**Important:** The `.env.local` file is excluded from version control via `.gitignore` to protect sensitive credentials.

### 4. Database Setup

The application uses **SQLite** as its database, managed through the `better-sqlite3` library. No manual database setup is required.

- **Automatic initialization:** On first startup, the application creates a `data/tweets.db` file and seeds it with data from the included `data/Tweets.csv` dataset (14,600+ tweets).
- **Database location:** `data/tweets.db` in the project root.
- **Database mode:** Write-Ahead Logging (WAL) is enabled for improved concurrent read performance.
- The database file is excluded from version control via `.gitignore`.

To reset the database, delete `data/tweets.db` and restart the application. It will re-seed from the CSV file.

### 5. Running the Application

#### Development Mode

```bash
npm run dev
```

The application starts at **http://localhost:3000**. Changes to source files trigger automatic hot reloading.

#### Production Build

```bash
npm run build
npm start
```

This creates an optimized production build and serves it on port 3000.

#### Linting

```bash
npm run lint
```

Runs ESLint to check for code quality issues.

### 6. Running Tests

The project uses **Vitest** as its test framework.

#### Run all tests once:

```bash
npm test
```

#### Run tests in watch mode (re-runs on file changes):

```bash
npm run test:watch
```

#### Test files:
- `src/lib/sentiment-analyzer.test.ts` — Tests for the sentiment analyzer class hierarchy (validation, inheritance, classification logic)
- `src/lib/tweet-repository.test.ts` — Tests for database operations (CRUD, search, filtering, aggregation, pagination)

### 7. Project Structure

```
sentiment-analysis/
├── data/
│   ├── Tweets.csv              # Source dataset (Twitter US Airline Sentiment)
│   └── tweets.db               # SQLite database (auto-generated)
├── docs/                       # Documentation files
├── public/                     # Static assets
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── airlines/       # GET: list unique airlines
│   │   │   ├── analyze/        # POST: AI sentiment analysis
│   │   │   ├── reports/        # GET: generate filtered reports
│   │   │   ├── sentiment-data/ # GET: aggregated dashboard data
│   │   │   └── tweets/         # CRUD: tweet management
│   │   │       └── [id]/       # Single tweet operations
│   │   ├── analyze/            # Live analysis page
│   │   ├── dashboard/          # Dashboard with charts
│   │   ├── reports/            # Report generation page
│   │   ├── tweets/             # Tweet search and management page
│   │   ├── layout.tsx          # Root layout with sidebar
│   │   └── page.tsx            # Home/redirect page
│   ├── components/
│   │   ├── analyze/            # Analysis form and result components
│   │   ├── dashboard/          # Chart and stats components
│   │   ├── layout/             # Sidebar, header, theme toggle
│   │   └── ui/                 # Reusable shadcn/ui components
│   ├── hooks/                  # Custom React hooks
│   └── lib/
│       ├── database.ts         # SQLite connection and schema
│       ├── sentiment-analyzer.ts # OOP sentiment analysis classes
│       ├── tweet-repository.ts # Data access layer (queries, CRUD)
│       ├── types.ts            # TypeScript interfaces
│       └── utils.ts            # Utility functions
├── .env.example                # Environment variable template
├── package.json                # Dependencies and scripts
├── vitest.config.ts            # Test configuration
└── tsconfig.json               # TypeScript configuration
```

### 8. Troubleshooting

| Issue | Solution |
|-------|----------|
| `HUGGINGFACE_API_TOKEN` error | Verify `.env.local` exists and contains a valid token |
| Database not created | Ensure the `data/` directory exists and is writable |
| Port 3000 in use | Stop other processes or set `PORT` environment variable: `PORT=3001 npm run dev` |
| Build fails with type errors | Run `npm install` to ensure all type definitions are installed |
| Tests fail | Delete `data/test-tweets.db` if it exists, then re-run tests |
| SQLite native module error | Run `npm rebuild better-sqlite3` to recompile for your platform |
| Model loading (503) on analysis | The HuggingFace model has a cold start; wait a few seconds and retry |
