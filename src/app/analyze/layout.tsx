import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Analysis | Sentiment Analysis",
  description: "Analyze text sentiment in real-time using AI",
};

export default function AnalyzeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
