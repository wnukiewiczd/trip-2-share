import AddMemberButton from "@/components/buttons/add-member-button";
import MemberNameDisplay from "@/components/common/member-name-display";
import ConfirmationModal from "@/components/modals/confirmation-modal";
import MemberSplitSummarizeModal from "@/components/modals/member-split-summarize-modal";
import ProductSplitModal, { MemberSplit } from "@/components/modals/product-split-modal";
import ReceiptPercentageSplitView from "@/components/views/receipt-percentage-split-view";
import { useTheme } from "@/theme/theme-provider";
import { handleNumericInput, parseNumberToDB } from "@/utils/helpers/form-helper-methods";
import { hasCompletedPayments } from "@/utils/helpers/payment-helper-methods";
import { distributePercentagesIdeally, recoverPrecisePercentages } from "@/utils/helpers/split-helper-methods";
import { getActivity, updateActivity } from "@shared/api/services/activity-service";
import { createMember } from "@shared/api/services/member-service";
import { getActivityPayments } from "@shared/api/services/payment-service";
import { getReceipt, updateReceipt } from "@shared/api/services/receipt-service";
import { deleteReceiptSplits, getReceiptSplits, upsertReceiptSplits } from "@shared/api/services/split-service";
import { Member } from "@shared/api/types/members";
import { Product, Receipt } from "@shared/api/types/receipts";
import { Split, SplitMethod } from "@shared/api/types/splits";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Check, RotateCcw } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Toast from "react-native-toast-message";

enum SplitMode {
	Custom = "custom",
	Percentage = "percentage",
}

interface SplitData {
	[productId: string]: ProductSplitData;
}

interface ProductSplitData {
	split_method: SplitMethod;
	member_splits: MemberSplit;
}

interface PercentageSplitData {
	[memberId: string]: number;
}

