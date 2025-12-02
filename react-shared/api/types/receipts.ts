export interface ReceiptPayer {
	id: string;
	receipt_id: string;
	payer: string;
	amount: number;
}

export interface Receipt {
	id: string;
	activity_id: string;
	uploader_id?: string;
	payers: ReceiptPayer[];
	title: string;
	business_name?: string;
	date: string;
	total: number;
	products: Product[];
	is_divided: boolean;
}

export interface Product {
	id: string;
	name: string;
	quantity: number;
	price: number;
	discount?: number;
	total: number;
}

export interface ReceiptPayerDisplay {
	id: string;
	amount: string;
}

export interface ReceiptPayerRequest {
	id: string;
	amount: number;
}

export interface ReceiptRequest {
	activity_id: string;
	uploader_id?: string;
	payers?: ReceiptPayerRequest[];
	title: string;
	business_name?: string;
	date: string;
	total: number;
	products: Product[];
	is_divided: boolean;
}
