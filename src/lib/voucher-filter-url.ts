import type { VoucherStatus } from "@/types/voucher-types";

export type VoucherUrlFilters = {
	status?: VoucherStatus;
	search?: string;
	expiresFrom?: string;
	expiresTo?: string;
};

const STATUSES: VoucherStatus[] = ["sent", "booked", "redeemed", "expired", "cancelled"];
const DATE_PARAM = /^\d{4}-\d{2}-\d{2}$/;

function parseDate(value: unknown): string | undefined {
	if (typeof value !== "string" || !DATE_PARAM.test(value)) return undefined;
	return Number.isNaN(new Date(`${value}T00:00:00`).getTime()) ? undefined : value;
}

export function parseVoucherFilterParams(params: Record<string, string | string[] | undefined>): VoucherUrlFilters {
	return {
		status: STATUSES.find((status) => status === params.status),
		search: typeof params.q === "string" && params.q.trim() ? params.q.trim() : undefined,
		expiresFrom: parseDate(params.expires_from),
		expiresTo: parseDate(params.expires_to),
	};
}

export function buildVoucherFilterUrl({ status, search, expiresFrom, expiresTo }: VoucherUrlFilters): string {
	const params = new URLSearchParams();
	if (status) params.set("status", status);
	if (search) params.set("q", search);
	if (expiresFrom) params.set("expires_from", expiresFrom);
	if (expiresTo) params.set("expires_to", expiresTo);
	const query = params.toString();
	return query ? `/vouchers?${query}` : "/vouchers";
}
