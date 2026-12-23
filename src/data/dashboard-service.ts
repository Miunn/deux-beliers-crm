import { format, startOfMonth, subDays, subMonths } from "date-fns";
import { fr } from "date-fns/locale";

import { listBackups } from "@/data/backup-service";
import { parisDay, parisDayStart, shiftDay } from "@/lib/paris-time";
import { prisma } from "@/lib/prisma";
import { ContactWithRelations } from "@/types/contact-types";

export type DashboardKpis = {
	activeContacts: number;
	archivedContacts: number;
	contactsWithoutReminder: number;
	eventsLast30d: number;
	dormantContacts: number;
};

export type DashboardReminderGroup = {
	total: number;
	contacts: ContactWithRelations[];
};

export type DashboardReminders = {
	overdue: DashboardReminderGroup;
	today: DashboardReminderGroup;
	next7d: DashboardReminderGroup;
};

export type DashboardLabelBreakdown = {
	id: string;
	label: string;
	color: string;
	count: number;
};

export type DashboardRecentEvent = {
	id: string;
	date: string;
	commentaires: string | null;
	natureLabel: string | null;
	contactId: string;
	contactName: string;
};

export type DashboardEventsByMonth = {
	month: string;
	label: string;
	count: number;
};

export type DashboardData = {
	kpis: DashboardKpis;
	reminders: DashboardReminders;
	labelBreakdown: DashboardLabelBreakdown[];
	recentEvents: DashboardRecentEvent[];
	eventsByMonth: DashboardEventsByMonth[];
	lastBackupAt: string | null;
};

const contactInclude = {
	activite: true,
	labels: true,
	kanbanColumn: true,
	events: {
		include: { nature: true },
		orderBy: { date: "desc" as const },
		take: 3,
	},
};

type ReminderRanges = Record<keyof DashboardReminders, { gte?: Date; lt: Date }>;

function getReminderRanges(): ReminderRanges {
	const day = parisDay();
	const today = parisDayStart(day);
	const tomorrow = parisDayStart(shiftDay(day, 1));

	return {
		overdue: { lt: today },
		today: { gte: today, lt: tomorrow },
		next7d: { gte: tomorrow, lt: parisDayStart(shiftDay(day, 8)) },
	};
}

async function getKpis(eventsSince: Date, dormantSince: Date): Promise<DashboardKpis> {
	const [activeContacts, archivedContacts, contactsWithoutReminder, eventsLast30d, dormantContacts] =
		await Promise.all([
			prisma.contact.count({ where: { active: true } }),
			prisma.contact.count({ where: { active: false } }),
			prisma.contact.count({
				where: { active: true, rappel: null },
			}),
			prisma.event.count({
				where: { date: { gte: eventsSince } },
			}),
			prisma.contact.count({
				where: {
					active: true,
					OR: [{ events: { none: {} } }, { events: { every: { date: { lt: dormantSince } } } }],
				},
			}),
		]);

	return {
		activeContacts,
		archivedContacts,
		contactsWithoutReminder,
		eventsLast30d,
		dormantContacts,
	};
}

const OVERDUE_SHOWN = 8;
const UPCOMING_SHOWN = 5;

async function getReminderGroup(
	rappel: ReminderRanges[keyof DashboardReminders],
	order: "asc" | "desc",
	take: number,
): Promise<DashboardReminderGroup> {
	const where = { active: true, rappel };
	const [total, contacts] = await Promise.all([
		prisma.contact.count({ where }),
		prisma.contact.findMany({
			where,
			include: contactInclude,
			orderBy: { rappel: order },
			take,
		}),
	]);

	return { total, contacts };
}

async function getReminders(): Promise<DashboardReminders> {
	const ranges = getReminderRanges();
	const [overdue, today, next7d] = await Promise.all([
		// Retards les plus récents d'abord : les très anciens ne doivent pas masquer les autres.
		getReminderGroup(ranges.overdue, "desc", OVERDUE_SHOWN),
		getReminderGroup(ranges.today, "asc", UPCOMING_SHOWN),
		getReminderGroup(ranges.next7d, "asc", UPCOMING_SHOWN),
	]);

	return { overdue, today, next7d };
}

async function getLabelBreakdown(): Promise<DashboardLabelBreakdown[]> {
	const labels = await prisma.label.findMany({
		include: {
			_count: {
				select: {
					contacts: { where: { active: true } },
				},
			},
		},
	});

	return labels
		.map((label) => ({
			id: label.id,
			label: label.label,
			color: label.color,
			count: label._count.contacts,
		}))
		.filter((label) => label.count > 0)
		.sort((a, b) => b.count - a.count)
		.slice(0, 8);
}

async function getRecentEvents(): Promise<DashboardRecentEvent[]> {
	const events = await prisma.event.findMany({
		take: 10,
		orderBy: { date: "desc" },
		include: {
			nature: true,
			contact: { select: { id: true, nom: true } },
		},
	});

	return events.map((event) => ({
		id: event.id,
		date: event.date.toISOString(),
		commentaires: event.commentaires,
		natureLabel: event.nature?.label ?? null,
		contactId: event.contact.id,
		contactName: event.contact.nom,
	}));
}

async function getLastBackupAt(): Promise<string | null> {
	const backups = await listBackups();
	return backups[0]?.createdAt ?? null;
}

const EVENT_CHART_MONTHS = 12;

async function getEventsByMonth(): Promise<DashboardEventsByMonth[]> {
	const since = startOfMonth(subMonths(new Date(), EVENT_CHART_MONTHS - 1));
	const events = await prisma.event.findMany({
		where: { date: { gte: since } },
		select: { date: true },
	});

	const buckets = new Map<string, number>();
	for (let index = EVENT_CHART_MONTHS - 1; index >= 0; index -= 1) {
		const monthStart = startOfMonth(subMonths(new Date(), index));
		buckets.set(format(monthStart, "yyyy-MM"), 0);
	}

	for (const event of events) {
		const key = format(event.date, "yyyy-MM");
		if (buckets.has(key)) {
			buckets.set(key, (buckets.get(key) ?? 0) + 1);
		}
	}

	return Array.from(buckets.entries()).map(([month, count]) => ({
		month,
		label: format(new Date(`${month}-01T00:00:00`), "MMM yy", { locale: fr }),
		count,
	}));
}

async function getDashboardData(): Promise<DashboardData> {
	const eventsSince = subDays(new Date(), 30);
	const dormantSince = subDays(new Date(), 90);

	const [kpis, reminders, labelBreakdown, recentEvents, eventsByMonth, lastBackupAt] =
		await Promise.all([
			getKpis(eventsSince, dormantSince),
			getReminders(),
			getLabelBreakdown(),
			getRecentEvents(),
			getEventsByMonth(),
			getLastBackupAt(),
		]);

	return {
		kpis,
		reminders,
		labelBreakdown,
		recentEvents,
		eventsByMonth,
		lastBackupAt,
	};
}

export const DashboardService = {
	getDashboardData,
};
