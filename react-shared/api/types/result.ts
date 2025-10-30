export enum ResultStatus {
    SUCCESS = 0,
    ERROR = -1,
    TIMEOUT = 401,
}

export interface Result<T = unknown> {
    status: ResultStatus;
    message: string;
    data: T;
}