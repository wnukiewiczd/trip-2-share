import type { Receipt, Product } from "@shared/api/types/receipts";
import type { Member } from "@shared/api/types/members";
import type { Split } from "@shared/api/types/splits";

export interface SplitPreviewProps {
	receipt: Receipt;
	members: Member[];
	splits: Split[];
	onBack: () => void;
}

export interface ViewProps {
	receipt: Receipt;
	members: Member[];
	splits: Split[];
	onBack: () => void;
	getMember: (id: string) => Member | undefined;
	calculateSplitCost: (split: Split, product?: Product) => number;
	calculateMemberTotal: (memberId: string) => number;
}
