import Link from "next/link";
import { CalendarCheck } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
	EXPIRING_SOON_DAYS,
	type DashboardVouchers as VouchersData,
	getDashboardVouchers,
} from "@/data/dashboard-vouchers-service";
import { buildVoucherFilterUrl } from "@/lib/voucher-filter-url";
import { cn } from "@/lib/utils";

function formatVisitDate(value: string) {
	return new Intl.DateTimeFormat("fr-FR", {
		weekday: "short",
		day: "numeric",
		month: "short",
		hour: "2-digit",
		minute: "2-digit",
	}).format(new Date(value));
}

function VouchersCard({ children }: { children: React.ReactNode }) {
	return (
		<Card className="py-0 gap-0">
			<CardHeader className="border-b py-4">
				<div className="flex items-center justify-between gap-2">
					<CardTitle className="text-base">Bons de visite</CardTitle>
					<Link
						href="/vouchers"
						className="text-sm text-muted-foreground hover:text-foreground hover:underline"
					>
						Voir les bons
					</Link>
				</div>
			</CardHeader>
			<CardContent className="px-0 py-0">{children}</CardContent>
		</Card>
	);
}

function Stat({
	label,
	value,
	hint,
	href,
	warning = false,
}: {
	label: string;
	value: number;
	hint?: string;
	href?: string;
	warning?: boolean;
}) {
	const content = (
		<>
			<p className="text-xs text-muted-foreground">{label}</p>
			<p className={cn("mt-1 text-2xl font-semibold tabular-nums", warning && value > 0 && "text-destructive")}>
				{value}
			</p>
			{hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
		</>
	);

	return href ? (
		<Link href={href} className="block px-6 py-4 transition-colors hover:bg-muted/50">
			{content}
		</Link>
	) : (
		<div className="px-6 py-4">{content}</div>
	);
}

export function DashboardVouchersSkeleton() {
	return (
		<VouchersCard>
			<div className="space-y-3 px-6 py-4">
				{Array.from({ length: 5 }).map((_, index) => (
					<Skeleton key={index} className="h-10 w-full" />
				))}
			</div>
		</VouchersCard>
	);
}

export default async function DashboardVouchers() {
	let data: VouchersData;
	try {
		data = await getDashboardVouchers();
	} catch (error) {
		console.error("Tableau de bord : bons de visite indisponibles", error);
		return (
			<VouchersCard>
				<p className="px-6 py-6 text-sm text-muted-foreground">
					Les bons de visite sont indisponibles pour le moment. Le reste du tableau de bord n&apos;est pas
					concerné.
				</p>
			</VouchersCard>
		);
	}

	return (
		<VouchersCard>
			<div className="grid grid-cols-3 divide-x border-b">
				<Stat
					label="Créés ce mois-ci"
					value={data.createdThisMonth}
					hint={`${data.createdLastMonth} le mois dernier`}
				/>
				<Stat
					label="À utiliser"
					value={data.usable}
					href={buildVoucherFilterUrl({ status: "sent", expiresFrom: data.today })}
				/>
				<Stat
					label="Bientôt périmés"
					value={data.expiringSoon}
					hint={`sous ${EXPIRING_SOON_DAYS} jours`}
					href={buildVoucherFilterUrl({
						status: "sent",
						expiresFrom: data.today,
						expiresTo: data.expiringSoonUntil,
					})}
					warning
				/>
			</div>

			<div className="flex items-center justify-between gap-2 px-6 pt-4 pb-1 text-sm">
				<p className="font-medium">Prochaines visites · {data.upcomingVisitsTotal}</p>
				{data.pastVisits > 0 ? (
					<Link href={buildVoucherFilterUrl({ status: "booked" })} className="text-destructive hover:underline">
						{data.pastVisits} visite{data.pastVisits > 1 ? "s passées" : " passée"} à clôturer
					</Link>
				) : null}
			</div>
			{data.upcomingVisits.length === 0 ? (
				<p className="px-6 pt-2 pb-6 text-sm text-muted-foreground">Aucune visite réservée.</p>
			) : (
				<ul className="divide-y">
					{data.upcomingVisits.map((visit) => (
						<li key={visit.id} className="flex items-start justify-between gap-3 px-6 py-3">
							<div className="min-w-0">
								<Link
									href={buildVoucherFilterUrl({ search: visit.code })}
									className="block truncate font-medium hover:underline"
								>
									{visit.recipient}
								</Link>
								{visit.productName ? (
									<p className="truncate text-sm text-muted-foreground">{visit.productName}</p>
								) : null}
							</div>
							<p className="flex shrink-0 items-center gap-1 text-sm tabular-nums">
								<CalendarCheck className="size-3.5 shrink-0 text-muted-foreground" />
								{formatVisitDate(visit.bookingDate)}
							</p>
						</li>
					))}
				</ul>
			)}
		</VouchersCard>
	);
}
