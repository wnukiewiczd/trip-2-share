import BackendClient from "../clients/backend-client";
import { ApiEndpoints } from "../types/endpoints";
import { MembersSplitData, Split, SplitMethod, SplitRequest } from "../types/splits";

export async function getReceiptSplits(receiptId: string) {
	return BackendClient.get<Split[]>({
		url: ApiEndpoints.Splits,
		params: { receipt_id: receiptId },
	});
}

export async function upsertReceiptSplits(
	splitMethod: SplitMethod,
	receiptId: string,
	membersSplitData: MembersSplitData[],
	productId?: string
) {
	const payload: SplitRequest = {
		receipt_id: receiptId,
		split_method: splitMethod,
		members_split_data: membersSplitData,
	};

	if (productId) {
		payload.product_id = productId;
	}

	return BackendClient.post<Split>({
		url: ApiEndpoints.Splits,
		data: payload,
	});
}

export async function deleteReceiptSplits(receiptId: string) {
	return BackendClient.delete<Split>({
		url: ApiEndpoints.Splits + receiptId,
	});
}

export async function deleteReceiptSplitByProduct(receiptId: string, productId: string) {
	return BackendClient.delete<Split>({
		url: `${ApiEndpoints.Splits}${receiptId}/${productId}`,
	});
}
