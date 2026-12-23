"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";

import ContactActionDialogs from "@/components/dialogs/ContactActionDialogs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardReminderGroup, DashboardReminders } from "@/data/dashboard-service";
import { formatParisDate, parisDaysBetween } from "@/lib/paris-time";
import { cn } from "@/lib/utils";
import { ContactWithRelations } from "@/types/contact-types";

type Props = {
	reminders: DashboardReminders;
};

const GROUPS: { key: keyof DashboardReminders; title: string; href: string }[] = [
	{ key: "today", title: "Aujourd'hui", href: "/new?reminder=today" },
	{ key: "next7d", title: "7 prochains jours", href: "/new?reminder=next7d" },
	{ key: "overdue", title: "En retard", href: "/new?reminder=overdue" },
];

function ReminderRow({
	contact,
	overdue,
	onDialogClose,
}: {
	contact: ContactWithRelations;
	overdue: boolean;
	onDialogClose: () => void;
}) {
	return (
		<li className="flex items-start justify-between gap-3 px-6 py-3">
			<div className="min-w-0 space-y-1">
				<Link href={`/new?q=${encodeURIComponent(contact.nom)}`} className="font-medium hover:underline">
					{contact.nom}
				</Link>
				<p className="text-sm text-muted-foreground truncate">
					{[contact.activite?.label, contact.ville, contact.telephone].filter(Boolean).join(" · ") || "—"}
				</p>
				{contact.rappel ? (
					<p className={cn("flex items-center gap-1 text-sm", overdue && "text-destructive")}>
						<Bell className="size-3.5 shrink-0" />
						{formatParisDate(new Date(contact.rappel))}
						{overdue ? ` · ${parisDaysBetween(new Date(contact.rappel), new Date())} j de retard` : ""}
					</p>
				) : null}
			</div>
			<ContactActionDialogs
				contact={contact}
				layout="inline"
				showDelete={false}
				onDialogClose={onDialogClose}
			/>
		</li>
	);
}

function ReminderGroup({
	title,
	href,
	group,
	overdue,
	onDialogClose,
}: {
	title: string;
	href: string;
	group: DashboardReminderGroup;
	overdue: boolean;
	onDialogClose: () => void;
}) {
	return (
		<section>
			<div className="flex items-center justify-between gap-2 bg-muted/50 px-6 py-2 text-sm">
				<h3 className="font-medium">
					{title} · <span className="tabular-nums">{group.total}</span>
				</h3>
				{group.total > group.contacts.length ? (
					<Link href={href} className="text-muted-foreground hover:text-foreground hover:underline">
						Voir les {group.total}
					</Link>
				) : null}
			</div>
			{group.contacts.length === 0 ? (
				<p className="px-6 py-3 text-sm text-muted-foreground">Aucun rappel.</p>
			) : (
				<ul className="divide-y">
					{group.contacts.map((contact) => (
						<ReminderRow
							key={contact.id}
							contact={contact}
							overdue={overdue}
							onDialogClose={onDialogClose}
						/>
					))}
				</ul>
			)}
		</section>
	);
}

export default function DashboardPriorityList({ reminders }: Props) {
	const router = useRouter();

	return (
		<Card className="py-0 gap-0">
			<CardHeader className="border-b py-4">
				<CardTitle className="text-base">Rappels à traiter</CardTitle>
			</CardHeader>
			<CardContent className="px-0 py-0">
				{GROUPS.map(({ key, title, href }) => (
					<ReminderGroup
						key={key}
						title={title}
						href={href}
						group={reminders[key]}
						overdue={key === "overdue"}
						onDialogClose={() => router.refresh()}
					/>
				))}
			</CardContent>
		</Card>
	);
}
