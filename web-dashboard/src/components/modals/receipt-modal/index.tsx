import { useState } from "react";
import type { Receipt, Product } from "@shared/api/types/receipts";
import type { Member } from "@shared/api/types/members";
import { X, ChevronRight, ShoppingCart, Store, Calendar, CheckCircle2, AlertCircle, Clock, Info, Eye } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import { formatToLocalDate } from "@shared/locale/datetime";
import { formatNumber } from "@shared/locale/number";
import ProductDetailView from "./item-detail";
import SplitPreview from "./split-preview";
import { getMemberInlineDisplayName } from "@shared/helpers/member-helpers";
import { useReceiptSplits } from "@/hooks/use-activity";

interface ReceiptModalProps {
	receipt: Receipt;
	members: Member[];
	onClose: () => void;
}

export default function ReceiptModal({ receipt, members, onClose }: ReceiptModalProps) {
	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [showSplitPreview, setShowSplitPreview] = useState(false);

	const { data: splits = [], isLoading: splitsLoading } = useReceiptSplits(receipt.id);

	const getMember = (id: string) => members.find((m) => m.id === id);

	const payers = receipt.payers
		.map((payer) => {
			const member = getMember(payer.payer);
			return member ? { member, amount: payer.amount } : null;
		})
		.filter((p): p is { member: Member; amount: number } => !!p);

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
			<div className="bg-background w-full max-w-lg max-h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-border relative">
				<div className="p-4 md:p-6 border-b border-border flex justify-between items-center bg-background shrink-0 relative">
					<div className="flex items-center gap-2">
						<Info className="w-6 h-6 text-primary" />
						<h2 className="flex items-center text-lg font-bold text-primary truncate text-left">
							<span>Szczegóły</span>
							{selectedProduct && (
								<>
									<ChevronRight className="w-4 h-4 mx-2" />
									<span>Podgląd produktu</span>
								</>
							)}
							{showSplitPreview && (
								<>
									<ChevronRight className="w-4 h-4 mx-2" />
									<span>Podgląd podziału</span>
								</>
							)}
						</h2>
					</div>
					<button
						onClick={onClose}
						className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 p-2 rounded-full text-textSecondary hover:text-primary transition-colors z-10 cursor-pointer"
					>
						<X className="w-6 h-6" />
					</button>
				</div>

				<div className="flex-1 overflow-y-auto p-4 md:p-6 relative flex flex-col">
					{showSplitPreview ? (
						<SplitPreview receipt={receipt} members={members} splits={splits} onBack={() => setShowSplitPreview(false)} />
					) : selectedProduct ? (
						<ProductDetailView product={selectedProduct} onBack={() => setSelectedProduct(null)} />
					) : (
						<div className="flex flex-col h-full animate-in slide-in-from-left duration-200">
							<div className="flex flex-col mb-6 space-y-4 shrink-0">
								<div>
									<div className="flex items-center gap-2">
										<ShoppingCart className="w-4 h-4 text-textSecondary mb-1" />
										<span className="text-xs text-textSecondary">Nazwa paragonu</span>
									</div>
									<span className="ml-6 text-sm font-semibold text-text truncate block">{receipt.title}</span>
								</div>
								<div>
									<div className="flex items-center gap-2">
										<Store className="w-4 h-4 text-textSecondary mb-1" />
										<span className="text-xs text-textSecondary">Nazwa sklepu</span>
									</div>
									<span className="ml-6 text-sm font-semibold text-text truncate block">{receipt.business_name || "Nieznany"}</span>
								</div>
								<div>
									<div className="flex items-center gap-2">
										<Calendar className="w-4 h-4 text-textSecondary mb-1" />
										<span className="text-xs text-textSecondary">Data zakupu</span>
									</div>
									<span className="ml-6 text-sm font-semibold text-text">{formatToLocalDate(receipt.date)}</span>
								</div>
								<div>
									<div className="flex items-center gap-2">
										{splitsLoading ? (
											<div className="w-4 h-4 mb-1 animate-spin rounded-full border-2 border-primary border-t-transparent" />
										) : receipt.is_divided ? (
											<CheckCircle2 className="w-4 h-4 text-success mb-1" />
										) : splits.length > 0 ? (
											<Clock className="w-4 h-4 text-warning mb-1" />
										) : (
											<AlertCircle className="w-4 h-4 text-danger mb-1" />
										)}
										<span className="text-xs text-textSecondary">Status podziału</span>
									</div>
									<div className="flex items-center gap-2 ml-6">
										{splitsLoading ? (
											<span className="text-sm font-semibold text-textSecondary">Ładowanie...</span>
										) : (
											<>
												<span
													className={`text-sm font-semibold ${
														receipt.is_divided ? "text-success" : splits.length > 0 ? "text-warning" : "text-danger"
													}`}
												>
													{receipt.is_divided ? "Podzielony" : splits.length > 0 ? "W trakcie podziału" : "Niepodzielony"}
												</span>
												{splits.length > 0 && (
													<button
														onClick={() => setShowSplitPreview(true)}
														className="p-1 hover:bg-secondary/10 rounded-full transition-colors text-primary"
														title="Podgląd podziału"
													>
														<Eye className="w-4 h-4" />
													</button>
												)}
											</>
										)}
									</div>
								</div>{" "}
								<div>
									<div className="flex items-center gap-2">
										<Avatar size="sm" fallbackName="U" />
										<span className="text-xs text-textSecondary">Wpłacił</span>
									</div>
									<div className="ml-6 flex flex-wrap gap-2 mt-2">
										{payers.map((p) => (
											<div
												key={p.member.id}
												className="flex items-center gap-2 bg-secondary/10 pl-1 pr-3 py-1 rounded-full border border-border"
											>
												<Avatar member={p.member} size="sm" />
												<span className="text-xs font-medium text-text">
													{getMemberInlineDisplayName(p.member)}:{" "}
													<span className="text-primary font-semibold">{formatNumber(p.amount)}</span>
												</span>
											</div>
										))}
									</div>
								</div>
							</div>

							<div className="flex-1 flex flex-col min-h-0">
								<div className="flex items-center gap-2 text-primary mb-3">
									<span className="text-xs font-semibold uppercase tracking-wider">Produkty</span>
								</div>

								<div className="flex-1 overflow-y-auto -mx-2 px-2 space-y-2">
									{receipt.products.map((product) => (
										<div
											key={product.id}
											onClick={() => setSelectedProduct(product)}
											className="group flex justify-between items-center p-3 rounded-xl transition-colors border border-border hover:bg-secondary/10 cursor-pointer"
										>
											<div className="flex-1 mr-4">
												<div className="text-sm font-medium text-text">{product.name}</div>
												<div className="text-xs text-textSecondary">
													{product.quantity} szt. × {formatNumber(product.price)}
												</div>
											</div>
											<div className="flex items-center gap-3">
												<span className="font-semibold text-text">{formatNumber(product.total)}</span>
												<ChevronRight className="w-4 h-4 text-textSecondary group-hover:text-primary transition-colors" />
											</div>
										</div>
									))}
								</div>
							</div>

							<div className="pt-4 mt-4 border-t border-border shrink-0">
								<div className="flex justify-between items-center">
									<span className="text-sm font-bold text-primary uppercase tracking-wide">ŁĄCZNIE</span>
									<span className="text-2xl font-bold text-primary">{formatNumber(receipt.total)}</span>
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
