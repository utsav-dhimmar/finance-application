import type { AccountResponse, TransferResponse } from "@finance-application/schemas";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WithdrawCashDialog } from "@/components/transfers/withdraw-cash-dialog";

function account(
	overrides: Partial<AccountResponse> & { id: string },
): AccountResponse {
	return {
		name: overrides.id,
		type: "bank",
		openingBalanceMinor: 0,
		currentBalanceMinor: 0,
		status: "active",
		archivedAt: null,
		deletedAt: null,
		createdAt: "2026-01-01T00:00:00.000Z",
		updatedAt: "2026-01-01T00:00:00.000Z",
		...overrides,
	};
}

const bank = account({ id: "acc-bank", name: "HDFC Savings", type: "bank" });
const wallet = account({ id: "acc-wallet", name: "Paytm Wallet", type: "wallet" });
const cash = account({ id: "acc-cash", name: "Cash Wallet", type: "cash" });

const createdTransfer: TransferResponse = {
	id: "tr-1",
	amountMinor: 10050,
	date: "2026-01-15",
	sourceAccountId: bank.id,
	sourceAccountName: bank.name,
	destinationAccountId: cash.id,
	destinationAccountName: cash.name,
	notes: null,
	status: "active",
	archivedAt: null,
	deletedAt: null,
	createdAt: "2026-01-15T00:00:00.000Z",
	updatedAt: "2026-01-15T00:00:00.000Z",
};

function jsonResponse(status: number, body: unknown): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { "content-type": "application/json" },
	});
}

// Method-aware fetch stub: GET /api/accounts returns the given account list,
// POST endpoints echo their route-specific bodies.
function stubFetch(options: {
	accounts: AccountResponse[];
	createdAccount?: AccountResponse;
	createdAccountStatus?: number;
	onTransfer?: () => void;
}) {
	const fetchMock = vi.fn().mockImplementation((input: unknown, init?: RequestInit) => {
		const url = String(input);
		const method = (init?.method ?? "GET").toUpperCase();
		if (url.includes("/api/accounts") && method === "GET") {
			return Promise.resolve(
				jsonResponse(200, {
					accounts: options.accounts,
					combinedBalanceMinor: 0,
				}),
			);
		}
		if (url.includes("/api/accounts") && method === "POST") {
			if (options.createdAccountStatus !== undefined) {
				return Promise.resolve(
					jsonResponse(options.createdAccountStatus, {
						error: { code: "NAME_CONFLICT", message: "Name already in use" },
					}),
				);
			}
			return Promise.resolve(jsonResponse(201, options.createdAccount));
		}
		if (url.includes("/api/transfers") && method === "POST") {
			options.onTransfer?.();
			return Promise.resolve(jsonResponse(201, createdTransfer));
		}
		return Promise.resolve(jsonResponse(404, { error: "NOT_FOUND" }));
	});
	vi.stubGlobal("fetch", fetchMock);
	return fetchMock;
}

function renderDialog(onOpenChange = () => {}) {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	render(
		<QueryClientProvider client={queryClient}>
			<WithdrawCashDialog open onOpenChange={onOpenChange} />
		</QueryClientProvider>,
	);
}

function postedBody(fetchMock: ReturnType<typeof vi.fn>, urlPart: string) {
	const call = fetchMock.mock.calls.find(
		([input, init]) =>
			String(input).includes(urlPart) &&
			((init?.method as string | undefined) ?? "GET").toUpperCase() === "POST",
	);
	if (!call) {
		throw new Error(`Expected a POST call to ${urlPart}`);
	}
	return JSON.parse((call[1] as RequestInit).body as string) as Record<
		string,
		unknown
	>;
}

afterEach(() => {
	cleanup();
	vi.unstubAllGlobals();
});