export default function SplitCosts() {
	const router = useRouter();
	const { activityId, receiptId } = useLocalSearchParams();
	const { colors } = useTheme();
	const styles = makeStyles(colors);

	const [receipt, setReceipt] = useState<Receipt | null>(null);
	const [members, setMembers] = useState<Member[]>([]);
	const [products, setProducts] = useState<Product[]>([]);
	const [loading, setLoading] = useState(true);

	const [splitMode, setSplitMode] = useState<SplitMode>(SplitMode.Custom);
	const [splitData, setSplitData] = useState<SplitData>({});
	const [percentageSplitData, setPercentageSplitData] = useState<PercentageSplitData>({});

	const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
	const [modalVisible, setModalVisible] = useState(false);
	const [resetConfirmationModalVisible, setResetConfirmationModalVisible] = useState(false);

	const [dividedConfirmationVisible, setDividedConfirmationVisible] = useState(false);
	const [pendingAction, setPendingAction] = useState<(() => Promise<void>) | null>(null);

	const [memberSummarizeModalVisible, setMemberSummarizeModalVisible] = useState(false);
	const [selectedMemberForSummary, setSelectedMemberForSummary] = useState<Member | null>(null);

	useFocusEffect(
		React.useCallback(() => {
			const checkPaymentsAndFetch = async () => {
				try {
					const payments = await getActivityPayments(String(activityId));
					if (hasCompletedPayments(payments)) {
						Toast.show({
							type: "error",
							text1: "Działanie zablokowane",
							text2: "Dla tej aktywności istnieją zapłacone przelewy",
						});
						router.back();
						return;
					}
					await fetchData();
				} catch (error) {
					console.error("Error checking payments:", error);
					await fetchData();
				}
			};

			checkPaymentsAndFetch();
		}, [activityId, receiptId])
	);

	const fetchData = async () => {
		try {
			setLoading(true);
			const [fetchedReceipt, fetchedActivity, fetchedReceiptSplits] = await Promise.all([
				getReceipt(String(receiptId)),
				getActivity(String(activityId)),
				getReceiptSplits(String(receiptId)),
			]);

			let productsArray: Product[] = [];
			if (typeof fetchedReceipt.products === "string") {
				try {
					productsArray = JSON.parse(fetchedReceipt.products);
				} catch (e) {
					productsArray = [];
				}
			} else if (Array.isArray(fetchedReceipt.products)) {
				productsArray = fetchedReceipt.products;
			}

			if (fetchedReceiptSplits.length > 0) {
				if (fetchedReceiptSplits.every((split) => split.product_id)) {
					const filteredReceiptSplits = fetchedReceiptSplits as (Split & { product_id: string })[];
					const preparedSplitData = filteredReceiptSplits.reduce((acc, item: Split & { product_id: string }) => {
						if (!acc[item.product_id]) {
							acc[item.product_id] = { split_method: item.split_method, member_splits: {} };
						}

						const relatedProduct = productsArray.find((p) => p.id === item.product_id);
						const totalQuantity = relatedProduct ? parseNumberToDB(relatedProduct.quantity) : 0;
						const allocatedQty = parseNumberToDB(item.allocated_quantity);

						let rawPercentage = 0;
						if (totalQuantity > 0) {
							rawPercentage = (allocatedQty / totalQuantity) * 100;
						} else {
							rawPercentage = parseNumberToDB(item.coverage_percentage * 100);
						}

						acc[item.product_id].member_splits[item.member_id] = {
							percentage: rawPercentage,
							quantity: allocatedQty,
						};

						return acc;
					}, {} as SplitData);
					Object.keys(preparedSplitData).forEach((productId) => {
						const productSplit = preparedSplitData[productId];
						const relatedProduct = productsArray.find((p) => p.id === productId);
						const totalQuantity = relatedProduct ? parseNumberToDB(relatedProduct.quantity) : 0;

						const rawPercentages: { [memberId: string]: number } = {};
						Object.keys(productSplit.member_splits).forEach((memberId) => {
							rawPercentages[memberId] = productSplit.member_splits[memberId].percentage;
						});

						const smoothedPercentages = recoverPrecisePercentages(rawPercentages);

						Object.keys(smoothedPercentages).forEach((memberId) => {
							if (productSplit.member_splits[memberId]) {
								const newPercentage = smoothedPercentages[memberId];

								productSplit.member_splits[memberId].percentage = newPercentage;

								if (totalQuantity > 0) {
									const newQuantity = (newPercentage / 100) * totalQuantity;
									productSplit.member_splits[memberId].quantity = newQuantity;
								}
							}
						});
					});

					setSplitData(preparedSplitData);
					setPercentageSplitData({});
					setSplitMode(SplitMode.Custom);
				} else if (fetchedReceiptSplits.every((split) => !split.product_id)) {
					const rawPercentageSplitData = fetchedReceiptSplits.reduce((acc, item: Split) => {
						acc[item.member_id] = parseNumberToDB(item.coverage_percentage * 100);
						return acc;
					}, {} as PercentageSplitData);

					const smoothedSplitData = recoverPrecisePercentages(rawPercentageSplitData);

					setSplitData({});
					setSplitMode(SplitMode.Percentage);
					setPercentageSplitData(smoothedSplitData);
				}
			}

			setReceipt(fetchedReceipt);
			setMembers(fetchedActivity.members || []);
			setProducts(productsArray);
		} catch (error) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Nie udało się pobrać danych",
			});
			router.back();
		} finally {
			setLoading(false);
		}
	};

	useFocusEffect(
		React.useCallback(() => {
			fetchData();
		}, [receiptId, activityId])
	);

	const executeWithDividedCheck = async (action: () => Promise<void>) => {
		if (receipt?.is_divided) {
			setPendingAction(() => action);
			setDividedConfirmationVisible(true);
		} else {
			await action();
		}
	};

	const handleDividedConfirmation = async () => {
		if (pendingAction) {
			await pendingAction();
			setPendingAction(null);
		}
		setDividedConfirmationVisible(false);
	};

	const handleDividedCancel = () => {
		setPendingAction(null);
		setDividedConfirmationVisible(false);
	};

	const handleAddMember = async (name: string) => {
		if (!activityId || typeof activityId !== "string") return;

		const performAddMember = async () => {
			try {
				const newMember = await createMember({
					name,
				});

				const updatedMemberIds = [...members.map((m) => m.id), newMember.id];

				await updateActivity(String(activityId), {
					title: receipt!.title,
					date: receipt!.date,
					members_ids: updatedMemberIds,
				});

				Toast.show({
					type: "success",
					text1: "Sukces",
					text2: "Uczestnik został dodany",
				});

				await fetchData();
			} catch (error) {
				console.error("Error adding member:", error);
				Toast.show({
					type: "error",
					text1: "Błąd",
					text2: "Nie udało się dodać uczestnika",
				});
			}
		};

		await executeWithDividedCheck(performAddMember);
	};

	const calculateMemberTotal = (memberId: string): number => {
		if (Object.keys(percentageSplitData).length > 0) {
			const totalReceiptCost = receipt?.total || 0;
			const memberPercentage = percentageSplitData[memberId] || 0;
			const memberCost = (memberPercentage / 100) * totalReceiptCost;

			return parseNumberToDB(memberCost);
		}

		const total = products.reduce((total, product) => {
			const memberData = splitData[product.id]?.member_splits[memberId];
			if (memberData?.quantity > 0) {
				const costPerUnit = product.total / product.quantity;
				total += costPerUnit * memberData.quantity;
			}
			return total;
		}, 0);

		return parseNumberToDB(total);
	};

	const isProductFullySplit = (productId: string): boolean => {
		const product = products.find((p) => p.id === productId);
		if (!product) return false;

		const assignedQuantity = getAssignedQuantity(productId);
		return Math.abs(parseNumberToDB(assignedQuantity) - parseNumberToDB(product.quantity)) < 0.01;
	};

	const getAssignedQuantity = (productId: string): number => {
		const productSplit = splitData[productId] || { member_splits: {} };
		return Object.values(productSplit.member_splits).reduce((sum, data) => sum + data.quantity, 0);
	};

	const openSplitModal = (product: Product) => {
		setSelectedProduct(product);
		setModalVisible(true);
	};

	const closeSplitModal = async () => {
		setModalVisible(false);
		setSelectedProduct(null);
		await fetchData();
	};

	const handleSaveSplit = async (splitMethod: SplitMethod, productSplitData: MemberSplit) => {
		if (!selectedProduct) return;

		const performSaveSplit = async () => {
			if (!receipt) {
				Toast.show({
					type: "error",
					text1: "Błąd",
					text2: "Błąd podczas stosowania ręcznego podziału paragonu",
				});
				return;
			}

			if (Object.keys(productSplitData).length === 0) {
				try {
					await deleteReceiptSplits(String(receiptId), selectedProduct.id);

					const newSplitData = { ...splitData };
					delete newSplitData[selectedProduct.id];
					setSplitData(newSplitData);

					closeSplitModal();

					const updatedData = {
						activity_id: String(activityId),
						title: receipt.title || "",
						business_name: receipt.business_name || "",
						date: receipt.date || new Date().toISOString(),
						total: receipt.total || 0,
						products: receipt.products || [],
						is_divided: false,
					};

					await updateReceipt(String(receiptId), updatedData);

					Toast.show({
						type: "success",
						text1: "Sukces",
						text2: "Podział dla pozycji został usunięty",
					});

					await fetchData();
					return;
				} catch (error) {
					console.error("Error deleting product split:", error);
					Toast.show({
						type: "error",
						text1: "Błąd",
						text2: "Nie udało się usunąć podziału dla pozycji",
					});
					return;
				}
			}

			const membersSplitData = Object.entries(productSplitData).map(([memberId, assignedSplitValues]) => {
				return {
					member_id: memberId,
					allocated_quantity: assignedSplitValues.quantity,
				};
			});

			const newSplitData = { ...splitData, [selectedProduct.id]: { split_method: splitMethod, member_splits: productSplitData } };
			setSplitData(newSplitData);

			const allProductsDivided = products.every((prod) => newSplitData[prod.id]);

			const updatedData = {
				activity_id: String(activityId),
				title: receipt.title || "",
				business_name: receipt.business_name || "",
				date: receipt.date || new Date().toISOString(),
				total: receipt.total || 0,
				products: receipt.products || [],
				is_divided: allProductsDivided,
			};
			await updateReceipt(String(receiptId), updatedData);

			await upsertReceiptSplits(splitMethod, String(receiptId), membersSplitData, selectedProduct.id);

			closeSplitModal();

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Podział dla pozycji został zastosowany",
			});
			await fetchData();
		};

		await executeWithDividedCheck(performSaveSplit);
	};

	const handleReset = async () => {
		if (!receipt) {
			Toast.show({
				type: "error",
				text1: "Błąd",
				text2: "Błąd podczas czyszczenia podziału paragonu",
			});
			return;
		}

		setSplitData({});
		setPercentageSplitData({});
		setResetConfirmationModalVisible(false);

		await deleteReceiptSplits(String(receiptId));

		const updatedData = {
			activity_id: String(activityId),
			title: receipt.title || "",
			business_name: receipt.business_name || "",
			date: receipt.date || new Date().toISOString(),
			total: receipt.total || 0,
			products: receipt.products || [],
			is_divided: false,
		};

		await updateReceipt(String(receiptId), updatedData);

		await fetchData();
		Toast.show({
			type: "success",
			text1: "Sukces",
			text2: "Podział paragonu został wyczyszczony",
		});

		await fetchData();
	};

	const handleApplyPercentageSplit = async (newPercentageSplit: PercentageSplitData) => {
		const performApplyPercentageSplit = async () => {
			if (!receipt) {
				Toast.show({
					type: "error",
					text1: "Błąd",
					text2: "Błąd podczas stosowania procentowego podziału paragonu",
				});
				return;
			}

			setPercentageSplitData(newPercentageSplit);

			const correctedSplits = distributePercentagesIdeally(newPercentageSplit);

			const membersSplitData = Object.entries(correctedSplits).map(([memberId, correctedValue]) => {
				return {
					member_id: memberId,
					coverage_percentage: correctedValue,
				};
			});

			const updatedData = {
				activity_id: String(activityId),
				title: receipt.title || "",
				business_name: receipt.business_name || "",
				date: receipt.date || new Date().toISOString(),
				total: receipt.total || 0,
				products: receipt.products || [],
				is_divided: true,
			};

			await updateReceipt(String(receiptId), updatedData);

			await upsertReceiptSplits(SplitMethod.PERCENTAGE, String(receiptId), membersSplitData);

			Toast.show({
				type: "success",
				text1: "Sukces",
				text2: "Podział procentowy dla paragonu został zastosowany",
			});
			await fetchData();
		};

		await executeWithDividedCheck(performApplyPercentageSplit);
	};

	const renderProduct = ({ item }: { item: Product }) => {
		const isSplit = isProductFullySplit(item.id);
		const assigned = getAssignedQuantity(item.id);

		return (
			<TouchableOpacity
				style={[styles.productCard, isSplit && styles.productCardComplete]}
				onPress={() => openSplitModal(item)}
				activeOpacity={0.7}
			>
				<View style={styles.productHeader}>
					<Text style={styles.productName}>{item.name}</Text>
					{isSplit && (
						<View style={styles.checkIcon}>
							<Check color={colors.onPrimary} size={16} />
						</View>
					)}
				</View>

				<View style={styles.productDetails}>
					<Text style={styles.productQuantity}>
						{handleNumericInput(parseNumberToDB(assigned).toFixed(2))} / {handleNumericInput(parseNumberToDB(item.quantity).toFixed(2))}{" "}
						szt.
					</Text>
					<View style={styles.summaryAmountContainer}>
						<Text style={styles.summaryAmountLabel}>Suma</Text>
						<Text style={styles.productPrice}>{handleNumericInput(parseNumberToDB(item.total).toFixed(2))}</Text>
					</View>
				</View>

				{isSplit ? (
					<View style={styles.productSuccess}>
						<Text style={styles.productSuccessText}>Produkt został podzielony</Text>
					</View>
				) : (
					<View style={styles.productWarning}>
						<Text style={styles.productWarningText}>Ta pozycja nie została jeszcze podzielona</Text>
					</View>
				)}
			</TouchableOpacity>
		);
	};

	const renderMemberSummary = ({ item }: { item: Member }) => {
		const total = calculateMemberTotal(item.id);
		const percentage = percentageSplitData[item.id] || 0;

		return (
			<TouchableOpacity
				style={styles.summaryItem}
				onPress={() => {
					setSelectedMemberForSummary(item);
					setMemberSummarizeModalVisible(true);
				}}
				activeOpacity={0.7}
			>
				<View style={styles.summaryAvatar}>
					<Text style={styles.summaryAvatarText}>{item.name.charAt(0).toUpperCase()}</Text>
				</View>
				<View style={styles.summaryInfo}>
					<Text style={styles.summaryName}>
						<MemberNameDisplay member={item} />
					</Text>
					{parseNumberToDB(percentage) > 0 && (
						<Text style={styles.memberPercentage}>{handleNumericInput(parseNumberToDB(percentage).toFixed(2))}%</Text>
					)}
				</View>
				<View style={styles.summaryAmountContainer}>
					<Text style={styles.summaryAmountLabel}>Do zapłaty</Text>
					<Text style={styles.summaryAmount}>{handleNumericInput(parseNumberToDB(total).toFixed(2))}</Text>
				</View>
			</TouchableOpacity>
		);
	};

	return (
		<View style={styles.container}>
			<ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Podsumowanie uczestników</Text>
					{loading ? (
						<ActivityIndicator size="small" color={colors.primary} style={{ padding: 20 }} />
					) : (
						<FlatList data={members} renderItem={renderMemberSummary} keyExtractor={(item) => item.id} scrollEnabled={false} />
					)}
					<AddMemberButton onMemberAdd={handleAddMember} />
				</View>

				<View style={styles.section}>
					<Text style={styles.sectionTitle}>Sposób podziału paragonu</Text>
					<View style={styles.splitModeContainer}>
						<TouchableOpacity
							style={[styles.splitModeOption, splitMode === SplitMode.Custom && styles.splitModeOptionActive]}
							onPress={() => setSplitMode(SplitMode.Custom)}
							activeOpacity={0.7}
						>
							<Text style={[styles.splitModeText, splitMode === SplitMode.Custom && styles.splitModeTextActive]}>Ręczny podział</Text>
						</TouchableOpacity>

						<TouchableOpacity
							style={[styles.splitModeOption, splitMode === SplitMode.Percentage && styles.splitModeOptionActive]}
							onPress={() => setSplitMode(SplitMode.Percentage)}
							activeOpacity={0.7}
						>
							<Text style={[styles.splitModeText, splitMode === SplitMode.Percentage && styles.splitModeTextActive]}>
								Podział procentowy
							</Text>
						</TouchableOpacity>
					</View>
				</View>

				{splitMode === SplitMode.Custom && (
					<>
						{Object.keys(percentageSplitData).length === 0 ? (
							<View style={styles.section}>
								<Text style={styles.sectionTitle}>Produkty do podziału</Text>
								{loading ? (
									<ActivityIndicator size="small" color={colors.primary} style={{ padding: 20 }} />
								) : products.length > 0 ? (
									<FlatList data={products} renderItem={renderProduct} keyExtractor={(item) => item.id} scrollEnabled={false} />
								) : (
									<View style={styles.emptyState}>
										<Text style={styles.emptyText}>Brak produktów do podziału</Text>
									</View>
								)}
							</View>
						) : (
							<View style={styles.section}>
								<View style={styles.emptyState}>
									<Text style={styles.emptyText}>Dla tego paragonu został zastosowany podział procentowy.</Text>
									<Text style={styles.emptyText}>
										Aby wykonać podział ręczny, należy najpierw wyczyścić istniejący podział całego paragonu.
									</Text>
								</View>
							</View>
						)}
						<ProductSplitModal
							visible={modalVisible}
							product={selectedProduct}
							members={members}
							initialSplitMethod={
								selectedProduct && splitData[selectedProduct.id]?.split_method
									? splitData[selectedProduct.id]?.split_method
									: SplitMethod.PERCENTAGE
							}
							initialSplit={selectedProduct ? splitData[selectedProduct.id]?.member_splits || {} : {}}
							onClose={closeSplitModal}
							onSave={handleSaveSplit}
						/>
					</>
				)}

				{splitMode === SplitMode.Percentage && (
					<View style={styles.section}>
						{Object.keys(splitData).length === 0 ? (
							<ReceiptPercentageSplitView
								members={members}
								totalAmount={receipt?.total || 0}
								initialPercentages={percentageSplitData}
								onApply={handleApplyPercentageSplit}
							/>
						) : (
							<View style={styles.emptyState}>
								<Text style={styles.emptyText}>Dla tego paragonu został zastosowany ręczny podział.</Text>
								<Text style={styles.emptyText}>
									Aby wykonać podział procentowy, należy najpierw wyczyścić istniejący podział całego paragonu.
								</Text>
							</View>
						)}
					</View>
				)}

				{Object.keys(splitData).length + Object.keys(percentageSplitData).length > 0 && (
					<TouchableOpacity style={styles.resetButton} onPress={() => setResetConfirmationModalVisible(true)}>
						<RotateCcw color={colors.error} size={18} />
						<Text style={styles.resetButtonText}>Wyczyść podział paragonu</Text>
					</TouchableOpacity>
				)}
			</ScrollView>
			<ConfirmationModal
				visible={resetConfirmationModalVisible}
				type="danger"
				title="Wyczyść podział paragonu"
				message={`Czy na pewno chcesz wyzerować podział paragonu?`}
				confirmText="Wyczyść"
				onConfirm={handleReset}
				onCancel={() => setResetConfirmationModalVisible(false)}
			/>

			<ConfirmationModal
				visible={dividedConfirmationVisible}
				type="warning"
				title="Zmiana podziału paragonu"
				message="Dla tego paragonu został zastosowany już podział. Twoja operacja go nadpisze. Chcesz kontynuować?"
				confirmText="Zatwierdź"
				cancelText="Anuluj"
				onConfirm={handleDividedConfirmation}
				onCancel={handleDividedCancel}
			/>

			<MemberSplitSummarizeModal
				visible={memberSummarizeModalVisible}
				member={selectedMemberForSummary}
				receipt={receipt}
				splitData={splitData}
				percentageSplitData={percentageSplitData}
				onClose={() => {
					setMemberSummarizeModalVisible(false);
					setSelectedMemberForSummary(null);
				}}
			/>
		</View>
	);
}

