import type { Receipt } from "@shared/api/types/receipts";
import type { Member } from "@shared/api/types/members";
import ReceiptModal from "@/components/modals/receipt-modal";

interface ModalsProps {
	selectedReceipt: Receipt | null;
	members: Member[];
	setSelectedReceipt: (receipt: Receipt | null) => void;
}

export default function Modals({ selectedReceipt, members, setSelectedReceipt }: ModalsProps) {
	return <>{selectedReceipt && <ReceiptModal receipt={selectedReceipt} members={members} onClose={() => setSelectedReceipt(null)} />}</>;
}
