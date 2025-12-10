export interface Participant {
	id: string;
	nickname: string;
	firstName?: string;
	lastName?: string;
	avatar?: string;
}

export type AssignmentType = "PERCENTAGE" | "QUANTITY" | "SHARE";

export interface ItemAssignment {
	userId: string;
	value: number;
	type: AssignmentType;
}

export interface ReceiptItem {
	id: string;
	name: string;
	price: number;
	assignments: ItemAssignment[];
}

export type SplitMethod = "ITEMIZED" | "PERCENTAGE";

export interface Receipt {
	id: string;
	name: string;
	storeName: string;
	date: string;
	totalAmount: number;
	payerIds: string[];
	items: ReceiptItem[];
	splitMethod: SplitMethod;
	globalSplit?: ItemAssignment[];
}

export interface Transfer {
	fromUserId: string;
	toUserId: string;
	amount: number;
}

export interface Activity {
	id: string;
	name: string;
	description?: string;
	createdAt: string;
	creatorId: string;
	participants: Participant[];
	receipts: Receipt[];
	transfers: Transfer[];
}
