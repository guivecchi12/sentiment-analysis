# User Guide: Application Usage

## Sentiment Analysis Dashboard — End User Guide

### Table of Contents
1. [Overview](#overview)
2. [Navigating the Application](#navigating-the-application)
3. [Dashboard](#dashboard)
4. [Tweet Management](#tweet-management)
5. [Reports](#reports)
6. [Live Sentiment Analysis](#live-sentiment-analysis)
7. [Theme Toggle](#theme-toggle)

---

### 1. Overview

The Sentiment Analysis Dashboard is a web application that visualizes sentiment data from over 14,600 tweets about six major US airlines. It provides interactive charts, searchable tweet data, report generation, and AI-powered live text analysis.

### 2. Navigating the Application

The application uses a sidebar navigation on the left side of the screen. The sidebar contains links to each section:

- **Dashboard** — Overview charts and statistics
- **Tweets** — Search, view, add, edit, and delete tweet records
- **Reports** — Generate and export sentiment reports
- **Live Analysis** — Analyze any text for sentiment using AI

On mobile devices, the sidebar collapses and can be opened using the menu button in the header.

### 3. Dashboard

The Dashboard page displays an overview of the entire tweet dataset through interactive charts and summary statistics.

#### Stats Cards
At the top of the page, four cards display:
- **Total Tweets** — The total number of tweets in the database
- **Positive** — Number of tweets classified as positive
- **Negative** — Number of tweets classified as negative
- **Airlines** — Number of unique airlines in the dataset

#### Charts
- **Overall Sentiment** — A donut chart showing the distribution of positive, negative, and neutral tweets
- **Sentiment by Airline** — A stacked bar chart comparing sentiment across each airline
- **Sentiment Timeline** — An area chart showing sentiment trends over time
- **Top Negative Reasons** — A horizontal bar chart showing the most common reasons for negative tweets

All charts are interactive. Hover over data points to see detailed values in tooltips.

### 4. Tweet Management

The Tweets page allows you to search, view, add, edit, and delete tweet records in the database.

#### Searching Tweets
1. Use the **search bar** at the top to search by tweet text (keyword search)
2. Use the **Airline** dropdown to filter by a specific airline
3. Use the **Sentiment** dropdown to filter by positive, negative, or neutral
4. Filters can be combined — for example, search for "delay" within "United" tweets that are "negative"
5. Results update automatically when filters change

#### Viewing Results
- Results display in a table with columns: ID, Airline, Sentiment, Text, Date, and Actions
- Sentiment is shown as a colored badge (green for positive, red for negative, amber for neutral)
- Long tweet text is truncated; hover over it to see the full text
- The total number of matching results is shown in the card header
- Use **Previous** and **Next** buttons to navigate between pages

#### Adding a Tweet
1. Click the **Add Tweet** button at the top of the page
2. Fill out the form:
   - **Airline** (required) — Select from the dropdown
   - **Sentiment** (required) — Select positive, negative, or neutral
   - **Text** (required) — Enter the tweet content
   - **Author Name** — Enter the tweet author's name
   - **Location** — Enter the tweet location
3. Click **Save** to add the tweet, or **Cancel** to discard

#### Editing a Tweet
1. Click the **pencil icon** in the Actions column of any tweet row
2. The edit form appears at the top of the page, pre-populated with the tweet's data
3. Modify any fields as needed
4. Click **Save** to apply changes, or **Cancel** to discard

#### Deleting a Tweet
1. Click the **trash icon** in the Actions column of any tweet row
2. A confirmation prompt appears with **Yes** and **No** buttons
3. Click **Yes** to permanently delete the tweet, or **No** to cancel

### 5. Reports

The Reports page generates tabular reports summarizing sentiment data across airlines.

#### Generating a Report
1. Optionally apply filters:
   - **Airline** — Filter to a specific airline
   - **Sentiment** — Filter by sentiment type
   - **Start Date** — Filter tweets from this date onward
   - **End Date** — Filter tweets up to this date
2. Click **Generate Report**
3. The report displays in a table with the following columns:
   - **Airline** — The airline name
   - **Total Tweets** — Number of tweets for that airline
   - **Positive / Negative / Neutral** — Raw counts for each sentiment
   - **Positive % / Negative % / Neutral %** — Percentage breakdowns shown as colored badges

#### Report Details
- The report title is displayed at the top of the results
- A timestamp shows when the report was generated
- All data reflects current database contents, including any tweets you have added, edited, or deleted

#### Exporting a Report
1. After generating a report, click the **Export CSV** button
2. A CSV file downloads to your computer containing all the report data
3. The CSV can be opened in spreadsheet applications such as Microsoft Excel or Google Sheets

### 6. Live Sentiment Analysis

The Live Analysis page uses an AI model (DistilBERT via HuggingFace) to analyze the sentiment of any text you enter.

#### Analyzing Text
1. Enter or paste text into the text area on the left side of the page
2. Click **Analyze**
3. The result appears below the form, showing:
   - The detected **sentiment** (POSITIVE or NEGATIVE)
   - A **confidence score** indicating how certain the model is
   - A visual **score bar** showing positive vs. negative probabilities

#### Analysis History
- Each analysis you run is added to the **History** panel on the right side
- The history shows the text snippet, sentiment result, confidence, and timestamp
- History is session-based — it clears when you close or refresh the page
- Click **Clear History** to remove all entries

#### Notes
- The AI model may take a few seconds on the first request (cold start)
- If you see a "model is loading" message, wait a moment and try again
- The model works best with English text
- Maximum text length is 5,000 characters

### 7. Theme Toggle

The application supports both light and dark modes:

1. Click the **sun/moon icon** in the top-right corner of the header
2. Select **Light**, **Dark**, or **System** (follows your operating system preference)
3. All pages, charts, and components adapt to the selected theme
