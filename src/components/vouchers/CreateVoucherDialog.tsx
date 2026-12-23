"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Printer } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useVoucherProducts } from "@/hooks/use-vouchers";
import type { CreateVoucherResponse } from "@/types/voucher-types";
import VoucherFormSection from "./VoucherFormSection";
import VoucherProductSelect from "./VoucherProductSelect";
import { usePrintVoucher } from "./usePrintVoucher";

const CREATE_VOUCHER_FORM_SCHEMA = z.object({
	email: z.string().min(1, "Adresse e-mail requise").email("Adresse e-mail invalide"),
	name: z.string().optional(),
	sender_name: z.string().max(190, "Nom trop long (190 caractères maximum)").optional(),
	code: z.string().optional(),
	product_id: z.number().int().min(0, "ID produit invalide"),
	buyer_email: z.union([z.literal(""), z.string().email("Adresse e-mail invalide")]).optional(),
	buyer_phone: z
		.string()
		.max(40, "Téléphone trop long (40 caractères maximum)")
		.regex(/^[0-9+\s().\-]*$/, "Caractères autorisés : chiffres, +, espaces, parenthèses, points et tirets")
		.optional(),
	phone: z
		.string()
		.max(40, "Téléphone trop long (40 caractères maximum)")
		.regex(/^[0-9+\s().\-]*$/, "Caractères autorisés : chiffres, +, espaces, parenthèses, points et tirets")
		.optional(),
	message: z.string().optional(),
	send_email: z.boolean(),
});

type CreateVoucherFormValues = z.infer<typeof CREATE_VOUCHER_FORM_SCHEMA>;

