# Sentiment Analysis Dashboard

A professional sentiment analysis dashboard built with Next.js that visualizes the Twitter US Airline Sentiment dataset and provides live AI-powered text analysis.

## Features

- **Interactive Dashboard** — Visualize 14,600+ tweets across 6 US airlines with donut charts, stacked bar charts, area charts, and more
- **Live Sentiment Analysis** — Analyze any text in real-time using a HuggingFace AI model (DistilBERT)
- **Dark/Light Mode** — Full theme support across all components and charts
- **Responsive Design** — Collapsible sidebar and responsive chart layouts for mobile and desktop

## Tech Stack

- **Next.js 15** (App Router, TypeScript)
- **Tailwind CSS** + **shadcn/ui** (New York style, Zinc base)
- **Recharts** for data visualizations
- **HuggingFace Inference API** for live sentiment analysis
- **PapaParse** for server-side CSV parsing
- **next-themes** for dark/light mode
- **date-fns** for date formatting

## Getting Started

### Prerequisites

- Node.js 18+
- A free [HuggingFace API token](https://huggingface.co/settings/tokens)

### Installation

```bash
npm install
```

### Environment Setup

Copy the example env file and add your HuggingFace token:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your token:

```
HUGGINGFACE_API_TOKEN=hf_your_token_here
```

### Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the dashboard.

## Project Structure

```
src/
├── app/
│   ├── dashboard/       # Server component — charts with server-parsed CSV data
│   ├── analyze/         # Client component — live AI sentiment analysis
│   └── api/
│       ├── sentiment-data/  # GET: aggregated dataset JSON
│       └── analyze/         # POST: proxies to HuggingFace API
├── components/
│   ├── layout/          # Sidebar, header, theme toggle
│   ├── dashboard/       # Stats cards and chart components
│   └── analyze/         # Text input, result display, history
├── lib/
│   ├── types.ts         # TypeScript interfaces
│   └── csv-parser.ts    # Server-side CSV parsing and aggregation
└── hooks/
    └── use-analysis-history.ts  # Session state for analyzed texts
```

## Dataset

The dashboard uses the [Twitter US Airline Sentiment](https://www.kaggle.com/datasets/crowdflower/twitter-airline-sentiment) dataset from Kaggle, containing tweets about 6 major US airlines labeled as positive, negative, or neutral.

To download the original dataset (requires Kaggle CLI):

```bash
./scripts/download-dataset.sh
```

## Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Dashboard page | Server component | CSV parsed server-side, no large file sent to client |
| Chart components | Client components | Recharts requires browser APIs |
| HuggingFace calls | API route proxy | Hides token from client, handles cold-start retries |
| Analysis history | React state only | Session-scoped, no persistence needed |
