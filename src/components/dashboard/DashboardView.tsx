import { Suspense } from "react";

import type { DashboardData } from "@/data/dashboard-service";

import DashboardEventCharts from "./DashboardEventCharts";
import DashboardFooterPanels from "./DashboardFooterPanels";
import { DashboardBreakdown, DashboardRecentEvents } from "./DashboardBreakdown";
import DashboardKpiCards from "./DashboardKpiCards";
import DashboardPriorityList from "./DashboardPriorityList";
import DashboardVouchers, { DashboardVouchersSkeleton } from "./DashboardVouchers";

type Props = {
	data: DashboardData;
};

export default function DashboardView({ data }: Props) {
	return (
		<div className="mx-auto flex w-full flex-col gap-6">
			<DashboardKpiCards kpis={data.kpis} reminders={data.reminders} />

			<div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
				<DashboardPriorityList reminders={data.reminders} />
				<div className="flex min-w-0 flex-col gap-4">
					{/* Les bons viennent de WordPress : ils se chargent à part pour ne pas retarder la page. */}
					<Suspense fallback={<DashboardVouchersSkeleton />}>
						<DashboardVouchers />
					</Suspense>
					<DashboardEventCharts eventsByMonth={data.eventsByMonth} />
				</div>
			</div>

			<div className="grid gap-4 lg:grid-cols-2">
				<DashboardRecentEvents events={data.recentEvents} />
				<DashboardBreakdown labels={data.labelBreakdown} />
			</div>

			<DashboardFooterPanels
				kpis={{
					dormantContacts: data.kpis.dormantContacts,
					archivedContacts: data.kpis.archivedContacts,
				}}
				lastBackupAt={data.lastBackupAt}
			/>
		</div>
	);
}
