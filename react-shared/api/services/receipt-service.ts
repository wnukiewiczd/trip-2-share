import BackendClient from "../clients/backend-client";
import { Result } from "../types/result";
import { fetchImageAsBlob, getFileNameFromUri } from "../utils/file";

interface RequestInterface {
	imageUri: string;
}

export enum ReceiptApiEndpoints {
	ExtractReceiptData = "/ocrReader/extractReceiptData",
}

export async function extractReceiptData(data: RequestInterface) {
	const blob = await fetchImageAsBlob(data.imageUri);

	const formData = new FormData();
	formData.append("receipt_image", blob, getFileNameFromUri(data.imageUri));

	return BackendClient.post<Result>({
		url: ReceiptApiEndpoints.ExtractReceiptData,
		data: formData,
	});
}
