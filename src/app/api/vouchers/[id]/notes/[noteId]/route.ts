import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { deleteVoucherNote, updateVoucherNote } from "@/data/vouchers-service";

const NOTE_SCHEMA = z.object({
	content: z.string().trim().min(1, "La note est vide").max(2000, "Note trop longue (2000 caractères maximum)"),
});

type Params = { params: Promise<{ id: string; noteId: string }> };

function parseId(raw: string): number | null {
	const id = Number(raw);
	return Number.isInteger(id) && id >= 1 ? id : null;
}

function errorStatus(message: string): number {
	if (message.includes("configurés")) return 503;
	if (message.includes("introuvable")) return 404;
	return 502;
}

export async function PATCH(req: NextRequest, { params }: Params) {
	const session = await auth.api.getSession({ headers: req.headers });
	if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

	const { id: rawId, noteId: rawNoteId } = await params;
	const id = parseId(rawId);
	const noteId = parseId(rawNoteId);
	if (!id || !noteId) return NextResponse.json({ error: "Identifiant invalide" }, { status: 400 });

	let body: unknown;
	try {
		body = await req.json();
	} catch {
		return NextResponse.json({ error: "Corps de requête invalide" }, { status: 400 });
	}

	const parsed = NOTE_SCHEMA.safeParse(body);
	if (!parsed.success) {
		return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Paramètres invalides" }, { status: 400 });
	}

	try {
		const note = await updateVoucherNote(id, noteId, parsed.data.content);
		return NextResponse.json({ note });
	} catch (error) {
		const message = error instanceof Error ? error.message : "Impossible de modifier la note";
		return NextResponse.json({ error: message }, { status: errorStatus(message) });
	}
}

export async function DELETE(req: NextRequest, { params }: Params) {
	const session = await auth.api.getSession({ headers: req.headers });
	if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

	const { id: rawId, noteId: rawNoteId } = await params;
	const id = parseId(rawId);
	const noteId = parseId(rawNoteId);
	if (!id || !noteId) return NextResponse.json({ error: "Identifiant invalide" }, { status: 400 });

	try {
		await deleteVoucherNote(id, noteId);
		return NextResponse.json({ deleted: true });
	} catch (error) {
		const message = error instanceof Error ? error.message : "Impossible de supprimer la note";
		return NextResponse.json({ error: message }, { status: errorStatus(message) });
	}
}
