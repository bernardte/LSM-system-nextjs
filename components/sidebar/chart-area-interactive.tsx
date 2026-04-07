"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig
} from "@/components/ui/chart";
import { useMemo } from "react";

export const description = "An interactive area chart";

//dummy data for the last 30 days
// const dummyEnrollmentsData: { date: string; enrollments: number }[] = [];

// for (let i = 1; i <= 30; i++) {
//   const day = i.toString().padStart(2, "0"); // format as 01, 02, ...
//   const enrollments = Math.floor(Math.random() * 25) + 5; // random between 5-29
//   dummyEnrollmentsData.push({
//     date: `2026-01-${day}`,
//     enrollments
//   });
// }

// hover tooltip content
const chartConfig = {
  enrollments: {
    label: "Enrollments",
    color: "var(--chart-1)"
  }
} satisfies ChartConfig;

interface ChartAreaInteractiveProps {
  data: { date: string; enrollment: number }[];
}
export function ChartAreaInteractive({ data } : ChartAreaInteractiveProps) {

  const totalEnrollments = useMemo(() => data.reduce((acc, curr) => acc + curr.enrollment, 0), [data])

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Total Enrollments</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            Total Enrollments for the last 30 days: {totalEnrollments}
          </span>
          <span className="@[540px]/card:hidden">Last 30 days: {totalEnrollments}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <BarChart data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey={"date"}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={"preserveStartEnd"}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric"
                });
              }}
            />

            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-[150px]"
                  labelFormatter={(value) => {
                    const date = new Date(value);
                    return date.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric"
                    });
                  }}
                />
              }
            />
            <Bar dataKey={"enrollment"} fill="var(--color-enrollments)" />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
