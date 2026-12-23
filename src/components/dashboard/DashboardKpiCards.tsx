import Link from "next/link";
import type { DashboardKpis, DashboardReminders } from "@/data/dashboard-service";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type KpiItem = {
	label: string;
	value: number;
	href: string;
	variant?: "default" | "warning";
};

function buildKpiItems(kpis: DashboardKpis, reminders: DashboardReminders): KpiItem[] {
	return [
		{
			label: "Rappels en retard",
			value: reminders.overdue.total,
			href: "/new?reminder=overdue",
			variant: "warning",
		},
		{ label: "Rappels aujourd'hui", value: reminders.today.total, href: "/new?reminder=today" },
		{ label: "Rappels à venir (7 j)", value: reminders.next7d.total, href: "/new?reminder=next7d" },
		{ label: "Sans rappel", value: kpis.contactsWithoutReminder, href: "/new?reminder=none" },
		{ label: "Contacts actifs", value: kpis.activeContacts, href: "/new" },
		{ label: "Événements (30 j)", value: kpis.eventsLast30d, href: "/table" },
	];
}

type Props = {
	kpis: DashboardKpis;
	reminders: DashboardReminders;
};

export default function DashboardKpiCards({ kpis, reminders }: Props) {
	const items = buildKpiItems(kpis, reminders);

	return (
		<div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
			{items.map((item) => (
				<Link key={item.label} href={item.href} className="group block min-w-0">
					<Card className="h-full py-4 transition-colors group-hover:border-primary/40">
						<CardContent className="px-4">
							<p className="text-xs text-muted-foreground truncate">{item.label}</p>
							<p
								className={cn(
									"mt-1 text-2xl font-semibold tabular-nums",
									item.variant === "warning" && item.value > 0 && "text-destructive",
								)}
							>
								{item.value}
							</p>
						</CardContent>
					</Card>
				</Link>
			))}
		</div>
	);
}
