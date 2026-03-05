"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface TweetRow {
  id: number;
  tweet_id: string;
  airline_sentiment: "positive" | "negative" | "neutral";
  airline_sentiment_confidence: number;
  negativereason: string;
  negativereason_confidence: number;
  airline: string;
  name: string;
  retweet_count: number;
  text: string;
  tweet_created: string;
  tweet_location: string;
  user_timezone: string;
  created_at: string;
  updated_at: string;
}

interface PaginatedResult {
  data: TweetRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface TweetFormData {
  airline: string;
  airline_sentiment: "positive" | "negative" | "neutral";
  text: string;
  name: string;
  tweet_location: string;
}

const SENTIMENTS = ["positive", "negative", "neutral"] as const;

const sentimentBadgeClasses: Record<string, string> = {
  positive:
    "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  negative: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  neutral:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
};

function TweetForm({
  airlines,
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  airlines: string[];
  initialData?: TweetFormData;
  onSubmit: (data: TweetFormData) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) {
  const [form, setForm] = useState<TweetFormData>(
    initialData ?? {
      airline: "",
      airline_sentiment: "neutral",
      text: "",
      name: "",
      tweet_location: "",
    }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!form.text.trim()) newErrors.text = "Text is required";
    if (!form.airline) newErrors.airline = "Airline is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">
            Airline <span className="text-red-500">*</span>
          </label>
          <select
            value={form.airline}
            onChange={(e) => setForm({ ...form, airline: e.target.value })}
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <option value="">Select airline...</option>
            {airlines.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
          {errors.airline && (
            <p className="text-xs text-red-500">{errors.airline}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Sentiment</label>
          <select
            value={form.airline_sentiment}
            onChange={(e) =>
              setForm({
                ...form,
                airline_sentiment: e.target.value as TweetFormData["airline_sentiment"],
              })
            }
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            {SENTIMENTS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium">
          Text <span className="text-red-500">*</span>
        </label>
        <textarea
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          rows={3}
          className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          placeholder="Tweet text..."
        />
        {errors.text && (
          <p className="text-xs text-red-500">{errors.text}</p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Name</label>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Author name"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Location</label>
          <Input
            value={form.tweet_location}
            onChange={(e) =>
              setForm({ ...form, tweet_location: e.target.value })
            }
            placeholder="Location"
          />
        </div>
      </div>

      <div className="flex gap-2 justify-end">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {initialData ? "Update" : "Create"}
        </Button>
      </div>
    </form>
  );
}

export default function TweetsPage() {
  const [tweets, setTweets] = useState<PaginatedResult | null>(null);
  const [airlines, setAirlines] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [query, setQuery] = useState("");
  const [airlineFilter, setAirlineFilter] = useState("");
  const [sentimentFilter, setSentimentFilter] = useState("");
  const [page, setPage] = useState(1);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingTweet, setEditingTweet] = useState<TweetRow | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  const fetchTweets = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set("query", query.trim());
      if (airlineFilter) params.set("airline", airlineFilter);
      if (sentimentFilter) params.set("sentiment", sentimentFilter);
      params.set("page", page.toString());
      params.set("limit", "20");

      const res = await fetch(`/api/tweets?${params}`);
      if (!res.ok) throw new Error("Failed to fetch tweets");
      const data = await res.json();
      setTweets(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }, [query, airlineFilter, sentimentFilter, page]);

  const fetchAirlines = useCallback(async () => {
    try {
      const res = await fetch("/api/airlines");
      if (!res.ok) return;
      const data = await res.json();
      setAirlines(data);
    } catch {
      // Silently fail for airlines
    }
  }, []);

  useEffect(() => {
    fetchAirlines();
  }, [fetchAirlines]);

  useEffect(() => {
    fetchTweets();
  }, [fetchTweets]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchTweets();
  };

  const handleCreate = async (data: TweetFormData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/tweets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.errors?.join(", ") || "Failed to create tweet");
      }
      setShowForm(false);
      fetchTweets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create tweet");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (data: TweetFormData) => {
    if (!editingTweet) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/tweets/${editingTweet.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.errors?.join(", ") || "Failed to update tweet");
      }
      setEditingTweet(null);
      fetchTweets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update tweet");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/tweets/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete tweet");
      setDeleteConfirmId(null);
      fetchTweets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete tweet");
    }
  };

