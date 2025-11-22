export interface Receipt {
	id: string;
	activity_id: string;
	uploader_id?: string;
	payer_id?: string;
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

export interface ReceiptRequest {
	activity_id: string;
	uploader_id?: string;
	payer_id?: string;
	title: string;
	business_name?: string;
	date: string;
	total: number;
	products: Product[];
    is_divided: boolean;
}
