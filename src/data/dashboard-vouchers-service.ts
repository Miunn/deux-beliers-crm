import { fetchVoucherProducts, fetchVouchers } from "@/data/vouchers-service";
import { parisDay, shiftDay } from "@/lib/paris-time";
import type { Voucher } from "@/types/voucher-types";

export type DashboardVisit = {
	id: number;
	code: string;
	recipient: string;
	productName: string | null;
	/** Date et heure locales de la brasserie, « yyyy-MM-ddTHH:mm:ss ». */
	bookingDate: string;
};

export type DashboardVouchers = {
	createdThisMonth: number;
	createdLastMonth: number;
	upcomingVisits: DashboardVisit[];
	upcomingVisitsTotal: number;
	/** Réservés dont la visite est passée : à marquer comme utilisés. */
	pastVisits: number;
	/** Non utilisés et encore valables. */
	usable: number;
	/** Parmi eux, ceux qui expirent d'ici `expiringSoonUntil` inclus. */
	expiringSoon: number;
	/** Bornes (yyyy-MM-dd) pour construire les liens filtrés. */
	today: string;
	expiringSoonUntil: string;
};

const PER_PAGE = 100;
const TIMEOUT_MS = 10_000;
const VISITS_SHOWN = 5;
/** Les visites se réservent plusieurs semaines à l'avance : il faut relancer assez tôt. */
export const EXPIRING_SOON_DAYS = 60;

async function fetchAllVouchers(): Promise<Voucher[]> {
	const signal = AbortSignal.timeout(TIMEOUT_MS);
	const first = await fetchVouchers({ page: 1, per_page: PER_PAGE }, signal);
	const rest = await Promise.all(
		Array.from({ length: Math.max(0, first.total_pages - 1) }, (_, index) =>
			fetchVouchers({ page: index + 2, per_page: PER_PAGE }, signal),
		),
	);
	return [first, ...rest].flatMap((response) => response.items);
}

async function fetchProductNames(): Promise<Map<number, string>> {
	try {
		const { items } = await fetchVoucherProducts();
		return new Map(items.map((product) => [product.id, product.name]));
	} catch {
		// Le nom du produit est accessoire : son absence ne doit pas masquer les visites.
		return new Map();
	}
}

export async function getDashboardVouchers(): Promise<DashboardVouchers> {
	const [vouchers, productNames] = await Promise.all([fetchAllVouchers(), fetchProductNames()]);

	// WordPress renvoie des dates sans fuseau, à l'heure de Paris : on les compare comme des chaînes.
	const today = parisDay();
	const month = today.slice(0, 7);
	const lastMonth = shiftDay(`${month}-01`, -1).slice(0, 7);

	const countCreatedIn = (target: string) =>
		vouchers.filter((voucher) => voucher.status !== "cancelled" && voucher.created_at.startsWith(target)).length;

	const booked = vouchers.filter((voucher) => voucher.status === "booked" && voucher.booking_date);
	const upcoming = booked
		.filter((voucher) => voucher.booking_date!.slice(0, 10) >= today)
		.sort((a, b) => a.booking_date!.localeCompare(b.booking_date!));

	const expiringSoonUntil = shiftDay(today, EXPIRING_SOON_DAYS);
	const usable = vouchers.filter(
		(voucher) => voucher.status === "sent" && (!voucher.expires_at || voucher.expires_at.slice(0, 10) >= today),
	);
	const expiringSoon = usable.filter(
		(voucher) => voucher.expires_at && voucher.expires_at.slice(0, 10) <= expiringSoonUntil,
	);

	return {
		createdThisMonth: countCreatedIn(month),
		createdLastMonth: countCreatedIn(lastMonth),
		upcomingVisits: upcoming.slice(0, VISITS_SHOWN).map((voucher) => ({
			id: voucher.id,
			code: voucher.code,
			recipient: voucher.recipient_name || voucher.recipient_email || "—",
			productName: productNames.get(voucher.product_id) ?? null,
			bookingDate: voucher.booking_date!.replace(" ", "T").slice(0, 19),
		})),
		upcomingVisitsTotal: upcoming.length,
		pastVisits: booked.length - upcoming.length,
		usable: usable.length,
		expiringSoon: expiringSoon.length,
		today,
		expiringSoonUntil,
	};
}
