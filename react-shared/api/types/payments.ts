export interface Payment {
	id: string;
	payer: string;
	receiver: string;
	amount: number;
	completed: boolean;
}

export interface PaymentRequest {
	id?: string;
	payer?: string;
	receiver?: string;
	amount?: number;
	completed?: boolean;
}