export default function CreateVoucherDialog({
	onCreated,
	children,
}: {
	onCreated?: () => void;
	/** Bouton d'ouverture ; par défaut, « Créer un bon ». */
	children?: React.ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const [submitting, setSubmitting] = useState<"create" | "create_print" | null>(null);
	const { print } = usePrintVoucher();
	const { products, error: productsError, isLoading: productsLoading } = useVoucherProducts(open);

	const form = useForm<CreateVoucherFormValues>({
		resolver: zodResolver(CREATE_VOUCHER_FORM_SCHEMA),
		defaultValues: {
			email: "",
			name: "",
			sender_name: "",
			code: "",
			product_id: 0,
			buyer_email: "",
			buyer_phone: "",
			phone: "",
			message: "",
			send_email: false,
		},
	});

	const handleOpenChange = (nextOpen: boolean) => {
		if (!submitting) {
			setOpen(nextOpen);
			if (!nextOpen) form.reset();
		}
	};

	const onSubmit = async (values: CreateVoucherFormValues, printAfter = false) => {
		setSubmitting(printAfter ? "create_print" : "create");
		try {
			const res = await fetch("/api/vouchers", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					email: values.email,
					name: values.name ?? "",
					sender_name: values.sender_name?.trim() ?? "",
					code: values.code?.trim() ?? "",
					product_id: values.product_id,
					...(values.buyer_email ? { buyer_email: values.buyer_email } : {}),
					buyer_phone: values.buyer_phone?.trim() ?? "",
					phone: values.phone?.trim() ?? "",
					message: values.message ?? "",
					send_email: values.send_email,
				}),
			});

			const body = (await res.json()) as CreateVoucherResponse & { error?: string };

			if (!res.ok) {
				toast.error(body.error ?? "Impossible de créer le bon");
				return;
			}

			if (res.status === 202) {
				toast.warning(
					`Bon ${body.voucher.code} créé, mais l'e-mail n'a pas pu être envoyé. Ne pas recréer le bon.`,
				);
			} else if (values.send_email) {
				toast.success(`Bon ${body.voucher.code} créé et e-mail envoyé`);
			} else {
				toast.success(`Bon ${body.voucher.code} créé`);
			}

			setOpen(false);
			form.reset();
			onCreated?.();

			// Le bon existe (même si l'e-mail a échoué) : on peut l'imprimer.
			if (printAfter && body.voucher) {
				void print(body.voucher);
			}
		} catch {
			toast.error("Impossible de créer le bon");
		} finally {
			setSubmitting(null);
		}
	};

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogTrigger asChild>
				{children ?? (
					<Button>
						<Plus />
						Créer un bon
					</Button>
				)}
			</DialogTrigger>
			<DialogContent className="max-h-[90vh] gap-3 overflow-y-auto py-4 sm:max-w-3xl">
				<DialogHeader>
					<DialogTitle>Créer un bon de visite</DialogTitle>
					<DialogDescription>
						Le bon expire dans 12 mois, avec le statut « Non utilisé ». L&apos;e-mail avec PDF n&apos;est
						envoyé que si vous cochez l&apos;option.
					</DialogDescription>
				</DialogHeader>

				<Form {...form}>
					<form onSubmit={form.handleSubmit((values) => onSubmit(values))} className="space-y-3">
						<div className="grid gap-3 sm:grid-cols-2">
							<VoucherFormSection title="Acheteur">
								<FormField
									control={form.control}
									name="buyer_email"
									render={({ field }) => (
										<FormItem>
											<FormLabel>E-mail</FormLabel>
											<FormControl>
												<Input type="email" {...field} />
											</FormControl>
											<FormDescription>
												E-mail où envoyer le PDF.
											</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="buyer_phone"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Téléphone</FormLabel>
											<FormControl>
												<Input
													type="tel"
													autoComplete="tel"
													{...field}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</VoucherFormSection>

							<VoucherFormSection title="Destinataire">
								<FormField
									control={form.control}
									name="email"
									render={({ field }) => (
										<FormItem>
											<FormLabel>E-mail</FormLabel>
											<FormControl>
												<Input type="email" {...field} />
											</FormControl>
											<FormDescription>Pour la prise de rendez-vous.</FormDescription>
											<FormMessage />
										</FormItem>
									)}
								/>

								<FormField
									control={form.control}
									name="phone"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Téléphone</FormLabel>
											<FormControl>
												<Input
													type="tel"
													autoComplete="tel"
													{...field}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</VoucherFormSection>

							<VoucherFormSection title="Bon cadeau" className="sm:col-span-2">
								<div className="grid items-start gap-3 sm:grid-cols-2">
									<FormField
										control={form.control}
										name="name"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Pour</FormLabel>
												<FormControl>
													<Input {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="sender_name"
										render={({ field }) => (
											<FormItem>
												<FormLabel>De la part de</FormLabel>
												<FormControl>
													<Input {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="product_id"
										render={({ field }) => (
											<FormItem className="min-w-0">
												<FormLabel>Produit</FormLabel>
												<VoucherProductSelect
													value={field.value}
													onChange={field.onChange}
													products={products}
													isLoading={productsLoading}
												/>
												{productsError ? (
													<p className="text-sm text-destructive">{productsError.message}</p>
												) : null}
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="code"
										render={({ field }) => (
											<FormItem>
												<FormLabel>Code</FormLabel>
												<FormControl>
													<Input {...field} />
												</FormControl>
												<FormDescription>
													Optionnel. Laisser vide pour générer un code automatiquement. Doit
													être unique.
												</FormDescription>
												<FormMessage />
											</FormItem>
										)}
									/>

									<FormField
										control={form.control}
										name="message"
										render={({ field }) => (
											<FormItem className="sm:col-span-2">
												<FormLabel>Message</FormLabel>
												<FormControl>
													<Textarea rows={3} {...field} />
												</FormControl>
												<FormMessage />
											</FormItem>
										)}
									/>
								</div>
							</VoucherFormSection>
						</div>

						<FormField
							control={form.control}
							name="send_email"
							render={({ field }) => (
								<FormItem>
									<div className="flex items-start gap-3">
										<FormControl>
											<Checkbox
												checked={field.value}
												onCheckedChange={(checked) => field.onChange(checked === true)}
											/>
										</FormControl>
										<div className="space-y-1 leading-none">
											<FormLabel className="font-normal">Envoyer l&apos;e-mail du bon</FormLabel>
											<FormDescription>
												Cocher pour créer le bon et envoyer le PDF par e-mail.
											</FormDescription>
										</div>
									</div>
									<FormMessage />
								</FormItem>
							)}
						/>

						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => handleOpenChange(false)}
								disabled={submitting !== null}
							>
								Annuler
							</Button>
							<Button
								type="button"
								variant="outline"
								disabled={submitting !== null}
								onClick={form.handleSubmit((values) => onSubmit(values, true))}
							>
								{submitting === "create_print" ? <Loader2 className="animate-spin" /> : <Printer />}
								{submitting === "create_print" ? "Création…" : "Créer et imprimer"}
							</Button>
							<Button type="submit" disabled={submitting !== null}>
								{submitting === "create" ? <Loader2 className="animate-spin" /> : null}
								{submitting === "create" ? "Création…" : "Créer le bon"}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}
