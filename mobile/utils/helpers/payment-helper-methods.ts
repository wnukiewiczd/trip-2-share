import { Payment } from "@shared/api/types/payments";

export const hasCompletedPayments = (payments: Payment[]): boolean => {
	return payments.some((payment) => payment.completed === true);
};
