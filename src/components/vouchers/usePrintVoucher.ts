"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { Voucher } from "@/types/voucher-types";

/**
 * Ouvre la boîte d'impression du navigateur sur un PDF chargé dans une iframe cachée.
 * Si l'impression directe n'est pas possible (ex. Safari), le PDF s'ouvre dans un nouvel onglet.
 */
function printPdf(url: string) {
	const iframe = document.createElement("iframe");
	iframe.style.position = "fixed";
	iframe.style.width = "0";
	iframe.style.height = "0";
	iframe.style.border = "0";
	iframe.style.visibility = "hidden";

	// Laisse le temps à la boîte d'impression de lire le document avant de le libérer.
	const cleanupLater = () =>
		setTimeout(() => {
			iframe.remove();
			URL.revokeObjectURL(url);
		}, 60_000);

	iframe.onload = () => {
		try {
			iframe.contentWindow?.focus();
			iframe.contentWindow?.print();
		} catch {
			window.open(url, "_blank", "noopener");
		}
		cleanupLater();
	};

	iframe.src = url;
	document.body.appendChild(iframe);
}

/** Charge le PDF d'un bon (identique à celui envoyé par e-mail) et lance son impression. */
export function usePrintVoucher() {
	const [printing, setPrinting] = useState(false);

	const print = async (voucher: Voucher) => {
		setPrinting(true);
		try {
			const res = await fetch(`/api/vouchers/${voucher.id}/pdf`);
			if (!res.ok) {
				const body = (await res.json().catch(() => ({}))) as { error?: string };
				toast.error(body.error ?? "Impossible de générer le PDF du bon");
				return;
			}

			const blob = await res.blob();
			printPdf(URL.createObjectURL(new Blob([blob], { type: "application/pdf" })));
		} catch {
			toast.error("Impossible de générer le PDF du bon");
		} finally {
			setPrinting(false);
		}
	};

	return { print, printing };
}
