import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { createVoucherNote, fetchVoucherNotes } from "@/data/vouchers-service";

const NOTE_SCHEMA = z.object({
	content: z.string().trim().min(1, "La note est vide").max(2000, "Note trop longue (2000 caractères maximum)"),
});

function parseId(raw: string): number | null {
	const id = Number(raw);
	return Number.isInteger(id) && id >= 1 ? id : null;
}

function errorStatus(message: string): number {
	if (message.includes("configurés")) return 503;
	if (message.includes("introuvable")) return 404;
	return 502;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const session = await auth.api.getSession({ headers: req.headers });
	if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

	const id = parseId((await params).id);
	if (!id) return NextResponse.json({ error: "Identifiant invalide" }, { status: 400 });

	try {
		const data = await fetchVoucherNotes(id);
		return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
	} catch (error) {
		const message = error instanceof Error ? error.message : "Impossible de récupérer les notes";
		return NextResponse.json({ error: message }, { status: errorStatus(message) });
	}
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const session = await auth.api.getSession({ headers: req.headers });
	if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

	const id = parseId((await params).id);
	if (!id) return NextResponse.json({ error: "Identifiant invalide" }, { status: 400 });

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
		const note = await createVoucherNote(id, parsed.data.content);
		return NextResponse.json({ note }, { status: 201 });
	} catch (error) {
		const message = error instanceof Error ? error.message : "Impossible d'enregistrer la note";
		return NextResponse.json({ error: message }, { status: errorStatus(message) });
	}
}
