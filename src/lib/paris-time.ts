/**
 * Jours calendaires à l'heure de Paris, quel que soit le fuseau du serveur ou du navigateur.
 * Un jour est représenté par une chaîne « yyyy-MM-dd ».
 */
const TIME_ZONE = "Europe/Paris";

const DAY_FORMAT = new Intl.DateTimeFormat("fr-FR", {
	timeZone: TIME_ZONE,
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
});

const DISPLAY_FORMAT = new Intl.DateTimeFormat("fr-FR", { timeZone: TIME_ZONE, dateStyle: "medium" });

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

export function parisDay(date: Date = new Date()): string {
	// Assemblé à partir des composants : l'ordre et les séparateurs propres à la langue n'interviennent pas.
	const parts = Object.fromEntries(DAY_FORMAT.formatToParts(date).map((part) => [part.type, part.value]));
	return `${parts.year}-${parts.month}-${parts.day}`;
}

export function shiftDay(day: string, days: number): string {
	return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Instant où commence ce jour à Paris (UTC+1 l'hiver, UTC+2 l'été). */
export function parisDayStart(day: string): Date {
	const utcMidnight = Date.parse(`${day}T00:00:00Z`);
	const summer = new Date(utcMidnight - 2 * HOUR_MS);
	return parisDay(summer) === day ? summer : new Date(utcMidnight - HOUR_MS);
}

export function parisDaysBetween(from: Date, to: Date): number {
	return Math.round((Date.parse(`${parisDay(to)}T00:00:00Z`) - Date.parse(`${parisDay(from)}T00:00:00Z`)) / DAY_MS);
}

export function formatParisDate(date: Date): string {
	return DISPLAY_FORMAT.format(date);
}
