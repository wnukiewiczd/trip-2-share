export function getFileNameFromUri(uri: string): string {
	const uriParts = uri.split("/");
	const fileName = uriParts[uriParts.length - 1];

	return fileName.includes(".") ? fileName : `receipt_${Date.now()}.jpg`;
}