  const truncateText = (text: string, maxLen: number = 80) =>
    text.length > maxLen ? text.slice(0, maxLen) + "..." : text;

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tweets</h1>
          <p className="text-muted-foreground">
            Search, manage, and analyze tweet records
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingTweet(null);
            setShowForm(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Tweet
        </Button>
      </div>

      {/* Add / Edit Form */}
      {(showForm || editingTweet) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {editingTweet ? "Edit Tweet" : "Add New Tweet"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TweetForm
              airlines={airlines}
              initialData={
                editingTweet
                  ? {
                      airline: editingTweet.airline,
                      airline_sentiment: editingTweet.airline_sentiment,
                      text: editingTweet.text,
                      name: editingTweet.name || "",
                      tweet_location: editingTweet.tweet_location || "",
                    }
                  : undefined
              }
              onSubmit={editingTweet ? handleUpdate : handleCreate}
              onCancel={() => {
                setShowForm(false);
                setEditingTweet(null);
              }}
              isSubmitting={isSubmitting}
            />
          </CardContent>
        </Card>
      )}

      {/* Search & Filters */}
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tweets..."
                className="pl-9"
              />
            </div>
            <select
              value={airlineFilter}
              onChange={(e) => {
                setAirlineFilter(e.target.value);
                setPage(1);
              }}
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">All Airlines</option>
              {airlines.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <select
              value={sentimentFilter}
              onChange={(e) => {
                setSentimentFilter(e.target.value);
                setPage(1);
              }}
              className="flex h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">All Sentiments</option>
              {SENTIMENTS.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
            <Button type="submit">
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
          <span>{error}</span>
          <button onClick={() => setError(null)}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Results */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-lg">
            Results
            {tweets && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({tweets.total.toLocaleString()} total)
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : !tweets || tweets.data.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground">
              No tweets found.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        ID
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Airline
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Sentiment
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Text
                      </th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">
                        Date
                      </th>
                      <th className="pb-3 font-medium text-muted-foreground">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tweets.data.map((tweet) => (
                      <tr
                        key={tweet.id}
                        className="border-b last:border-0 hover:bg-muted/50"
                      >
                        <td className="py-3 pr-4 tabular-nums">{tweet.id}</td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          {tweet.airline}
                        </td>
                        <td className="py-3 pr-4">
                          <Badge
                            variant="secondary"
                            className={
                              sentimentBadgeClasses[tweet.airline_sentiment]
                            }
                          >
                            {tweet.airline_sentiment}
                          </Badge>
                        </td>
                        <td
                          className="py-3 pr-4 max-w-xs"
                          title={tweet.text}
                        >
                          {truncateText(tweet.text)}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          {formatDate(tweet.tweet_created)}
                        </td>
                        <td className="py-3">
                          {deleteConfirmId === tweet.id ? (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-muted-foreground">
                                Delete?
                              </span>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDelete(tweet.id)}
                              >
                                Yes
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setDeleteConfirmId(null)}
                              >
                                No
                              </Button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setShowForm(false);
                                  setEditingTweet(tweet);
                                  window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setDeleteConfirmId(tweet.id)}
                              >
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {tweets.totalPages > 1 && (
                <div className="flex items-center justify-between pt-4">
                  <p className="text-sm text-muted-foreground">
                    Page {tweets.page} of {tweets.totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={tweets.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      <ChevronLeft className="mr-1 h-4 w-4" />
                      Previous
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={tweets.page >= tweets.totalPages}
                      onClick={() => setPage((p) => p + 1)}
                    >
                      Next
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
