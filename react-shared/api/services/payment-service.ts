import { Payment, PaymentRequest } from "../types/payments";
import BackendClient from "../clients/backend-client";
import { ApiEndpoints } from "../types/endpoints";

export async function getActivityPayments(activityId: string) {
	return BackendClient.get<Payment[]>({
		url: ApiEndpoints.Payments,
		params: { activity_id: activityId },
	});
}

export async function updatePayment(paymentId: string, data: PaymentRequest) {
	return BackendClient.put<Payment>({
		url: ApiEndpoints.Payments + paymentId,
		data,
	});
}
