// Base class demonstrating encapsulation, inheritance, and polymorphism

export abstract class SentimentAnalyzer {
  private _modelName: string;
  private _maxRetries: number;

  constructor(modelName: string, maxRetries: number = 3) {
    this._modelName = modelName;
    this._maxRetries = maxRetries;
  }

  get modelName(): string {
    return this._modelName;
  }

  get maxRetries(): number {
    return this._maxRetries;
  }

  abstract analyze(
    text: string
  ): Promise<{ sentiment: string; confidence: number }>;

  protected normalizeSentiment(label: string): string {
    return label.toUpperCase();
  }

  validate(text: string): { valid: boolean; error?: string } {
    if (!text || typeof text !== "string") {
      return { valid: false, error: "Text is required" };
    }
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      return { valid: false, error: "Text cannot be empty" };
    }
    if (trimmed.length > 5000) {
      return { valid: false, error: "Text must be under 5000 characters" };
    }
    return { valid: true };
  }
}

export class HuggingFaceAnalyzer extends SentimentAnalyzer {
  private _apiUrl: string;
  private _token: string;
  private _retryDelay: number;

  constructor(token: string, retryDelay: number = 2000) {
    super("distilbert/distilbert-base-uncased-finetuned-sst-2-english");
    this._apiUrl = `https://router.huggingface.co/hf-inference/models/${this.modelName}`;
    this._token = token;
    this._retryDelay = retryDelay;
  }

  async analyze(
    text: string
  ): Promise<{ sentiment: string; confidence: number }> {
    const validation = this.validate(text);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      const response = await fetch(this._apiUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this._token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: text.trim() }),
      });

      if (response.status === 503 && attempt < this.maxRetries - 1) {
        await new Promise((resolve) => setTimeout(resolve, this._retryDelay));
        continue;
      }

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`API error: ${errorBody}`);
      }

      const result = await response.json();
      return this.parseResult(result);
    }

    throw new Error("Failed after retries");
  }

  private parseResult(result: { label: string; score: number }[][]): {
    sentiment: string;
    confidence: number;
  } {
    const scores = result[0];
    const positive = scores.find((s) => s.label === "POSITIVE");
    const negative = scores.find((s) => s.label === "NEGATIVE");
    const posScore = positive?.score ?? 0;
    const negScore = negative?.score ?? 0;

    return {
      sentiment: this.normalizeSentiment(
        posScore >= negScore ? "positive" : "negative"
      ),
      confidence: Math.max(posScore, negScore),
    };
  }
}

export class DatasetAnalyzer extends SentimentAnalyzer {
  private _positiveWords: Set<string>;
  private _negativeWords: Set<string>;

  constructor() {
    super("keyword-heuristic");
    this._positiveWords = new Set([
      "great",
      "good",
      "excellent",
      "amazing",
      "love",
      "best",
      "happy",
      "wonderful",
      "fantastic",
      "awesome",
      "thank",
      "thanks",
      "pleasant",
      "smooth",
      "friendly",
    ]);
    this._negativeWords = new Set([
      "bad",
      "worst",
      "terrible",
      "awful",
      "hate",
      "horrible",
      "delayed",
      "cancelled",
      "lost",
      "rude",
      "poor",
      "never",
      "disappointed",
      "frustrating",
      "broken",
    ]);
  }

  async analyze(
    text: string
  ): Promise<{ sentiment: string; confidence: number }> {
    const validation = this.validate(text);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const words = text.toLowerCase().split(/\s+/);
    let posCount = 0;
    let negCount = 0;

    for (const word of words) {
      const cleaned = word.replace(/[^a-z]/g, "");
      if (this._positiveWords.has(cleaned)) posCount++;
      if (this._negativeWords.has(cleaned)) negCount++;
    }

    const total = posCount + negCount;
    if (total === 0) {
      return { sentiment: "NEUTRAL", confidence: 0.5 };
    }

    const sentiment = posCount >= negCount ? "POSITIVE" : "NEGATIVE";
    const confidence = Math.max(posCount, negCount) / total;

    return {
      sentiment: this.normalizeSentiment(sentiment),
      confidence,
    };
  }
}
