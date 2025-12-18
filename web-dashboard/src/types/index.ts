import type { Member } from "@shared/api/types/members";
import type { Receipt } from "@shared/api/types/receipts";
import type { Split } from "@shared/api/types/splits";

export interface ActivityWithDetails {
	id: string;
	title: string;
	date: string;
	status: string;
	members: Member[];
	receipts: Receipt[];
	splits: Split[];
	payments: object[];
}
