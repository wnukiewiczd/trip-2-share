import BackendClient from '../clients/backendClient';

interface RequestInterface {
    imageUri: string;
}

interface ResponseInterface {
    ocrData: any;
}

export enum ReceiptApiEndpoints {
    ProcessData = "/receipt/extractReceiptData"
}

export const extractReceiptData = (data: RequestInterface) => {
    const formData = new FormData();

    formData.append('image', {
        uri: data.imageUri,
        name: 'receipt.jpg',
        type: 'image/jpeg',
    } as any);

    return BackendClient.post<ResponseInterface>({
        url: ReceiptApiEndpoints.ProcessData,
        data: formData
    });
};
