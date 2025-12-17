import { ChevronLeft, PieChart } from "lucide-react";

interface EmptyStateProps {
	onBack: () => void;
}

export default function EmptyState({ onBack }: EmptyStateProps) {
	return (
		<div className="flex flex-col h-full animate-in slide-in-from-right duration-200">
			<div
				className="flex items-center gap-2 mb-4 md:mb-6 cursor-pointer text-textSecondary hover:text-primary transition-colors"
				onClick={onBack}
			>
				<ChevronLeft className="w-4 h-4" />
				<span className="text-sm font-medium">Wróć</span>
			</div>
			<div className="flex flex-col items-center justify-center h-full text-textSecondary">
				<PieChart className="w-12 h-12 mb-2 opacity-50" />
				<span>Brak podziału dla tego paragonu</span>
			</div>
		</div>
	);
}
