import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DashboardKpis } from "@/data/dashboard-service";

type Props = {
	kpis: Pick<DashboardKpis, "dormantContacts" | "archivedContacts">;
	lastBackupAt: string | null;
};

function formatDateTime(value: string) {
	return new Intl.DateTimeFormat("fr-FR", {
		dateStyle: "medium",
		timeStyle: "short",
		timeZone: "Europe/Paris",
	}).format(new Date(value));
}

export default function DashboardFooterPanels({ kpis, lastBackupAt }: Props) {
	return (
		<Card className="py-0 gap-0">
			<CardHeader className="border-b py-4">
				<CardTitle className="text-base">Santé des données</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-x-12 gap-y-4 px-6 py-4 text-sm md:grid-cols-3">
				<div className="flex items-start justify-between gap-4">
					<div>
						<p>Dernière sauvegarde</p>
						<p className="text-xs text-muted-foreground mt-0.5">
							{lastBackupAt ? formatDateTime(lastBackupAt) : "Aucune sauvegarde enregistrée"}
						</p>
					</div>
					<Link href="/saves" className="text-sm hover:underline shrink-0">
						Gérer
					</Link>
				</div>
				<div className="flex items-start justify-between gap-4">
					<div>
						<p>Contacts dormants</p>
						<p className="text-xs text-muted-foreground mt-0.5">Sans événement depuis 90 jours</p>
					</div>
					<span className="font-medium tabular-nums shrink-0">{kpis.dormantContacts}</span>
				</div>
				<div className="flex items-start justify-between gap-4">
					<Link href="/new/archive" className="hover:underline">
						Contacts archivés
					</Link>
					<span className="font-medium tabular-nums shrink-0">{kpis.archivedContacts}</span>
				</div>
			</CardContent>
		</Card>
	);
}
