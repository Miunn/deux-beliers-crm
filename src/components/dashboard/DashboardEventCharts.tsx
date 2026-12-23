"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from "@/components/ui/chart";
import type { DashboardEventsByMonth } from "@/data/dashboard-service";

const MONTHLY_CHART_CONFIG = {
	count: {
		label: "Événements",
		color: "var(--chart-1)",
	},
} satisfies ChartConfig;

type Props = {
	eventsByMonth: DashboardEventsByMonth[];
};

export default function DashboardEventCharts({ eventsByMonth }: Props) {
	const totalEventsByMonth = eventsByMonth.reduce((sum, item) => sum + item.count, 0);

	return (
		<Card className="py-0 gap-0">
			<CardHeader className="border-b py-4">
				<CardTitle className="text-base">Événements par mois</CardTitle>
				<CardDescription>12 derniers mois · {totalEventsByMonth} événements</CardDescription>
			</CardHeader>
			<CardContent className="px-6 py-4">
				{totalEventsByMonth === 0 ? (
					<p className="py-8 text-sm text-muted-foreground text-center">Aucun événement sur cette période.</p>
				) : (
					<ChartContainer config={MONTHLY_CHART_CONFIG} className="aspect-auto h-[260px] w-full">
						<BarChart accessibilityLayer data={eventsByMonth} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
							<CartesianGrid vertical={false} />
							<XAxis
								dataKey="label"
								tickLine={false}
								axisLine={false}
								tickMargin={8}
								interval="preserveStartEnd"
							/>
							<ChartTooltip content={<ChartTooltipContent />} />
							<Bar dataKey="count" fill="var(--color-count)" radius={4} />
						</BarChart>
					</ChartContainer>
				)}
			</CardContent>
		</Card>
	);
}
