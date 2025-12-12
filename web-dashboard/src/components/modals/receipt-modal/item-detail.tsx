import { ChevronLeft, Package, DollarSign, Tag, TrendingDown } from "lucide-react";
import type { Product } from "@shared/api/types/receipts";
import { formatNumber } from "@shared/locale/number";

interface ProductDetailViewProps {
	product: Product;
	onBack: () => void;
}

export default function ProductDetailView({ product, onBack }: ProductDetailViewProps) {
	return (
		<div className="flex flex-col h-full animate-in slide-in-from-right duration-200">
			<div
				className="flex items-center gap-2 mb-4 md:mb-6 cursor-pointer text-textSecondary hover:text-primary transition-colors"
				onClick={onBack}
			>
				<ChevronLeft className="w-4 h-4" />
				<span className="text-sm font-medium">Wróć</span>
			</div>

			<div className="mb-6 md:mb-8 flex flex-col items-center">
				<h3 className="text-xl font-bold text-text mb-2">{product.name}</h3>
				<div className="text-3xl font-bold text-primary">{formatNumber(product.total)}</div>
			</div>

			<div className="flex-1 overflow-y-auto">
				<h4 className="text-xs font-semibold text-textSecondary uppercase tracking-wider mb-4">Szczegóły produktu</h4>
				<div className="space-y-3">
					<div className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border">
						<div className="flex items-center gap-2">
							<Package className="w-4 h-4 text-textSecondary" />
							<span className="text-sm text-textSecondary">Ilość</span>
						</div>
						<span className="font-semibold text-text">{product.quantity} szt.</span>
					</div>
					<div className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border">
						<div className="flex items-center gap-2">
							<DollarSign className="w-4 h-4 text-textSecondary" />
							<span className="text-sm text-textSecondary">Cena jednostkowa</span>
						</div>
						<span className="font-semibold text-text">{formatNumber(product.price)}</span>
					</div>
					{product.discount && product.discount > 0 ? (
						<div className="flex items-center justify-between p-3 bg-secondary/5 rounded-xl border border-border">
							<div className="flex items-center gap-2">
								<TrendingDown className="w-4 h-4 text-textSecondary" />
								<span className="text-sm text-textSecondary">Rabat</span>
							</div>
							<span className="font-semibold text-error">-{formatNumber(product.discount)}</span>
						</div>
					) : (
						""
					)}
					<div className="flex items-center justify-between p-3 bg-primary/10 rounded-xl border border-primary/30">
						<div className="flex items-center gap-2">
							<Tag className="w-4 h-4 text-primary" />
							<span className="text-sm font-semibold text-primary">Suma</span>
						</div>
						<span className="font-bold text-primary">{formatNumber(product.total)}</span>
					</div>
				</div>
			</div>
		</div>
	);
}
