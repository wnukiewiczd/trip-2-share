import BackendClient from "../clients/backend-client";
import { Receipt, ReceiptRequest } from "../types/receipts";
import { ApiEndpoints } from "../types/endpoints";
import { fetchImageAsBlob, getFileNameFromUri } from "../utils/file";

export async function extractReceiptData(imageUri: string) {
	const blob = await fetchImageAsBlob(imageUri);

	const formData = new FormData();
	formData.append("receipt_image", blob, getFileNameFromUri(imageUri));

	return BackendClient.post<Receipt>({
		url: ApiEndpoints.OcrExtractReceipt,
		data: formData,
	});
}

export async function createReceipt(data: ReceiptRequest) {
	return BackendClient.post<Receipt>({
		url: ApiEndpoints.Receipts,
		data,
	});
}

export async function getReceipts(activityId?: string) {
	return BackendClient.get<Receipt[]>({
		url: ApiEndpoints.Receipts,
		params: activityId ? { activity_id: activityId } : {},
	});
}

export async function getReceipt(receiptId: string) {
	return BackendClient.get<Receipt>({
		url: `${ApiEndpoints.Receipts}${receiptId}`,
	});
}

export async function updateReceipt(receiptId: string, data: ReceiptRequest) {
	return BackendClient.put<Receipt>({
		url: `${ApiEndpoints.Receipts}${receiptId}`,
		data,
	});
}
export async function deleteReceipt(receiptId: string) {
	return BackendClient.delete({
		url: ApiEndpoints.Receipts + receiptId,
	});
}
