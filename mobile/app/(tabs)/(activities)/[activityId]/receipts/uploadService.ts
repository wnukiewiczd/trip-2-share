import BackendClient from '@shared/api/clients/backendClient';

export interface UploadRequest {
    image: string;
}

export type UploadResponse = {
    pixels: string;
};

export enum ProcessImageApi {
    Upload = "/processData"
}

const uploadImage = (data: UploadRequest) => BackendClient.post<UploadResponse>({ url: ProcessImageApi.Upload, data });

export default {
    uploadImage,
};
