import { prisma } from "@/lib/prisma";

type CreateEventInput = {
	date: Date;
	natureId?: string;
	commentaires?: string;
};

type UpdateEventInput = Partial<CreateEventInput>;

const getByContact = async (contactId: string) => {
	return prisma.event.findMany({
		where: { contactId },
		orderBy: { date: "desc" },
		include: { nature: true },
	});
};

const getByDateRange = async (from: Date, to: Date) => {
	return prisma.event.findMany({
		where: {
			date: { gte: from, lte: to },
		},
		orderBy: { date: "asc" },
		include: { nature: true, contact: true },
	});
};

/** Rappel automatique au lendemain, sauf si le contact a déjà un rappel à venir. */
const ensureUpcomingReminder = async (contactId: string) => {
	const tomorrow = new Date();
	tomorrow.setDate(tomorrow.getDate() + 1);

	const contact = await prisma.contact.findUnique({
		where: { id: contactId },
		select: { rappel: true },
	});

	if (!contact?.rappel || contact.rappel.getTime() < tomorrow.getTime()) {
		await prisma.contact.update({
			where: { id: contactId },
			data: { rappel: tomorrow },
		});
	}
};

const create = async (contactId: string, data: CreateEventInput) => {
	const event = await prisma.event.create({
		data: {
			date: data.date,
			commentaires: data.commentaires,
			nature: data.natureId ? { connect: { id: data.natureId } } : undefined,
			contact: { connect: { id: contactId }, },
		},
		include: { nature: true },
	});

	await ensureUpcomingReminder(contactId);

	return event;
};

const update = async (id: string, data: UpdateEventInput) => {
	const event = await prisma.event.update({
		where: { id },
		data: {
			date: data.date,
			commentaires: data.commentaires,
			nature: data.natureId ? { connect: { id: data.natureId } } : undefined,
		},
		include: { nature: true },
	});

	await ensureUpcomingReminder(event.contactId);

	return event;
};

const del = async (id: string) => {
	return prisma.event.delete({ where: { id } });
};

export const EventsService = {
	getByContact,
	getByDateRange,
	create,
	delete: del,
	update,
};
