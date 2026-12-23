"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import ContactDialog from "@/components/dialogs/ContactDialog";
import { Button } from "@/components/ui/button";
import CreateVoucherDialog from "@/components/vouchers/CreateVoucherDialog";

export default function DashboardQuickActions() {
	const router = useRouter();
	const [contactOpen, setContactOpen] = useState(false);

	// Les compteurs sont rendus côté serveur : on les rafraîchit après une création.
	const handleContactOpenChange = (open: boolean) => {
		setContactOpen(open);
		if (!open) router.refresh();
	};

	return (
		<div role="group" aria-label="Actions rapides" className="flex flex-wrap gap-2 md:-my-0.5">
			<CreateVoucherDialog onCreated={() => router.refresh()}>
				<Button variant="outline" size="sm">
					<Plus />
					Créer un bon
				</Button>
			</CreateVoucherDialog>
			<ContactDialog mode="create" open={contactOpen} onOpenChange={handleContactOpenChange}>
				<Button variant="outline" size="sm">
					<Plus />
					Nouveau contact
				</Button>
			</ContactDialog>
		</div>
	);
}
