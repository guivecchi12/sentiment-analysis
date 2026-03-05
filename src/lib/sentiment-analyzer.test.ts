import { describe, it, expect } from "vitest";
import { DatasetAnalyzer, SentimentAnalyzer } from "./sentiment-analyzer";

describe("SentimentAnalyzer", () => {
  describe("validate", () => {
    const analyzer = new DatasetAnalyzer();

    it("should reject empty string", () => {
      const result = analyzer.validate("");
      expect(result.valid).toBe(false);
      expect(result.error).toBe("Text is required");
    });

    it("should reject whitespace-only string", () => {
      const result = analyzer.validate("   ");
      expect(result.valid).toBe(false);
      expect(result.error).toBe("Text cannot be empty");
    });

    it("should reject text over 5000 characters", () => {
      const longText = "a".repeat(5001);
      const result = analyzer.validate(longText);
      expect(result.valid).toBe(false);
      expect(result.error).toBe("Text must be under 5000 characters");
    });

    it("should accept valid text", () => {
      const result = analyzer.validate("This is a valid sentence.");
      expect(result.valid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    it("should reject non-string input", () => {
      const result = analyzer.validate(null as unknown as string);
      expect(result.valid).toBe(false);
    });
  });
});

describe("DatasetAnalyzer", () => {
  const analyzer = new DatasetAnalyzer();

  it("should inherit from SentimentAnalyzer", () => {
    expect(analyzer).toBeInstanceOf(SentimentAnalyzer);
  });

  it("should have model name 'keyword-heuristic'", () => {
    expect(analyzer.modelName).toBe("keyword-heuristic");
  });

  it("should classify positive text as POSITIVE", async () => {
    const result = await analyzer.analyze("This was a great and amazing experience!");
    expect(result.sentiment).toBe("POSITIVE");
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  it("should classify negative text as NEGATIVE", async () => {
    const result = await analyzer.analyze("This was terrible and awful, the worst experience.");
    expect(result.sentiment).toBe("NEGATIVE");
    expect(result.confidence).toBeGreaterThan(0.5);
  });

  it("should classify neutral text as NEUTRAL", async () => {
    const result = await analyzer.analyze("The plane departed at 3pm from gate B12.");
    expect(result.sentiment).toBe("NEUTRAL");
    expect(result.confidence).toBe(0.5);
  });

  it("should throw on empty text", async () => {
    await expect(analyzer.analyze("")).rejects.toThrow("Text is required");
  });

  it("should throw on text exceeding max length", async () => {
    const longText = "a".repeat(5001);
    await expect(analyzer.analyze(longText)).rejects.toThrow(
      "Text must be under 5000 characters"
    );
  });
});
