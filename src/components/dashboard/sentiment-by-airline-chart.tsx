"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AirlineSentiment } from "@/lib/types";

interface SentimentByAirlineChartProps {
  data: AirlineSentiment[];
}

export function SentimentByAirlineChart({
  data,
}: SentimentByAirlineChartProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sentiment by Airline</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
            <XAxis
              dataKey="airline"
              tick={{ fontSize: 12 }}
              className="fill-muted-foreground"
            />
            <YAxis className="fill-muted-foreground" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "var(--radius)",
              }}
            />
            <Legend />
            <Bar
              dataKey="positive"
              stackId="sentiment"
              fill="hsl(142, 76%, 36%)"
              name="Positive"
            />
            <Bar
              dataKey="neutral"
              stackId="sentiment"
              fill="hsl(45, 93%, 47%)"
              name="Neutral"
            />
            <Bar
              dataKey="negative"
              stackId="sentiment"
              fill="hsl(0, 84%, 60%)"
              name="Negative"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
