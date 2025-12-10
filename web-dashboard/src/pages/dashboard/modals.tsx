import type { Activity, Receipt } from "@/_mock/types";
import ReceiptModal from "@/components/modals/receipt-modal";

interface ModalsProps {
	selectedReceipt: Receipt | null;
	activity: Activity;
	setSelectedReceipt: (receipt: Receipt | null) => void;
}

export default function Modals({ selectedReceipt, activity, setSelectedReceipt }: ModalsProps) {
	return (
		<>
			{selectedReceipt && (
				<ReceiptModal receipt={selectedReceipt} participants={activity.participants} onClose={() => setSelectedReceipt(null)} />
			)}
		</>
	);
}
