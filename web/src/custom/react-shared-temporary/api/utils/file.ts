export async function fetchImageAsBlob(imageUri: string): Promise<Blob> {
	const response = await fetch(imageUri);
	const blob = await response.blob();
	return blob;
}

export function getFileNameFromUri(uri: string): string {
	const uriParts = uri.split("/");
	const fileName = uriParts[uriParts.length - 1];

	return fileName.includes(".") ? fileName : `receipt_${Date.now()}.jpg`;
}
