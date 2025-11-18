export interface Split {
	id: string;
	receipt_id: string;
	product_id?: string;
	member_id: string;
	allocated_quantity: number;
	coverage_percentage: number;
	split_method: SplitMethod;
}

export interface SplitRequest {
	receipt_id: string;
	product_id?: string;
	split_method: SplitMethod;
	members_split_data: MembersSplitData[];
}

export interface MembersSplitData {
	member_id: string;
	allocated_quantity?: number;
	coverage_percentage?: number;
}

export enum SplitMethod {
	PERCENTAGE = "percentage",
	QUANTITY = "quantity",
}
