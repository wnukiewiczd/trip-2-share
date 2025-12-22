import { useQuery } from "@tanstack/react-query";
import { getActivity } from "@shared/api/services/activity-service";
import { getReceipts } from "@shared/api/services/receipt-service";
import { getReceiptSplits } from "@shared/api/services/split-service";
import { getActivityPayments } from "@shared/api/services/payment-service";
import type { Activity } from "@shared/api/types/activities";
import type { Receipt } from "@shared/api/types/receipts";
import type { Split } from "@shared/api/types/splits";
import type { Payment } from "@shared/api/types/payments";

export const activityKeys = {
	all: ["activities"] as const,
	detail: (id: string) => [...activityKeys.all, id] as const,
	receipts: (activityId: string) => [...activityKeys.detail(activityId), "receipts"] as const,
	payments: (activityId: string) => [...activityKeys.detail(activityId), "payments"] as const,
	splits: (receiptId: string) => ["splits", receiptId] as const,
};

export function useActivity(activityId: string) {
	return useQuery<Activity>({
		queryKey: activityKeys.detail(activityId),
		queryFn: () => getActivity(activityId),
		enabled: !!activityId,
	});
}

export function useActivityReceipts(activityId: string) {
	return useQuery<Receipt[]>({
		queryKey: activityKeys.receipts(activityId),
		queryFn: () => getReceipts(activityId),
		enabled: !!activityId,
	});
}

export function useActivityPayments(activityId: string) {
	return useQuery<Payment[]>({
		queryKey: activityKeys.payments(activityId),
		queryFn: () => getActivityPayments(activityId),
		enabled: !!activityId,
	});
}

export function useReceiptSplits(receiptId: string) {
	return useQuery<Split[]>({
		queryKey: activityKeys.splits(receiptId),
		queryFn: () => getReceiptSplits(receiptId),
		enabled: !!receiptId,
	});
}
