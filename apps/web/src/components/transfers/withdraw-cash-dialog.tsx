import type {
	AccountFormInput,
	AccountFormValues,
	AccountResponse,
	TransferFormInput,
	TransferFormValues,
} from "@finance-application/schemas";
import {
	accountFormSchema,
	transferFormSchema,
} from "@finance-application/schemas";
import { Button } from "@finance-application/ui/components/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@finance-application/ui/components/dialog";
import {
	Field,
	FieldError,
	FieldLabel,
} from "@finance-application/ui/components/field";
import { Input } from "@finance-application/ui/components/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { ComboboxSelectField } from "@/components/shared/combobox-select-field";
import { useAccounts, useCreateAccount } from "@/hooks/use-accounts";
import { useCreateTransfer } from "@/hooks/use-transfers";
import { formatPaise } from "@/lib/money";
import { uuidV7 } from "@/lib/uuid";
import { getAccountsErrorMessage } from "@/services/accounts-service";
import { getTransfersErrorMessage } from "@/services/transfers-service";

export interface WithdrawCashDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

// A cash withdrawal is a transfer whose destination is the user's cash
// account, recorded through the ordinary transfer endpoint. The dialog fixes
// the destination (first active cash-type account) and narrows the source
// options to non-cash accounts, so everything it records is a withdrawal by
// construction. With no active cash account it first offers an inline
// creation — name "Cash", type cash, zero opening balance — through the
// ordinary account endpoint; declining creates nothing.
export function WithdrawCashDialog({ open, onOpenChange }: WithdrawCashDialogProps) {
	const create = useCreateTransfer();
	const createAccount = useCreateAccount();
	const accounts = useAccounts("active");

	// A just-created cash account becomes the destination immediately, before
	// the accounts query refetch lands; the query's own row takes precedence
	// once present.
	const [createdCash, setCreatedCash] = useState<AccountResponse | null>(null);

	const activeAccounts = accounts.data?.accounts ?? [];
	const cashAccount =
		activeAccounts.find((account) => account.type === "cash") ??
		(createdCash?.status === "active" ? createdCash : null);
	const cashAccountId = cashAccount?.id;
	const sourceOptions = activeAccounts.filter(
		(account) => account.type !== "cash",
	);

	const form = useForm<TransferFormInput, unknown, TransferFormValues>({
		resolver: zodResolver(transferFormSchema),
		defaultValues: {
			amount: "",
			date: new Date().toISOString().slice(0, 10),
			sourceAccountId: "",
			destinationAccountId: "",
			notes: "",
		},
	});

	const cashForm = useForm<AccountFormInput, unknown, AccountFormValues>({
		resolver: zodResolver(accountFormSchema),
		defaultValues: { name: "Cash", type: "cash", openingBalance: "" },
	});

	useEffect(() => {
		if (open) {
			setCreatedCash(null);
			cashForm.reset({ name: "Cash", type: "cash", openingBalance: "" });
			cashForm.clearErrors("root");
		}
	}, [open, cashForm]);

	useEffect(() => {
		if (open && cashAccountId) {
			form.reset({
				amount: "",
				date: new Date().toISOString().slice(0, 10),
				sourceAccountId: "",
				destinationAccountId: cashAccountId,
				notes: "",
			});
			form.clearErrors("root");
		}
	}, [open, cashAccountId, form]);

	function handleOpenChange(next: boolean) {
		if (!next) {
			form.clearErrors("root");
			cashForm.clearErrors("root");
		}
		onOpenChange(next);
	}

	const submitWithdraw = form.handleSubmit((values) => {
		if (!cashAccount) {
			return;
		}
		form.clearErrors("root");
		create.mutate(
			{
				id: uuidV7(),
				amountMinor: values.amount,
				date: values.date,
				sourceAccountId: values.sourceAccountId,
				destinationAccountId: cashAccount.id,
				notes: values.notes ? values.notes : undefined,
			},
			{
				onSuccess: (createdTransfer) => {
					handleOpenChange(false);
					toast.success(
						`Withdrew ${formatPaise(createdTransfer.amountMinor)} in cash.`,
					);
				},
				onError: (error) => {
					form.setError("root", {
						message: getTransfersErrorMessage(
							error,
							"Could not record the withdrawal. Is the API running?",
						),
					});
				},
			},
		);
	});

	const submitCashAccount = cashForm.handleSubmit((values) => {
		cashForm.clearErrors("root");
		createAccount.mutate(
			{
				name: values.name,
				type: "cash",
				openingBalanceMinor: values.openingBalance,
			},
			{
				onSuccess: (created) => {
					setCreatedCash(created);
					toast.success(`Cash account "${created.name}" created.`);
				},
				onError: (error) => {
					cashForm.setError("root", {
						message: getAccountsErrorMessage(
							error,
							"Could not create the cash account. Is the API running?",
						),
					});
				},
			},
		);
	});

	const chosenSource = sourceOptions.find(
		(account) => account.id === form.watch("sourceAccountId"),
	);

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Withdraw cash</DialogTitle>
					<DialogDescription>
						Moves money from an account into your cash. Withdrawals are
						transfers — never income or expense.
					</DialogDescription>
				</DialogHeader>
				{!cashAccount ? (
					accounts.isPending ? (
						<p className="text-sm text-muted-foreground">
							Loading accounts…
						</p>
					) : (
						<form
							onSubmit={submitCashAccount}
							className="flex flex-col gap-4"
							noValidate
						>
							{cashForm.formState.errors.root?.message && (
								<p role="alert" className="text-sm text-destructive">
									{cashForm.formState.errors.root.message}
								</p>
							)}
							<p className="text-sm text-muted-foreground">
								You need a cash account to withdraw into. Create one to
								continue.
							</p>
							<Controller
								name="name"
								control={cashForm.control}
								render={({ field, fieldState }) => (
									<Field data-invalid={fieldState.invalid || undefined}>
										<FieldLabel htmlFor="withdraw-cash-account-name">
											Cash account name
										</FieldLabel>
										<Input
											id="withdraw-cash-account-name"
											placeholder="Cash"
											autoComplete="off"
											{...field}
										/>
										{fieldState.error && (
											<FieldError>{fieldState.error.message}</FieldError>
										)}
									</Field>
								)}
							/>
							<p className="text-sm text-muted-foreground">
								Type: Cash · Opening balance: ₹0.00
							</p>
							<DialogFooter>
								<Button
									type="button"
									variant="outline"
									onClick={() => handleOpenChange(false)}
								>
									Cancel
								</Button>
								<Button type="submit" disabled={createAccount.isPending}>
									{createAccount.isPending
										? "Creating..."
										: "Create cash account"}
								</Button>
							</DialogFooter>
						</form>
					)
				) : (
					<form onSubmit={submitWithdraw} className="flex flex-col gap-4" noValidate>
						{form.formState.errors.root?.message && (
							<p role="alert" className="text-sm text-destructive">
								{form.formState.errors.root.message}
							</p>
						)}
						<Controller
							name="amount"
							control={form.control}
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid || undefined}>
									<FieldLabel htmlFor="withdraw-cash-amount">
										Amount (₹)
									</FieldLabel>
									<Input
										id="withdraw-cash-amount"
										inputMode="decimal"
										placeholder="0.00"
										className="font-mono tabular-nums"
										{...field}
									/>
									{fieldState.error && (
										<FieldError>{fieldState.error.message}</FieldError>
									)}
								</Field>
							)}
						/>
						<Controller
							name="date"
							control={form.control}
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid || undefined}>
									<FieldLabel htmlFor="withdraw-cash-date">Date</FieldLabel>
									<Input
										id="withdraw-cash-date"
										type="date"
										{...field}
									/>
									{fieldState.error && (
										<FieldError>{fieldState.error.message}</FieldError>
									)}
								</Field>
							)}
						/>
						<Controller
							name="sourceAccountId"
							control={form.control}
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid || undefined}>
									<FieldLabel htmlFor="withdraw-cash-source">
										From account
									</FieldLabel>
									<ComboboxSelectField
										id="withdraw-cash-source"
										items={sourceOptions.map((account) => ({
											value: account.id,
											label: account.name,
										}))}
										value={field.value}
										onValueChange={(value) => field.onChange(value)}
										placeholder="Choose an account"
										invalid={fieldState.invalid}
									/>
									{fieldState.error && (
										<FieldError>{fieldState.error.message}</FieldError>
									)}
								</Field>
							)}
						/>
						<Field>
							<FieldLabel htmlFor="withdraw-cash-destination">
								To (cash)
							</FieldLabel>
							<Input
								id="withdraw-cash-destination"
								value={cashAccount.name}
								readOnly
								aria-readonly="true"
								className="font-mono tabular-nums"
							/>
						</Field>
						<Controller
							name="notes"
							control={form.control}
							render={({ field, fieldState }) => (
								<Field data-invalid={fieldState.invalid || undefined}>
									<FieldLabel htmlFor="withdraw-cash-notes">
										Notes (optional)
									</FieldLabel>
									<Input
										id="withdraw-cash-notes"
										placeholder="Which ATM?"
										autoComplete="off"
										{...field}
										value={field.value ?? ""}
									/>
									{fieldState.error && (
										<FieldError>{fieldState.error.message}</FieldError>
									)}
								</Field>
							)}
						/>
						{chosenSource && (
							<p className="text-sm text-muted-foreground">
								Money moves from {chosenSource.name} to {cashAccount.name}.
							</p>
						)}
						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => handleOpenChange(false)}
							>
								Cancel
							</Button>
							<Button type="submit" disabled={create.isPending}>
								{create.isPending ? "Recording..." : "Record withdrawal"}
							</Button>
						</DialogFooter>
					</form>
				)}
			</DialogContent>
		</Dialog>
	);
}
