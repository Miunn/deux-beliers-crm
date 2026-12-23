"use client";

import { Loader2, MoreHorizontal, Pencil, Printer } from "lucide-react";
import type { Voucher } from "@/types/voucher-types";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import EditVoucherDialog from "./EditVoucherDialog";
import VoucherActionDialog, {
	canApplyVoucherAction,
	VOUCHER_ACTION_CONFIG,
	type VoucherAction,
} from "./VoucherActionDialog";
import { usePrintVoucher } from "./usePrintVoucher";

export type VoucherRowDialog = "edit" | VoucherAction | null;

const STATUS_ACTIONS: VoucherAction[] = ["book", "redeem"];

/** Menu « … » d'une ligne et fenêtres qu'il ouvre. La fenêtre ouverte est pilotée par la ligne (clic = modifier). */
export default function VoucherRowActions({
	voucher,
	openDialog,
	onOpenDialogChange: setOpenDialog,
	onUpdated,
}: {
	voucher: Voucher;
	openDialog: VoucherRowDialog;
	onOpenDialogChange: (dialog: VoucherRowDialog) => void;
	onUpdated?: () => void;
}) {
	const { print, printing } = usePrintVoucher();
	const statusActions = STATUS_ACTIONS.filter((action) => canApplyVoucherAction(voucher, action));

	const dialogProps = (name: Exclude<VoucherRowDialog, null>) => ({
		open: openDialog === name,
		onOpenChange: (open: boolean) => setOpenDialog(open ? name : null),
	});

	return (
		<>
			{/* modal={false} : sinon le menu, en se fermant, bloque les clics dans la fenêtre qu'il vient d'ouvrir. */}
			<DropdownMenu modal={false}>
				<DropdownMenuTrigger asChild>
					<Button variant="ghost" size="icon" className="relative size-7 shrink-0">
						{printing ? <Loader2 className="size-4 animate-spin" /> : <MoreHorizontal className="size-4" />}
						{voucher.notes_count > 0 ? (
							<span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-primary" />
						) : null}
						<span className="sr-only">Actions du bon {voucher.code}</span>
					</Button>
				</DropdownMenuTrigger>
				<DropdownMenuContent align="end" className="min-w-48">
					<DropdownMenuItem onSelect={() => setOpenDialog("edit")}>
						<Pencil />
						Modifier
						{voucher.notes_count > 0 ? (
							<span className="ml-auto text-xs text-muted-foreground">
								{voucher.notes_count} note{voucher.notes_count > 1 ? "s" : ""}
							</span>
						) : null}
					</DropdownMenuItem>
					<DropdownMenuItem disabled={printing} onSelect={() => void print(voucher)}>
						<Printer />
						Imprimer
					</DropdownMenuItem>
					{statusActions.length > 0 ? <DropdownMenuSeparator /> : null}
					{statusActions.map((action) => {
						const { icon: Icon, label } = VOUCHER_ACTION_CONFIG[action];
						return (
							<DropdownMenuItem key={action} onSelect={() => setOpenDialog(action)}>
								<Icon />
								{label}
							</DropdownMenuItem>
						);
					})}
				</DropdownMenuContent>
			</DropdownMenu>

			<EditVoucherDialog voucher={voucher} onUpdated={onUpdated} {...dialogProps("edit")} />
			{statusActions.map((action) => (
				<VoucherActionDialog
					key={action}
					voucher={voucher}
					action={action}
					onDone={onUpdated}
					{...dialogProps(action)}
				/>
			))}
		</>
	);
}
