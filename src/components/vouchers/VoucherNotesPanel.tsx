"use client";

import { useState } from "react";
import { Loader2, PencilIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { useVoucherNotes } from "@/hooks/use-vouchers";
import type { VoucherNote } from "@/types/voucher-types";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const MAX_LENGTH = 2000;

function formatNoteDate(value: string | null) {
	if (!value) return "";
	const date = new Date(value.replace(" ", "T"));
	if (Number.isNaN(date.getTime())) return value;
	return new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(date);
}

async function requestNote(url: string, method: "POST" | "PATCH" | "DELETE", content?: string) {
	const res = await fetch(url, {
		method,
		headers: content === undefined ? undefined : { "Content-Type": "application/json" },
		body: content === undefined ? undefined : JSON.stringify({ content }),
	});
	const body = (await res.json().catch(() => ({}))) as { error?: string };
	if (!res.ok) throw new Error(body.error ?? "Une erreur est survenue");
}

/**
 * Historique des notes d'un bon. Les notes sont enregistrées immédiatement via l'API,
 * indépendamment du formulaire d'édition voisin, et ne le soumet jamais.
 */
export default function VoucherNotesPanel({
	voucherId,
	onChanged,
}: {
	voucherId: number;
	onChanged?: () => void;
}) {
	const { notes, error, isLoading, mutate } = useVoucherNotes(voucherId);
	const [draft, setDraft] = useState("");
	const [editingId, setEditingId] = useState<number | null>(null);
	const [editDraft, setEditDraft] = useState("");
	const [busy, setBusy] = useState(false);
	const [noteToDelete, setNoteToDelete] = useState<VoucherNote | null>(null);

	const baseUrl = `/api/vouchers/${voucherId}/notes`;

	const run = async (action: () => Promise<void>, success: string) => {
		setBusy(true);
		try {
			await action();
			await mutate();
			onChanged?.();
			toast.success(success);
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Une erreur est survenue");
		} finally {
			setBusy(false);
		}
	};

	const handleAdd = () =>
		run(async () => {
			await requestNote(baseUrl, "POST", draft.trim());
			setDraft("");
		}, "Note ajoutée");

	const handleSaveEdit = (note: VoucherNote) =>
		run(async () => {
			await requestNote(`${baseUrl}/${note.id}`, "PATCH", editDraft.trim());
			setEditingId(null);
		}, "Note modifiée");

	const handleConfirmDelete = async () => {
		if (!noteToDelete) return;
		await run(() => requestNote(`${baseUrl}/${noteToDelete.id}`, "DELETE"), "Note supprimée");
		setNoteToDelete(null);
	};

	return (
		<div className="space-y-3">

			<div className="space-y-2">
				<Textarea
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					placeholder="Ajouter une note…"
					rows={2}
					maxLength={MAX_LENGTH}
					disabled={busy}
				/>
				<div className="flex justify-end">
					<Button type="button" size="sm" onClick={handleAdd} disabled={busy || draft.trim() === ""}>
						{busy && editingId === null ? <Loader2 className="animate-spin" /> : null}
						Ajouter
					</Button>
				</div>
			</div>

			<div className="max-h-[50vh] space-y-2 overflow-y-auto">
				{error ? <p className="text-sm text-destructive">{error.message}</p> : null}
				{isLoading ? <p className="text-sm text-muted-foreground">Chargement…</p> : null}
				{!isLoading && !error && notes.length === 0 ? (
					<p className="text-sm text-muted-foreground">Aucune note pour ce bon.</p>
				) : null}

				{notes.map((note) => (
					<div key={note.id} className="rounded-md border p-2.5 text-sm">
						<div className="mb-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
							<span>
								{formatNoteDate(note.created_at)}
								{note.updated_at ? ` (modifiée le ${formatNoteDate(note.updated_at)})` : ""}
							</span>
							{editingId !== note.id ? (
								<span className="flex shrink-0 gap-0.5">
									<Button
										type="button"
										variant="ghost"
										size="icon"
										className="size-6"
										disabled={busy}
										onClick={() => {
											setEditingId(note.id);
											setEditDraft(note.content);
										}}
									>
										<PencilIcon className="size-3.5" />
										<span className="sr-only">Modifier la note</span>
									</Button>
									<Button
										type="button"
										variant="ghost"
										size="icon"
										className="size-6 text-destructive"
										disabled={busy}
										onClick={() => setNoteToDelete(note)}
									>
										<Trash2Icon className="size-3.5" />
										<span className="sr-only">Supprimer la note</span>
									</Button>
								</span>
							) : null}
						</div>

						{editingId === note.id ? (
							<div className="space-y-2">
								<Textarea
									value={editDraft}
									onChange={(event) => setEditDraft(event.target.value)}
									maxLength={MAX_LENGTH}
									disabled={busy}
								/>
								<div className="flex justify-end gap-2">
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => setEditingId(null)}
										disabled={busy}
									>
										Annuler
									</Button>
									<Button
										type="button"
										size="sm"
										onClick={() => handleSaveEdit(note)}
										disabled={busy || editDraft.trim() === "" || editDraft.trim() === note.content}
									>
										Enregistrer
									</Button>
								</div>
							</div>
						) : (
							<p className="whitespace-pre-wrap break-words">{note.content}</p>
						)}
					</div>
				))}
			</div>

			<Dialog
				open={noteToDelete !== null}
				onOpenChange={(next) => {
					if (!next && !busy) setNoteToDelete(null);
				}}
			>
				<DialogContent showCloseButton={!busy}>
					<DialogHeader>
						<DialogTitle>Supprimer la note</DialogTitle>
						<DialogDescription>
							Cette note sera définitivement supprimée de l&apos;historique du bon.
						</DialogDescription>
					</DialogHeader>
					{noteToDelete ? (
						<p className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words rounded-md border bg-muted/50 p-2.5 text-sm">
							{noteToDelete.content}
						</p>
					) : null}
					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => setNoteToDelete(null)} disabled={busy}>
							Annuler
						</Button>
						<Button type="button" variant="destructive" onClick={handleConfirmDelete} disabled={busy}>
							{busy ? <Loader2 className="animate-spin" /> : null}
							Supprimer
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