const makeStyles = (colors: any) =>
	StyleSheet.create({
		container: {
			flex: 1,
			backgroundColor: colors.background,
		},
		centered: {
			justifyContent: "center",
			alignItems: "center",
		},
		loadingText: {
			marginTop: 12,
			fontSize: 14,
			color: colors.textSecondary,
		},
		content: {
			flex: 1,
			padding: 16,
		},
		section: {
			marginBottom: 24,
		},
		sectionTitle: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 12,
		},
		splitModeContainer: {
			flexDirection: "row",
			gap: 12,
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 4,
			borderWidth: 1,
			borderColor: colors.border,
		},
		splitModeOption: {
			flex: 1,
			paddingVertical: 16,
			paddingHorizontal: 12,
			borderRadius: 8,
			alignItems: "center",
			justifyContent: "center",
			backgroundColor: "transparent",
		},
		splitModeOptionActive: {
			backgroundColor: colors.primary,
		},
		splitModeText: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			textAlign: "center",
		},
		splitModeTextActive: {
			color: colors.onPrimary,
		},
		productCard: {
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 12,
			borderWidth: 2,
			borderColor: colors.border,
		},
		productCardComplete: {
			borderColor: colors.success,
			backgroundColor: colors.success + "20",
		},
		productHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 8,
		},
		productName: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			flex: 1,
		},
		checkIcon: {
			width: 24,
			height: 24,
			borderRadius: 12,
			backgroundColor: colors.success,
			justifyContent: "center",
			alignItems: "center",
		},
		productDetails: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
		},
		productQuantity: {
			fontSize: 14,
			color: colors.textSecondary,
		},
		productPrice: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.primary,
		},
		productWarning: {
			marginTop: 8,
			paddingTop: 8,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		productWarningText: {
			fontSize: 12,
			color: colors.error,
			fontWeight: "500",
		},
		productSuccess: {
			marginTop: 8,
			paddingTop: 8,
			borderTopWidth: 1,
			borderTopColor: colors.border,
		},
		productSuccessText: {
			fontSize: 12,
			color: colors.success,
			fontWeight: "500",
		},
		summaryItem: {
			flexDirection: "row",
			alignItems: "center",
			backgroundColor: colors.background,
			borderRadius: 12,
			padding: 16,
			marginBottom: 12,
			borderWidth: 1,
			borderColor: colors.border,
		},
		summaryAvatar: {
			width: 40,
			height: 40,
			borderRadius: 20,
			backgroundColor: colors.primary,
			justifyContent: "center",
			alignItems: "center",
			marginRight: 12,
		},
		summaryAvatarText: {
			fontSize: 16,
			fontWeight: "600",
			color: "#FFFFFF",
		},
		summaryInfo: {
			flex: 1,
		},
		summaryName: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.text,
			marginBottom: 2,
		},
		memberNickname: {
			fontSize: 14,
			color: colors.textSecondary,
		},
		memberPercentage: {
			fontSize: 12,
			fontWeight: "600",
			color: colors.primary,
			marginTop: 2,
		},
		summaryAmountContainer: {
			alignItems: "flex-end",
		},
		summaryAmountLabel: {
			fontSize: 12,
			color: colors.textSecondary,
			marginBottom: 2,
		},
		summaryAmount: {
			fontSize: 16,
			fontWeight: "600",
			color: colors.success,
		},
		emptyState: {
			paddingVertical: 32,
			alignItems: "center",
		},
		emptyText: {
			fontSize: 14,
			color: colors.textSecondary,
			textAlign: "center",
		},
		resetButton: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
			gap: 8,
			marginTop: 0,
			marginBottom: 24,
			paddingVertical: 12,
			paddingHorizontal: 16,
			borderRadius: 8,
			borderWidth: 1,
			borderColor: colors.error,
			backgroundColor: colors.background,
		},
		resetButtonText: {
			fontSize: 14,
			fontWeight: "600",
			color: colors.error,
		},
	});