describe("WithdrawCashDialog withdraw step", () => {
	it("fixes the destination to the cash account and lists only non-cash sources", async () => {
		const fetchMock = stubFetch({ accounts: [bank, cash, wallet] });
		renderDialog();

		const sourceTrigger = await screen.findByRole("combobox", {
			name: /from account/i,
		});
		// The destination is fixed, not a free selection: it renders read-only
		// with the cash account's name.
		const destination = screen.getByLabelText(/to \(cash\)/i);
		expect((destination as HTMLInputElement).value).toBe("Cash Wallet");

		fireEvent.click(sourceTrigger);
		await screen.findAllByRole("option");
		const optionLabels = screen
			.getAllByRole("option")
			.map((option) => option.textContent);
		expect(optionLabels).toContain("HDFC Savings");
		expect(optionLabels).toContain("Paytm Wallet");
		expect(optionLabels).not.toContain("Cash Wallet");
		expect(fetchMock).toBeDefined();
	});

	it("records a transfer with the cash account as destination on submit", async () => {
		const fetchMock = stubFetch({ accounts: [bank, cash] });
		renderDialog();

		const sourceTrigger = await screen.findByRole("combobox", {
			name: /from account/i,
		});
		fireEvent.change(screen.getByLabelText(/amount/i), {
			target: { value: "100.50" },
		});
		fireEvent.click(sourceTrigger);
		await screen.findAllByRole("option");
		fireEvent.click(screen.getByRole("option", { name: "HDFC Savings" }));
		fireEvent.click(screen.getByRole("button", { name: /record withdrawal/i }));

		await waitFor(() => {
			expect(
				fetchMock.mock.calls.some(
					([input]) => String(input).includes("/api/transfers"),
				),
			).toBe(true);
		});
		const body = postedBody(fetchMock, "/api/transfers");
		expect(body.destinationAccountId).toBe(cash.id);
		expect(body.sourceAccountId).toBe(bank.id);
		expect(body.amountMinor).toBe(10050);
	});

	it("shows validation errors and creates nothing on an empty submit", async () => {
		const fetchMock = stubFetch({ accounts: [bank, cash] });
		renderDialog();

		await screen.findByRole("combobox", { name: /from account/i });
		fireEvent.click(screen.getByRole("button", { name: /record withdrawal/i }));

		expect(await screen.findByText(/choose a source account/i)).toBeDefined();
		expect(screen.getByText(/amount must be greater than zero/i)).toBeDefined();
		expect(
			fetchMock.mock.calls.some(([input]) => String(input).includes("/api/transfers")),
		).toBe(false);
	});
});

describe("WithdrawCashDialog missing cash account", () => {
	it("offers inline creation and proceeds to the withdrawal form after creating", async () => {
		const createdCash = account({ id: "acc-new-cash", name: "Cash", type: "cash" });
		const fetchMock = stubFetch({ accounts: [bank], createdAccount: createdCash });
		renderDialog();

		expect(await screen.findByText(/you need a cash account/i)).toBeDefined();
		const nameInput = screen.getByLabelText(/cash account name/i) as HTMLInputElement;
		expect(nameInput.value).toBe("Cash");

		fireEvent.click(screen.getByRole("button", { name: /create cash account/i }));
		await waitFor(() => {
			expect(screen.getByLabelText(/from account/i)).toBeDefined();
		});
		const body = postedBody(fetchMock, "/api/accounts");
		expect(body).toMatchObject({
			name: "Cash",
			type: "cash",
			openingBalanceMinor: 0,
		});
		const destination = screen.getByLabelText(/to \(cash\)/i);
		expect((destination as HTMLInputElement).value).toBe("Cash");
	});

	it("creates nothing when the user declines inline creation", async () => {
		const onOpenChange = vi.fn();
		const fetchMock = stubFetch({ accounts: [bank] });
		renderDialog(onOpenChange);

		await screen.findByText(/you need a cash account/i);
		fireEvent.click(screen.getByRole("button", { name: /^cancel$/i }));

		expect(onOpenChange).toHaveBeenCalledWith(false);
		expect(
			fetchMock.mock.calls.some(
				([input, init]) =>
					String(input).includes("/api/accounts") &&
					((init?.method as string | undefined) ?? "GET").toUpperCase() === "POST",
			),
		).toBe(false);
	});

	it("surfaces creation conflicts inline without proceeding", async () => {
		stubFetch({
			accounts: [bank],
			createdAccount: cash,
			createdAccountStatus: 409,
		});
		renderDialog();

		await screen.findByText(/you need a cash account/i);
		fireEvent.click(screen.getByRole("button", { name: /create cash account/i }));

		expect(await screen.findByRole("alert")).toBeDefined();
		expect(screen.getByText(/you need a cash account/i)).toBeDefined();
	});
});
