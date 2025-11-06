export enum ResultStatus {
	SUCCESS = 200,
	ERROR = 400,
	TIMEOUT = 401,
	UNAUTHORIZED = 403,
	SERVER_ERROR = 500,
}

export interface Result<T = unknown> {
	status: ResultStatus;
	message: string;
	data: T;
}
